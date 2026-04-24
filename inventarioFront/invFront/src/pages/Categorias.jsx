// src/pages/categorias.jsx
// FRONT — src/pages/categorias.jsx
import { useEffect, useState } from "react";
import {
  getCategorias,
  createCategoria,
  updateCategoria,
  deleteCategoria,
  buscarCombinado,
  normalizeActive,
} from "../services/categorias.js";


export default function Categorias() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ id: null, nombre: "", activo: true, });
  const [activo, setActivo] = useState(true);
  const [nombreCategoria, setNombreCategoria] = useState("");

  
  // Normaliza el objeto que viene del backend a {id, nombre}
  const norm = (raw) => ({
    id:
      raw?.categoria_id ??
      raw?.id ??
      raw?._id ??
      raw?.CategoriaId ??
      raw?.Id ??
      null,
    nombre:
      raw?.nombre_categoria ??
      raw?.nombre ??
      raw?.NombreCategoria ??
      raw?.Nombre ??
      "",
    activo: normalizeActive(
      raw?.activo ??
      raw?.es_activo ??
      raw?.is_active ??
      raw?.Activo ??
      false, // Valor predeterminado en caso de no encontrar nada
    ),
  });

  const load = async (queryString = "") => {
    try {
      setLoading(true);
      setError("");
      const data = await getCategorias(queryString); // si no usás búsqueda, el service ignora q
      const normalized = Array.isArray(data) ? data.map(norm) : [];
      setItems(normalized.filter((x) => x.id != null));
    } catch (e) {
      console.error(e);
      setError("No se pudieron cargar las categorías");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSearch = async (e) => {
    e.preventDefault();
    await load();
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    const nombre_categoria = form.nombre.trim();
    const activo = form.activo; 
    
    // Verificación básica
    if (!nombre_categoria) return; 

    try {
        setError("");
        
        const body = { 
            nombre_categoria, 
            activo: activo 
        };

        if (form.id != null) {
            // PATCH /categorias/:id (el service mapea a nombre_categoria)
            // 💡 Enviamos el nombre Y el estado activo en la actualización
            await updateCategoria(form.id, body); 
        } else {
            // POST /categorias
            // 💡 Enviamos el nombre Y el estado activo en la creación
            await createCategoria(body); 
        }
        
        // Limpiamos el formulario (Asegúrate de inicializar activo con el valor deseado)
        setForm({ 
          id: null, 
          nombre: "", 
          activo: true 
        }); 
        
        // Recargamos los datos de la tabla
        await load(); 
    } catch (e) {
        console.error(e);
        setError("Error guardando la categoría");
    }
};

  const onEdit = (cat) => {
    setForm({ id: cat.id, nombre: cat.nombre || "", activo: cat.activo});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (cat) => {
    if (cat.id == null) return;
    if (!window.confirm(`¿Eliminar categoría "${cat.nombre}"?`)) return;
    try {
      setError("");
      await deleteCategoria(Number(cat.id));
      await load();
    } catch (e) {
      console.error(e);
      setError("No se pudo eliminar");
    }
  };

  const onBuscarSubmit = (e) => {
        e.preventDefault();
        if (!nombreCategoria.trim() && !activo) {
      setItems([]);
      return;
    }
    buscarCombinado({ nombreCategoria, activo, setCategorias: setItems });
  };

  return (
    <div className="container-fluid my-4">
      <h1 className="h3 mb-4">Categorías</h1>
    
      {/* Crear / Actualizar */}
      <div className="card mb-4">
        <div className="card-header">
          Crear Nueva Categoria
        </div>
        <div className="card-body">
          <form onSubmit={onSubmit} className="row g-2 align-items-center">
            <div className="col-md-8">
              <input
                className="form-control"
                placeholder="Nombre de la categoría"
                value={form.nombre}
                onChange={(e) =>
                  setForm((f) => ({ ...f, nombre: e.target.value }))
                }
                required
              />
            </div>
            <div className = "col-md-4">
              <div className="form-check form-switch">
                <input
                  className="form-check-input" 
                  type="checkbox"
                  role="switch"
                  id="activoSwitch"
                  checked={form.activo}
                  onChange={(e) =>
                    setForm((f) => ({...f, activo: e.target.checked}))
                  } 
                />
              </div>
            </div>
            <div className="col-md-4 d-flex gap-2">
              <button className="btn btn-primary" type="submit">
                {form.id != null ? "Actualizar" : "Crear"}
              </button>
              {form.id != null && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setForm({ id: null, nombre: "" })}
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
          Filtrar Por Nombre
      </div>
      <div>
      <div className="card-body">
        <form onSubmit={onBuscarSubmit} className="mb-3">
          <div className="row g-2 align-items-center">
            <div className="col-md-5">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control"
                placeholder="Buscar por nombre…"
                value={nombreCategoria}
                onChange={(e) => setNombreCategoria(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Estado</label>
              <div className="form-check form-switch mt-2">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="activoSwitch"
                  checked={activo}
                  onChange={(e) => setActivo(e.target.checked)}
                />
                  <label className="form-check-label" htmlFor="activoSwitch">
                    Estado: {activo ? 'Activo' : 'Inactivo'}
                  </label>
              </div>
            </div>
            <div className="col-md-2 d-grid gap-2">
              <button type="submit" className="btn btn-primary w-100">Buscar</button>
              <button type="button" className="btn btn-secondary w-100"
                onClick={() => {
                  setNombreCategoria('');
                  setActivo(true);
                  load(); // o volver a cargar todas
                }}
              >
                Limpiar
              </button>
            </div>
          </div>
        </form>
        </div>
      </div>
    </div>

      {error && (
        <div
          className="alert alert-danger d-flex align-items-center"
          role="alert"
        >
          <span className="me-2">⚠️</span> {error}
        </div>
      )}

      {loading && (
        <div className="d-flex align-items-center gap-2">
          <div className="spinner-border spinner-border-sm" role="status" />
          <span>Cargando…</span>
        </div>
      )}

      {/* Tabla */}
      {!loading && (
        <div className="card">
          <div className="card-body p-0">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 100 }}>ID</th>
                  <th>Nombre</th>
                  <th>Estado</th>
                  <th style={{ width: 180 }} className="text-center">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr>
                    <td colSpan="3" className="text-center text-muted py-4">
                      No hay categorías
                    </td>
                  </tr>
                )}

                {items.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.id}</td>
                    <td>{cat.nombre}</td>
                    <td>
                        <span
                          className={`badge ${
                            Number(cat.activo) === 1 ? "text-bg-success" : "text-bg-secondary"
                          }`}
                        >
                          {Number(cat.activo) === 1 ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                    <td className="text-center">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary me-2"
                        onClick={() => onEdit(cat)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => onDelete(cat)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
