import api from "./api";

// Crear
export const crearProveedor = async (payload) => {
  const body = {
    nombre_proveedor: (payload.nombre || "").trim(),
    cuit: Number(payload.cuit), // 👈 number
    telefono: (payload.telefono || "").trim(),
    email: (payload.email || "").trim(),
    direccion: (payload.direccion || "").trim(),
    activo: Boolean(payload.activo),
  };
  // Validación defensiva para evitar NaN
  if (!Number.isFinite(body.cuit) || body.cuit <= 0) {
    throw new Error("CUIT debe ser un número válido mayor a 0.");
  }
  const res = await api.post("/proveedores", body);
  return res.data;
};

// Actualizar
export const actualizarProveedor = async (id, payload) => {
  const body = {
    nombre_proveedor: (payload.nombre || "").trim(),
    cuit: Number(payload.cuit),
    telefono: (payload.telefono || "").trim(),
    email: (payload.email || "").trim(),
    direccion: (payload.direccion || "").trim(),
    activo: Boolean(payload.activo),
  };
  if (!Number.isFinite(body.cuit) || body.cuit <= 0) {
    throw new Error("CUIT debe ser un número válido mayor a 0.");
  }
  const res = await api.patch(`/proveedores/${Number(id)}`, body);
  return res.data;
};

export const getProveedores = async (queryString = "") => {
  const res = await api.get(`/proveedores/buscar/proveedor${queryString}`);
  return res.data;
};

export const eliminarProveedor = async (id) => {
  const res = await api.delete(`/proveedores/${Number(id)}`);
  return res.data;
};
