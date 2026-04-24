import { useEffect, useState } from "react";
import {
  getProveedores,
  crearProveedor,
  actualizarProveedor,
  eliminarProveedor,
} from "../services/proveedores";

export default function ProveedoresPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [editId, setEditId] = useState(null);
  const [searchNombre, setSearchNombre] = useState(''); 
  const [searchActivo, setSearchActivo] = useState(true);

  const [form, setForm] = useState({
    nombre: "",
    cuit: "",
    telefono: "",
    email: "",
    direccion: "",
    activo: true,
  });
  

  const normalizeProveedor = (raw) => ({
    // Mapea proveedor_id o id a 'id'
    id: raw?.proveedor_id ?? raw?.id ?? null,
    
    // Mapea nombre_proveedor o nombre a 'nombre'
    nombre: raw?.nombre_proveedor ?? raw?.nombre ?? "",
    
    // Mapea y asegura que el estado sea un booleano (true/false)
    activo: Boolean(raw?.activo ?? true),
    
    // Mantiene el resto de los campos (los pasamos directamente)
    cuit: raw?.cuit,
    telefono: raw?.telefono,
    email: raw?.email,
    direccion: raw?.direccion,
  });

  const load = async (query = "") => {
    try {
      setLoading(true);
      setError("");
      const data = await getProveedores(query);
      const normalized = Array.isArray(data) ? data.map(normalizeProveedor) : [];
      
      setRows(normalized);
    } catch (e) {
      console.error(e);
      setError("No se pudieron cargar los proveedores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSearchSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    const nombreLimpio = searchNombre.trim();
    const queryParams = [];

    // 1. Añadir filtro de nombre si no está vacío
    if (nombreLimpio) {
      queryParams.push(`nombre=${encodeURIComponent(nombreLimpio)}`);
    }

    // 2. Añadir filtro de activo si no es 'Todos' (cadena vacía)
    if (searchActivo !== '') {
      queryParams.push(`activo=${searchActivo}`);
    }

    // Si no hay ningún filtro, llamamos a load() sin query para cargar todos.
    if (queryParams.length === 0) {
      await load();
      return;
    }

    const queryString = `?${queryParams.join('&')}`;
    // Llama a load para actualizar la tabla 'rows' con los resultados filtrados
    await load(queryString); 
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const validate = () => {
    if (!form.nombre || form.nombre.trim().length < 3)
      return "El nombre debe tener al menos 3 caracteres.";
    const cuitNum = Number(form.cuit);
    if (!Number.isFinite(cuitNum) || cuitNum <= 0)
      return "CUIT debe ser un número válido mayor a 0.";
    if (!form.telefono || form.telefono.trim().length === 0)
      return "El teléfono es obligatorio.";
    if (!form.email || form.email.trim().length === 0)
      return "El email es obligatorio.";
    if (!form.direccion || form.direccion.trim().length === 0)
      return "La dirección es obligatoria.";
    if (form.telefono.length > 20) return "Teléfono máximo 20 caracteres.";
    if (form.email.length > 100) return "Email máximo 100 caracteres.";
    if (form.direccion.length > 250) return "Dirección máximo 250 caracteres.";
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

    try {
      if (editId != null) {
        await actualizarProveedor(editId, form);
        setOk("Proveedor actualizado ✅");
      } else {
        await crearProveedor(form);
        setOk("Proveedor creado ✅");
      }
      setForm({
        nombre: "",
        cuit: "",
        telefono: "",
        email: "",
        direccion: "",
        activo: true,
      });
      setEditId(null);
      await load();
    } catch (e) {
      console.error(e);
      const msg =
        e?.response?.data?.message?.join?.(" • ") ||
        e?.response?.data?.message ||
        e?.message ||
        "Error guardando el proveedor";
      setError(msg);
    }
  };

  const onEdit = (row) => {
    setEditId(row.proveedor_id ?? row.id ?? null);
    setForm({
      nombre: row.nombre_proveedor ?? row.nombre ?? "",
      cuit: row.cuit ?? "",
      telefono: row.telefono ?? "",
      email: row.email ?? "",
      direccion: row.direccion ?? "",
      activo: Boolean(row.activo ?? true),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (id) => {
    if (!id) return;
    if (!confirm("¿Eliminar proveedor?")) return;
    try {
      await eliminarProveedor(id);
      await load();
    } catch (e) {
      console.error(e);
      const msg =
        e?.response?.data?.message?.join?.(" • ") ||
        e?.response?.data?.message ||
        "No se pudo eliminar";
      setError(msg);
    }
  };
  const onClearSearch = () => {
    setSearchNombre('');
    setSearchActivo(true); // Restablecer a 'Todos'
    load(); // Vuelve a cargar TODOS los proveedores (porque load no tiene query)
  };

  return (
    <div className="container-fluid my-4">
      <h1 className="h3 mb-3">Proveedores</h1>

      {error && <div className="alert alert-danger">{error}</div>}
      {ok && <div className="alert alert-success">{ok}</div>}

    {/* Form */}
    <div className="card mb-4">
      <div className="card-header">
        Crear Nuevo Proveedor
      </div>
      <div className="card-body">
        <form onSubmit={onSubmit} className="row g-3">
          <div className="col-md-4">
            <label className="form-label">Nombre*</label>
              <input
                name="nombre"
                className="form-control"
                value={form.nombre}
                onChange={onChange}
                placeholder="Ej: Proveedor SRL"
                required
              />
          </div>

          <div className="col-md-4">
            <label className="form-label">CUIT*</label>
              <input
                name="cuit"
                className="form-control"
                value={form.cuit}
                onChange={onChange}
                placeholder="23304478421"
                required
              />
          </div>

          <div className="col-md-4">
            <label className="form-label">Teléfono*</label>
              <input
                name="telefono"
                className="form-control"
                value={form.telefono}
                onChange={onChange}
                placeholder="3492558877"
                required
              />
          </div>

          <div className="col-md-6">
            <label className="form-label">Email*</label>
              <input
                name="email"
                className="form-control"
                value={form.email}
                onChange={onChange}
                placeholder="contacto@proveedor.com"
                required
              />
          </div>

          <div className="col-md-6">
            <label className="form-label">Dirección*</label>
              <input
                name="direccion"
                className="form-control"
                value={form.direccion}
                onChange={onChange}
                placeholder="Bv. Roca 123"
                required
              />
          </div>

          <div className="col-12">
            <div className="form-check">
              <input
                name="activo"
                type="checkbox"
                className="form-check-input"
                id="activoProv"
                checked={form.activo}
                onChange={onChange}
              />
            <label className="form-check-label" htmlFor="activoProv">
              Activo
            </label>
            </div>
          </div>

          <div className="col-12">
            <button className="btn btn-primary">
              {editId != null ? "Actualizar" : "Crear"}
            </button>
              {editId != null && (
            <button
              type="button"
              className="btn btn-outline-secondary ms-2"
              onClick={() => {
                setEditId(null);
                setForm({
                  nombre: "",
                  cuit: "",
                  telefono: "",
                  email: "",
                  direccion: "",
                  activo: true,
                });
              }}
            >
                Cancelar
              </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card mb-4"> 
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
                <button type="button" onClick={onClearSearch} className="btn btn-secondary">Limpiar</button>
            </div>
          </div>
        </form>
      </div>
      </div>
  </div>

      {/* Tabla */}
      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <div className="p-3">Cargando…</div>
          ) : (
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 80 }}>ID</th>
                  <th>Nombre</th>
                  <th>CUIT</th>
                  <th>Teléfono</th>
                  <th>Email</th>
                  <th>Dirección</th>
                  <th>Estado</th>
                  <th className="text-center" style={{ width: 180 }}>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      Sin datos
                    </td>
                  </tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={r.id ?? i}>
                      <td>{r.id}</td>
                      <td>{r.nombre}</td>
                      <td>{r.cuit}</td>
                      <td>{r.telefono}</td>
                      <td>{r.email}</td>
                      <td>{r.direccion}</td>
                      <td>
                        <span
                          className={`badge ${
                            r.activo ? "text-bg-success" : "text-bg-secondary"
                          }`}
                        >
                          {r.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-secondary me-2"
                          onClick={() => onEdit(r)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => onDelete(r.proveedor_id ?? r.id)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
