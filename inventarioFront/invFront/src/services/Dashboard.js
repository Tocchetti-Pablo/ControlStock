// src/services/Dashboard.js
import api from "./api"; // Asumiendo que 'api' es tu instancia configurada de Axios


/**
 * Obtiene el resumen de KPIs (indicadores clave de rendimiento) del Dashboard.
 * * @returns {Promise<Object>} Un objeto con las métricas del dashboard.
 * @throws {Error} Si la llamada al backend falla.
 */



export const getKpiSummary = async () => {
  try {
    const response = await api.get("/dashboard/kpis");
    return response.data;
  } catch (error) {
    // Manejo de errores en el lado del cliente (Front-end)
    console.error("Error al obtener los KPIs del dashboard:", error);
    throw error;
  }
};

//Stock por debajo del minimo
export const getLowStockItems = async () => {
    try {
        // 🏆 Usamos el endpoint para obtener el array detallado.
        const res = await api.get('/dashboard/low-stock-details'); 
        // Aseguramos que el retorno sea un array, aunque Axios ya lo deserializa.
        return Array.isArray(res.data) ? res.data : [];
    } catch (error) {
        console.error("Error al obtener el listado de stock bajo:", error);
        throw error;
    }
};

export const getMovementFlowData = async (inicio, fin) => {
    try {
        // 🔑 Usamos el endpoint con los query parameters definidos en el backend
        const response = await api.get('/dashboard/flow-by-date', {
            params: {
                inicio: inicio,
                fin: fin
            }
        });
        
        // El backend devuelve: [{ fecha: '2025-11-05', tipo: 'Entrega', totalUnidadesMovidas: 1050 }, ...]
        return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
        console.error("Error al obtener los datos de flujo de movimientos:", error);
        throw error;
    }
};

export const formatFlowDataForChart = (data) => {
    const aggregated = {};

    data.forEach(item => {
        // Usa solo la parte YYYY-MM-DD
        const dateKey = item.fecha.slice(0, 10); 
        const typeKey = item.tipo === 'Compra' ? 'Entradas' : 'Salidas';
        
        if (!aggregated[dateKey]) {
            aggregated[dateKey] = { fecha: dateKey, Entradas: 0, Salidas: 0 };
        }
        
        // Sumar y convertir a número flotante
        aggregated[dateKey][typeKey] += parseFloat(item.totalUnidadesMovidas);
    });

    return Object.values(aggregated).sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
};


// Puedes exportar el objeto api si lo necesitas en otros lugares,
// pero usualmente solo exportas las funciones de servicio.
