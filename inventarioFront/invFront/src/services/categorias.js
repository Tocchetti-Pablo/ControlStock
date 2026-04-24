/*import api from "./api";

export const getCategorias = async (q) => {
  const resp = await api.get("/categorias", { params: q ? { q } : {} });
  return Array.isArray(resp.data) ? resp.data : resp.data.items ?? [];
};

export const createCategoria = async (payload) => {
  // payload esperado: { nombre: string }
  const resp = await api.post("/categorias", payload);
  return resp.data;
};

export const updateCategoria = async (id, payload) => {
  const resp = await api.patch(`/categorias/${id}`, payload);
  return resp.data;
};

export const deleteCategoria = async (id) => {
  const resp = await api.delete(`/categorias/${id}`);
  return resp.data;
};
*/
// src/services/categorias.js
import api from "./api";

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

// Función auxiliar para normalizar el estado activo
  export const normalizeActive = (value) => {
      return value === 1 || value === "1" || value === true; // Asume que 0, '0', false, null, undefined es inactivo
  }



// Lista
export const getCategorias = async (q = "") => {
  const res = await api.get("/categorias", q ? { params: { q } } : undefined);
  return res.data;
};

// Crear  -> el backend espera "nombre_categoria"
export const createCategoria = async ({ nombre_categoria, activo }) => {
  const nombreLimpio = (nombre_categoria ?? "").trim();

  const body = { 
    nombre_categoria: nombreLimpio, 
    activo 
  };

  const res = await api.post("/categorias", body);
  
  return res.data;
};

// Búsqueda combinada por nombre y estado
export const buscarCombinado = async ({ nombreCategoria, activo, setCategorias }) => {
    // 1. Limpieza y codificación del parámetro 'nombre'
    const nombreLimpio = nombreCategoria.trim();
    if (!nombreLimpio) {
        console.warn("Término de búsqueda vacío.");
        setCategorias([]);
        return; 
    }
    const nombreParam = encodeURIComponent(nombreLimpio);
    const activoParam = activo ? '1' : '0'; 

    // 3. Construcción de la URL (Usando el endpoint de búsqueda específica)
    // El endpoint correcto era /categorias/buscar/nombre
    const url = `/api/categorias/buscar/nombre?nombre=${nombreParam}&activo=${activoParam}`; 
    
    try {
      const response = await fetch(url);
        
      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error al buscar categorías:", errorData.message || response.statusText);
        setCategorias([]);
        return;
      }

      const resultado = await response.json();
      // Asegúrate de que 'resultado' sea un array (incluso si es un solo elemento)
      // Como el service devolvía getOne(), el resultado será un objeto o null.
      const categoriasArray = resultado ? (Array.isArray(resultado) ? resultado : [resultado]) : [];
        
      const normalizeResult = categoriasArray.map(norm);

      setCategorias(normalizeResult);  
    } catch (error) {
        console.error("Error de conexión o parseo:", error);
        setCategorias([]);
    }
};

// Actualizar -> PATCH (no PUT) y el campo "nombre_categoria"
export const updateCategoria = async (id, body) => {
  
  const res = await api.patch(`/categorias/${id}`, body);
  return res.data;
};

// Eliminar
export const deleteCategoria = async (id) => {
  const res = await api.delete(`/categorias/${id}`);
  return res.data;
};
