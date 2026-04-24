//movimientos.jsx
import { useEffect, useState } from "react";
import {
  createMovimiento,
  getMovimientos,
  getMovimientoDetalle,
} from "../services/movimientos";
import { getInsumos } from "../services/insumos";

const TIPOS = ["Compra", "Entrega"];

export default function MovimientosPage() {
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [insumos, setInsumos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);

  // ESTADOS para el detalle y filtros
  const [detalleMovimiento, setDetalleMovimiento] = useState(null);
  const [loadingDetalle, setLoadingDetalle] = useState(false);
  const [detalleError, setDetalleError] = useState("");
  const [filtro, setFiltro] = useState({
    inicio: "",
    fin: "",
  });

  const [form, setForm] = useState({
    tipo_movimiento: "Entrega",
    motivo: "",
    referencia: "",
    activo: true,
    items: [{ id: Date.now(), insumo_id: "", cantidad: "" }],
  });

  // ----------------------------------------------------------------------
  // CARGA DE DATOS 
  // ----------------------------------------------------------------------
  const loadMovimientos = async (params = {}) => {
    setError("");
    setDetalleError("");
    try {
      const raw = await getMovimientos(params);

      const normMov = (raw) => {

        const formatDate = (dateString) => {
        // Si la cadena de fecha existe, la divide por 'T' y toma el primer elemento (la fecha)
        return dateString ? dateString.split('T')[0] : 'N/A';
        };

        return{
        id: raw?.movimiento_id ?? raw?.id ?? null,
        tipo_movimiento: raw?.tipo_movimiento ?? 'N/A',
        motivo: raw?.motivo ?? 'N/A',
        referencia: raw?.referencia ?? 'N/A',
        activo: raw?.activo,
        fecha: formatDate(raw?.created_at),
        };
      };

      setMovimientos(raw.map(normMov));
    } catch (e) {
      console.error(e);
      setError("No se pudieron cargar los movimientos.");
    }
  };

  const loadInsumos = async () => {
    try {
      const raw = await getInsumos();
      const norm = (r) => ({
        id: r?.insumo_id ?? r?.id,
        nombre: r?.nombre_insumo ?? r?.nombre,
        activo: typeof r?.activo === "boolean" ? r.activo : true,
        stock: Number(r?.stock_actual ?? 0),
      });
      const list = raw.map(norm).filter((x) => x.id != null);
      setInsumos(list);
    } catch (e) {
      console.error(e);
      setError("No se pudieron cargar los insumos.");
    }
  };

  useEffect(() => {
    (async () => {
      await loadInsumos();
      loadMovimientos();
    })();
  }, []);

  // ----------------------------------------------------------------------
  // HANDLERS DEL FORMULARIO
  // ----------------------------------------------------------------------

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

 const onItemChange = (idToUpdate, key, value) => {
    setForm((f) => {
      const items = f.items.map((item) => {
        if (item.id !== idToUpdate) return item;

        // Nuevo ítem con el valor actualizado
        const updatedItem = { ...item, [key]: value, stockError: "" }; // Limpiar error al cambiar

        // CLAVE 2: Lógica de validación de stock al cambiar la cantidad
        if (
          key === "cantidad" && 
          f.tipo_movimiento === "Entrega" && // Solo validar stock en Entregas
          Number(value) > 0
        ) {
          const insumo = insumos.find((i) => i.id === Number(updatedItem.insumo_id));
          const currentStock = insumo?.stock || 0;
          const requestedAmount = Number(value);

          if (requestedAmount > currentStock) {
            updatedItem.stockError = `Stock insuficiente. Máx: ${currentStock}`;
          }
        }
        
        // CLAVE 3: Lógica de validación de stock al cambiar el insumo
        if (
          key === "insumo_id" && 
          f.tipo_movimiento === "Entrega" && 
          Number(updatedItem.cantidad) > 0
        ) {
          const insumo = insumos.find((i) => i.id === Number(value));
          const currentStock = insumo?.stock || 0;
          const requestedAmount = Number(updatedItem.cantidad);

          if (requestedAmount > currentStock) {
            updatedItem.stockError = `Stock insuficiente. Máx: ${currentStock}`;
          }
        }

        return updatedItem;
      });
      return { ...f, items };
    });
  };

  const addItem = () =>
    setForm((f) => ({
      ...f,
      items: [
        ...f.items,
        {
          id: Date.now(), // Nuevo ID único
          insumo_id: "",
          cantidad: "",
          stockError: "",
        },
      ],
    }));

  const removeItem = (idToRemove) =>
    setForm((f) => ({
      ...f,
      items: f.items.filter((it) => it.id !== idToRemove),
    }));

  const validate = () => {
    if (!TIPOS.includes(form.tipo_movimiento)) return "Tipo inválido.";
    if (
      !form.motivo ||
      form.motivo.trim().length < 3 ||
      form.motivo.length > 150
    )
      return "Motivo entre 3 y 150 caracteres.";
    if (
      !form.referencia ||
      form.referencia.trim().length < 3 ||
      form.referencia.length > 100
    )
      return "Referencia entre 3 y 100 caracteres.";
    if (!form.items.length) return "Agregá al menos un ítem.";
    
    const isSalida = form.tipo_movimiento === "Entrega";

    let hasValidItem = false;

    for (const it of form.items) {
      const id = Number(it.insumo_id);
      const cant = Number(it.cantidad);

      const isValid = Number.isFinite(id) && id > 0 && Number.isFinite(cant) && cant > 0;

      if (!isValid){
        continue;
      }

      hasValidItem = true;

      if (it.stockError && isSalida) {
        return `Error de stock en un ítem: ${it.stockError}`;
      }

      const insumoData = insumos.find(i => i.id === id);
      if (insumoData && !insumoData.activo) {
        return `El insumo ${insumoData.nombre} está inactivo.`;
      }
    }
    if (!hasValidItem){
      return "Agrega al menos un item con Insumo y Cantidad valido (> 0).";
    }
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");
    const v = validate();
    if (v) return setError(v);

    const payload = {
      tipo_movimiento: form.tipo_movimiento,
      motivo: form.motivo,
      referencia: form.referencia,
      activo: form.activo,
      movimientoInsumos: form.items.map((it) => ({
        insumo_id: Number(it.insumo_id),
        cantidad: Number(it.cantidad),
      })),
    };
    try {
      await createMovimiento(payload);
      setOk("Movimiento registrado ✅");
      await loadMovimientos(filtro);
      await loadInsumos();
      setForm({
        tipo_movimiento: "Entrega",
        motivo: "",
        referencia: "",
        activo: true,
        items: [{ id: Date.now(), insumo_id: "", cantidad: "", stockError: "" }],
      });
    } catch (e2) {
      console.error(e2);
      const msg =
        e2?.response?.data?.message?.join?.(" • ") ||
        e2?.response?.data?.message ||
        e2?.message ||
        "Error registrando el movimiento";
      setError(msg);
    }
    
  };

  // ----------------------------------------------------------------------
  // LÓGICA DE TABLA Y ACCIONES
  // ----------------------------------------------------------------------

  const handleVerDetalles = async (mov) => {
    const id = mov.id;
    setDetalleError("");
    if (!id || id === "null" || id === 0) {
      setDetalleError("ID de movimiento inválido.");
      return;
    }
    setDetalleMovimiento(null);
    setLoadingDetalle(true);
    try {
      const detalle = await getMovimientoDetalle(id);
      setDetalleMovimiento(detalle);
    } catch (e) {
      console.error(e);
      setDetalleError(
        "Error al cargar los detalles del movimiento. Verifique el backend."
      );
    } finally {
      setLoadingDetalle(false);
    }
  };

  const handleCerrarDetalles = () => {
    setDetalleMovimiento(null);
    setDetalleError("");
  };

  const onFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltro((f) => ({ ...f, [name]: value }));
  };
  const handleFiltrar = (e) => {
    e.preventDefault();
    if (!filtro.inicio || !filtro.fin) {
      return setError("Debes seleccionar ambas fechas para filtrar.");
    }
    setError("");
    loadMovimientos(filtro);
  };
  const handleLimpiarFiltro = () => {
    setFiltro({ inicio: "", fin: "" });
    setError("");
    loadMovimientos();
  };

  // ----------------------------------------------------------------------
  // RENDERIZADO
  // ----------------------------------------------------------------------

  return (
    <div className="container-fluid my-4">
      <h1 className="h3 mb-3">Movimientos</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {ok && <div className="alert alert-success">{ok}</div>}
      {/* --- FORMULARIO DE REGISTRO --- */}
      <form onSubmit={onSubmit} className="row g-3">
        {/* Bloques de formulario (Tipo, Motivo, Referencia) */}
        <div className="col-md-4">
          <label className="form-label">Tipo de movimiento*</label>
          <select
            name="tipo_movimiento"
            className="form-select"
            value={form.tipo_movimiento}
            onChange={onChange}
          >
            {TIPOS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Motivo*</label>
          <input
            name="motivo"
            className="form-control"
            value={form.motivo}
            onChange={onChange}
            placeholder="Pedido, Ajuste, etc."
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Referencia*</label>
          <input
            name="referencia"
            className="form-control"
            value={form.referencia}
            onChange={onChange}
            placeholder="Ej: OC-3100"
          />
        </div>
        <div className="col-12">
          <div className="form-check">
            <input
              type="checkbox"
              id="movActivo"
              name="activo"
              className="form-check-input"
              checked={form.activo}
              onChange={onChange}
            />
            <label htmlFor="movActivo" className="form-check-label">
              Activo
            </label>
          </div>
        </div>

        <div className="col-12">
          <h5 className="mt-3">Detalle de insumos</h5>

          {form.items.map((it) => (
            <div key={it.id} className="row g-2 align-items-center mb-2">
              <div className="col-md-6">
                <select
                  className="form-select"
                  value={it.insumo_id}
                  onChange={(e) =>
                    onItemChange(it.id, "insumo_id", e.target.value)
                  }
                >
                  <option value="">Seleccionar insumo</option>
                  {insumos.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.nombre} (ID {x.id}) (Stock: {x.stock})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <input
                  className="form-control"
                  placeholder="Cantidad (>0)"
                  value={it.cantidad}
                  onChange={(e) =>
                    onItemChange(it.id, "cantidad", e.target.value)
                  }
                  type="number"
                  inputMode="numeric"
                />
                {it.stockError && (
                    <div className="invalid-feedback d-block">
                        {it.stockError}
                    </div>
                )}
              </div>
              <div className="col-md-2 text-end">
                {form.items.length > 1 &&(
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => removeItem(it.id)}
                >
                  Quitar
                </button>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={addItem}
          >
            Agregar ítem
          </button>
        </div>

        <div className="col-12">
          <button className="btn btn-primary">Registrar movimiento</button>
        </div>
      </form>
      {/* --- SECCIÓN DE FILTRO POR FECHA --- */}
      <h2 className="mt-5">Filtro por Fecha</h2>
      <form
        onSubmit={handleFiltrar}
        className="row g-3 mb-4 p-3 border rounded"
      >
        <div className="col-md-5">
          <label className="form-label">Fecha Inicio</label>
          <input
            type="date"
            name="inicio"
            className="form-control"
            value={filtro.inicio}
            onChange={onFiltroChange}
            required
          />
        </div>
        <div className="col-md-5">
          <label className="form-label">Fecha Fin</label>
          <input
            type="date"
            name="fin"
            className="form-control"
            value={filtro.fin}
            onChange={onFiltroChange}
            required
          />
        </div>
        <div className="col-md-2 d-flex align-items-end gap-2">
          <button type="submit" className="btn btn-primary w-100">
            Filtrar
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handleLimpiarFiltro}
            title="Limpiar Filtros"
          >
            ❌
          </button>
        </div>
      </form>
      {/* --- TABLA DE MOVIMIENTOS CARGADOS --- */}
      <h2 className="mt-5">
        Movimientos Registrados ({movimientos.length} ítems)
      </h2>
      {loadingDetalle && (
        <div className="text-center my-3">Cargando detalles...</div>
      )}
      {detalleError && (
        <div className="alert alert-warning mt-3">{detalleError}</div>
      )}
      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tipo</th>
              <th>Motivo</th>
              <th>Referencia</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {movimientos.map((mov) => (
              <tr key={mov.id}>
                <td>{mov.id}</td>
                <td>{mov.tipo_movimiento}</td>
                <td>{mov.motivo}</td>
                <td>{mov.referencia}</td>
                <td>
                  <span
                    className={`badge ${
                      mov.activo ? "bg-success" : "bg-danger"
                    }`}
                  >
                    {mov.activo ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td>{mov.fecha}</td>
                <td style={{ minWidth: 200 }}>
                  <button
                    className="btn btn-sm btn-outline-info me-2"
                    onClick={() => handleVerDetalles(mov)}
                    disabled={loadingDetalle}
                  >
                    Ver Detalles
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {movimientos.length === 0 && (
          <p className="text-center">No hay movimientos registrados.</p>
        )}
      </div>
      {/* --- MODAL DE DETALLES --- */}
      {detalleMovimiento && (
        <DetalleMovimientoModal
          detalle={detalleMovimiento}
          onClose={handleCerrarDetalles}
        />
      )}
    </div>
  );
}

// COMPONENTE MODAL DE DETALLES 
const DetalleMovimientoModal = ({ detalle, onClose }) => {
  const items = detalle.movimientoInsumos || [];

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
    >
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              Detalle Movimiento ID: {detalle.id || detalle.movimiento_id}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>
          <div className="modal-body">
            <h6>Información General</h6>
            <p>
              <strong>Tipo:</strong> {detalle.tipo_movimiento}
            </p>
            <p>
              <strong>Motivo:</strong> {detalle.motivo}
            </p>
            <p>
              <strong>Referencia:</strong> {detalle.referencia}
            </p>
            <hr />
            <h6>Insumos Afectados ({items.length})</h6>

            {items.length > 0 ? (
              <table className="table table-bordered table-sm">
                <thead>
                  <tr>
                    <th>ID Insumo</th>
                    <th>Insumo</th>
                    <th>SKU</th>
                    <th>Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.movimiento_insumo_id || item.id || index}>
                      {/* 🔑 CLAVE: Muestra la FK insumo_id */}
                      <td>{item.insumo_id || "N/A"}</td>
                      <td>
                        {item.insumo.nombre_insumo ||
                          item.insumo.nombre ||
                          "N/A"}
                      </td>
                      <td>{item.insumo.sku || "N/A"}</td>
                      <td>{item.cantidad}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="alert alert-info">
                No hay insumos registrados para este movimiento.
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
