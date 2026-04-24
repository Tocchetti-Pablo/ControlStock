// FRONT - src/services/Api.js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  headers: { "Content-Type": "application/json" },
});

export const asId = (id) => {
  const n = Number(id);
  if (Number.isNaN(n)) throw new Error("ID inválido");
  return n;
};

// ✅ Exporto AMBAS formas para que sirva cualquier import:
export { api }; // named export
export default api; // default export

/*import axios from "axios";
//agregado
const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
//fin agregado
const api = axios.create({
  baseURL: "/api", // ← proxy a 3000
  headers: { "Content-Type": "application/json" },
});

export default api;*/
