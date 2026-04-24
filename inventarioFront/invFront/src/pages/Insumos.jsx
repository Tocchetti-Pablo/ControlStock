// FRONT — src/pages/InsumosPage.jsx
import { useEffect, useState } from "react";
import {
  createInsumo,
  getInsumos,
  deleteInsumo,
  updateInsumo,
} from "../services/insumos";
import { getCategorias } from "../services/categorias";
import { getProveedores } from "../services/proveedores";

export default function InsumosPage() {
  // ----- Form -----
  const [form, setForm] = useState({
    nombre_insumo: "",
    sku: "",
    descripcion: "",
    precio_unitario: "",
    stock_actual: "",
    stock_minimo: "",
    categoria_id: "",
    proveedor_id: "",
    activo: true,
  });

  // ----- BÚSQUEDA/FILTRO ESTADOS -----
  const [searchNombre, setSearchNombre] = useState('');
  // Toggle switch: true = Activo, false = Inactivo
  const [searchActivo, setSearchActivo] = useState(true); 

  // ----- Cat/Prov refs -----
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);

  // ----- UI state -----
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [editingId, setEditingId] = useState(null);

  // ----- Listado de insumos -----
  const [items, setItems] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  // Normalizadores
  const normCat = (raw) => ({
    id: raw?.categoria_id ?? raw?.id,
    nombre: raw?.nombre_categoria ?? raw?.nombre,
    activo: Boolean(raw?.activo ?? true),
  });
  const normProv = (raw) => ({
    id: raw?.proveedor_id ?? raw?.id,
    nombre: raw?.nombre_proveedor ?? raw?.nombre,
    activo: Boolean(raw?.activo ?? true),
  });
  const normInsumo = (raw) => ({
    id: raw?.insumo_id ?? raw?.id,
    nombre: raw?.nombre_insumo ?? raw?.nombre,
    sku: raw?.sku ?? "",
    descripcion: raw?.descripcion ?? "",
    precio: Number(raw?.precio_unitario ?? 0),
    stock: Number(raw?.stock_actual ?? 0),
    minimo: Number(raw?.stock_minimo ?? 0),
    categoria_id: Number(
      raw?.categoria_id ?? raw?.categoria?.categoria_id ?? 0
    ),
    proveedor_id: Number(
      raw?.proveedor_id ?? raw?.proveedor?.proveedor_id ?? 0
    ),
    activo: Boolean(raw?.activo ?? true),
  });

  // Cargar referencias (categorías/proveedores)
  const loadRefs = async () => {
    setError("");
    try {
      const [cats, provs] = await Promise.all([
        getCategorias(),
        getProveedores(),
      ]);
      setCategorias((Array.isArray(cats) ? cats : []).map(normCat));
      setProveedores((Array.isArray(provs) ? provs : []).map(normProv));
    } catch (e) {
      console.error(e);
      setError("No se pudieron cargar categorías/proveedores.");
    }
  };

  // Cargar listado de insumos
  const loadList = async (queryString = "") => {
    setLoadingList(true);
    try {
      const data = await getInsumos(queryString);
      const arr = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
      setItems(arr.map(normInsumo));
    } catch (e) {
      console.error(e);
      setError("No se pudieron cargar los insumos.");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    (async () => {
      await loadRefs();
      await loadList();
    })();
  }, []);

  // Handlers
  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const onEditRow = (row) => {
    setError("");
    setOk("");
    setEditingId(row.id);
    setForm({
      nombre_insumo: row.nombre,
      sku: row.sku,
      descripcion: row.descripcion || "",
      precio_unitario: String(row.precio),
      stock_actual: String(row.stock),
      stock_minimo: String(row.minimo),
      categoria_id: String(row.categoria_id),
      proveedor_id: String(row.proveedor_id),
      activo: row.activo,
    });
    window.scrollTo({top: 0, behavior: "smooth"});
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      nombre_insumo: "",
      sku: "",
      descripcion: "",
      precio_unitario: "",
      stock_actual: "",
      stock_minimo: "",
      categoria_id: "",
      proveedor_id: "",
      activo: true,
    });
  };

  const validate = () => {
    if (!form.nombre_insumo || form.nombre_insumo.trim().length < 3)
      return "El nombre del insumo debe tener al menos 3 caracteres.";
    if (!form.sku || form.sku.trim().length < 2)
      return "SKU mínimo 2 caracteres.";

    const precio = Number(form.precio_unitario);
    const stock = Number(form.stock_actual);
    const minimo = Number(form.stock_minimo);
    if (!Number.isFinite(precio) || precio < 0) return "Precio inválido.";
    if (!Number.isFinite(stock) || stock < 0) return "Stock actual inválido.";
    if (!Number.isFinite(minimo) || minimo < 0) return "Stock mínimo inválido.";
    if (!form.categoria_id) return "Seleccioná una categoría.";
    if (!form.proveedor_id) return "Seleccioná un proveedor.";

    const catSel = categorias.find((c) => c.id === Number(form.categoria_id));
    if (catSel && !catSel.activo)
      return "La categoría seleccionada está inactiva.";
    const provSel = proveedores.find((p) => p.id === Number(form.proveedor_id));
    if (provSel && !provSel.activo)
      return "El proveedor seleccionado está inactivo.";
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    const payload = {
      nombre_insumo: form.nombre_insumo,
      sku: form.sku,
      descripcion: form.descripcion,
      precio_unitario: form.precio_unitario,
      stock_actual: form.stock_actual,
      stock_minimo: form.stock_minimo,
      categoria_id: form.categoria_id,
      proveedor_id: form.proveedor_id,
      activo: form.activo,
    };

    try {
      if (editingId) {
        await updateInsumo(editingId, payload);
        setOk(`Insumo ID ${editingId} actualizado correctamente ✅`);
      } else {
        await createInsumo(payload);
        setOk("Insumo creado correctamente ✅");
      }

      resetForm();
      await loadList();
    } catch (e) {
      console.error(e);
      const defaultMsg = editingId
        ? "Error actualizando el insumo"
        : "Error creando el insumo";
      const msg =
        e?.response?.data?.message?.join?.(" • ") ||
        e?.response?.data?.message ||
        e?.message ||
        defaultMsg;
      setError(msg);
    }
  };

  const onDeleteRow = async (row) => {
    if (!row?.id) return;
    const insumoNombre = row.nombre;

    if (
      !window.confirm(
        `¿Está seguro que desea ELIMINAR (desactivar) el insumo "${insumoNombre}"?`
      )
    )
      return;

    try {
      await deleteInsumo(row.id);
      await loadList();
      setOk(`Insumo "${insumoNombre}" eliminado correctamente.`);
      setError("");
    } catch (e) {
      console.error(e);
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Error desconocido al eliminar";
      setError("No se pudo eliminar el insumo: " + msg);
    }
  };

  // 🏆 FUNCIÓN PARA MANEJAR LA BÚSQUEDA
  const onSearchSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    const nombreLimpio = searchNombre.trim();
    const queryParams = [];

    if (nombreLimpio) {
      queryParams.push(`nombre=${encodeURIComponent(nombreLimpio)}`);
    }

    // El checkbox siempre tiene un valor (true/false), lo convertimos a '1' o '0'
    const activoParam = searchActivo ? '1' : '0'; 
    queryParams.push(`activo=${activoParam}`);

    const queryString = `?${queryParams.join('&')}`;

    await loadList(queryString); // Llama a loadList con los filtros para actualizar la tabla
  };

  // 🏆 FUNCIÓN PARA LIMPIAR Y RESTABLECER
  const onClearSearch = () => {
    setSearchNombre('');
    setSearchActivo(true); // Restablecer el estado de búsqueda a Activo por defecto
    loadList(); // Vuelve a cargar TODOS los insumos (queryString = "")
  };

  // Helpers (se mantienen)
  const nombreCategoria = (id) => {
    const c = categorias.find((x) => x.id === Number(id));
    return c ? c.nombre : `ID ${id}`;
  };
  const nombreProveedor = (id) => {
    const p = proveedores.find((x) => x.id === Number(id));
    return p ? p.nombre : `ID ${id}`;
  };

  const categoriasActivas = categorias.filter((c) => c.activo);
  const proveedoresActivos = proveedores.filter((p) => p.activo);

  return (
    <div className="container-fluid my-4">
      <h1 className="h3 mb-3">Insumos</h1>

      {error && <div className="alert alert-danger">{error}</div>}
      {ok && <div className="alert alert-success">{ok}</div>}

      {/* Formulario */}
      <div className="card">
        <div className="card-header">
          Crear Nuevo Insumo
        </div>
        <div className="card-body">
          <form onSubmit={onSubmit} className="row g-3">
            {/* ... (Bloques de inputs) ... */}

            <div className="col-md-6">
              <label className="form-label">Nombre del insumo*</label>
              <input
                name="nombre_insumo"
                className="form-control"
                value={form.nombre_insumo}
                onChange={onChange}
                placeholder="Mínimo 10 caracteres"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">SKU*</label>
              <input
                name="sku"
                className="form-control"
                value={form.sku}
                onChange={onChange}
                placeholder="Mínimo 2 caracteres"
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label">Descripción</label>
              <input
                name="descripcion"
                className="form-control"
                value={form.descripcion}
                onChange={onChange}
                placeholder="(opcional)"
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Precio unitario*</label>
              <input
                name="precio_unitario"
                className="form-control"
                value={form.precio_unitario}
                onChange={onChange}
                inputMode="decimal"
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Stock actual*</label>
              <input
                name="stock_actual"
                className="form-control"
                value={form.stock_actual}
                onChange={onChange}
                inputMode="numeric"
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Stock mínimo*</label>
              <input
                name="stock_minimo"
                className="form-control"
                value={form.stock_minimo}
                onChange={onChange}
                inputMode="numeric"
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Categoría ID*</label>
              <select
                name="categoria_id"
                className="form-select"
                value={form.categoria_id}
                onChange={onChange}
                required
              >
                <option value="">Seleccionar categoría</option>
                {categoriasActivas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} (ID {c.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label className="form-label">Proveedor ID*</label>
              <select
                name="proveedor_id"
                className="form-select"
                value={form.proveedor_id}
                onChange={onChange}
                required
              >
                <option value="">Seleccionar proveedor</option>
                {proveedoresActivos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} (ID {p.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <div className="form-check">
                <input
                  name="activo"
                  type="checkbox"
                  id="insumoActivo"
                  className="form-check-input"
                  checked={form.activo}
                  onChange={onChange}
                />
                <label htmlFor="insumoActivo" className="form-check-label">
                  Activo
                </label>
              </div>
            </div>

            {/* BOTONES DE ACCIÓN: CREAR O GUARDAR CAMBIOS */}
            <div className="col-12 d-flex gap-2">
              <button className="btn btn-primary">
                {editingId ? "Guardar Cambios" : "Crear"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Cancelar Edición
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card mt-4"> 
      <div className="card-header">
        Buscar Por Nombre
      </div>
      <div>
        <div className="card-body">
          <form onSubmit={onSearchSubmit} className="row g-3 align-items-end">
            {/* Columna del Nombre */}
            <div className="col-md-5">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control"
                value={searchNombre}
                onChange={(e) => setSearchNombre(e.target.value)}
                placeholder="Buscar por nombre..."
              />
            </div>

            {/* 🏆 Columna del Estado (Toggle Switch) */}
            <div className="col-md-4">
              <label className="form-label">Estado</label>
              {/* Usamos mt-2 para alinear verticalmente después de la label */}
              <div className="form-check form-switch mt-2"> 
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="searchActivoSwitch"
                  checked={searchActivo}
                  onChange={(e) => setSearchActivo(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="searchActivoSwitch">
                  {/* Muestra dinámicamente el estado */}
                  {searchActivo ? 'Activo' : 'Inactivo'}
                </label>
              </div>
            </div>
            
              {/* Columna de Botones */}
              <div className="col-md-3 d-flex gap-2">
              {/* Usamos un div para contener los dos botones verticalmente alineados */}
                <div className="d-grid gap-2 w-100">
                  <button type="submit" className="btn btn-primary">Buscar</button>
                  <button type="button" 
                          onClick={onClearSearch} 
                          className="btn btn-secondary">
                  Limpiar</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* LISTADO */}
      <div className="card mt-4">
        <div className="card-body p-0">
          <div className="d-flex justify-content-between align-items-center px-3 pt-3">
            <h2 className="h5 m-0">Insumos cargados</h2>
            <span className="text-muted">{items.length} ítems</span>
          </div>

          {loadingList ? (
            <div className="p-4 d-flex align-items-center gap-2">
              <div className="spinner-border spinner-border-sm" role="status" />
              <span>Cargando insumos…</span>
            </div>
          ) : items.length === 0 ? (
            <div className="p-4 text-muted">Aún no hay insumos.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: 80 }}>ID</th>
                    <th>Nombre</th>
                    <th>SKU</th>
                    <th>Categoría</th>
                    <th>Proveedor</th>
                    <th className="text-end" style={{ width: 120 }}>
                      Stock
                    </th>
                    <th className="text-end" style={{ width: 140 }}>
                      Precio
                    </th>
                    <th style={{ width: 100 }}>Estado</th>
                    <th style={{ width: 180 }} className="text-center">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    // 🔑 CORRECCIÓN DEL WARNING DE WHITESPACE (Eliminando espacios entre <td>)
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.nombre}</td>
                      <td>{row.sku}</td>
                      <td>{nombreCategoria(row.categoria_id)}</td>
                      <td>{nombreProveedor(row.proveedor_id)}</td>
                      <td className="text-end">
                        {row.stock}{" "}
                        <small
                          className={`badge ${
                            row.stock <= row.minimo
                              ? "text-bg-warning"
                              : "text-bg-secondary"
                          }`}
                        >
                          min {row.minimo}
                        </small>
                      </td>
                      <td className="text-end">
                        {row.precio.toLocaleString("es-AR")}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            row.activo ? "text-bg-success" : "text-bg-secondary"
                          }`}
                        >
                          {row.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="text-center">
                        {/* 🔑 Botón Editar */}
                        <button
                          className="btn btn-sm btn-outline-info me-2"
                          onClick={() => onEditRow(row)}
                        >
                          Editar
                        </button>

                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => onDeleteRow(row)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
