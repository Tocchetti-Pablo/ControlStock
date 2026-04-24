import api from "./api";

export const TIPO_MOV = {
  COMPRA: "compra",
  VENTA: "venta",
};

export async function createMovimiento(payload) {
  const body = {
    tipo_movimiento: payload.tipo_movimiento,
    motivo: payload.motivo.trim(),
    referencia: payload.referencia.trim(),
    activo: Boolean(payload.activo),
    movimientoInsumos: payload.movimientoInsumos, // Ya viene mapeado y listo
  };
  const res = await api.post("/movimientos", body);
  return res.data;
}

export async function getMovimientos(params = {}) {
  // Si params es vacío, usa la ruta base /movimientos, si no, usa la ruta /movimientos/fecha
  const url =
  params.inicio && params.fin
    ? "/movimientos/buscar/por-fecha"
    : "/movimientos";
  const res = await api.get(url, { params });
  return res.data;
}

export async function getMovimientoDetalle(id) {
  // Llama al endpoint GET /movimientos/:id
  const res = await api.get(`/movimientos/${Number(id)}`);
  return res.data;
}
