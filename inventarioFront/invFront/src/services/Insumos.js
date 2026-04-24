// FRONT — src/services/insumos.js
import api from "./api";

// 🏆 FUNCIÓN DE CARGA/BÚSQUEDA (GET)
// Acepta una query string (filtros) o una cadena vacía para traer todos.
export const getInsumos = async (queryString = "") => {
    // La URL debe ser la ruta de búsqueda que configuraste en tu Controller
    const res = await api.get(`/insumos/buscar/insumo${queryString}`);
    return res.data; // array
};

export const createInsumo = async (payload) => {
  const body = {
    // strings
    nombre_insumo: (payload.nombre_insumo ?? payload.nombre ?? "").trim(),
    sku: (payload.sku || "").trim(),
    descripcion: payload.descripcion?.trim() || undefined,

    // números (evitar NaN)
    precio_unitario:
      payload.precio_unitario === "" || payload.precio_unitario == null
        ? 0
        : Number(payload.precio_unitario),

    stock_actual:
      payload.stock_actual === "" || payload.stock_actual == null
        ? 0
        : Number(payload.stock_actual),

    stock_minimo:
      payload.stock_minimo === "" || payload.stock_minimo == null
        ? 0
        : Number(payload.stock_minimo),

    // boolean
    activo: payload.activo == null ? true : Boolean(payload.activo),

    // FK requeridas
    categoria_id: Number(payload.categoria_id),
    proveedor_id:
      payload.proveedor_id === "" || payload.proveedor_id == null
        ? undefined
        : Number(payload.proveedor_id),
  };

  const res = await api.post("/insumos", body);
  return res.data;
};

export const updateInsumo = async (id, payload) => {
  // Crear el cuerpo de la solicitud (body) y asegurar el tipado correcto
  const body = {
    // strings
    nombre_insumo: (payload.nombre_insumo ?? payload.nombre ?? "").trim(),
    sku: (payload.sku || "").trim(),
    descripcion: payload.descripcion?.trim() || undefined,

    // 🔑 CONVERSIÓN A NÚMEROS (igual que en createInsumo)
    precio_unitario:
      payload.precio_unitario === "" || payload.precio_unitario == null
        ? 0
        : Number(payload.precio_unitario),

    stock_actual:
      payload.stock_actual === "" || payload.stock_actual == null
        ? 0
        : Number(payload.stock_actual),

    stock_minimo:
      payload.stock_minimo === "" || payload.stock_minimo == null
        ? 0
        : Number(payload.stock_minimo),

    // boolean
    activo: payload.activo == null ? true : Boolean(payload.activo),

    // 🔑 CONVERSIÓN DE FKs a números (crucial para 'positive number')
    categoria_id: Number(payload.categoria_id),
    proveedor_id:
      payload.proveedor_id === "" || payload.proveedor_id == null
        ? undefined
        : Number(payload.proveedor_id),
  };

  // Envía el body tipado correctamente
  const res = await api.patch(`/insumos/${Number(id)}`, body);
  return res.data;
};

/*export const getInsumos = async () => {
  const res = await api.get("/insumos");
  return res.data; // array
};*/

// Eliminar (o desactivar, según tu back)
export const deleteInsumo = async (id) => {
  const res = await api.delete(`/insumos/${Number(id)}`);
  return res.data;
};
