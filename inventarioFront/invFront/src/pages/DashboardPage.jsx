import React,{ useState, useEffect, useCallback, useRef } from "react";
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Divider,
  TextField,
  List, 
  ListItem, 
  ListItemText, 
  Button
} from "@mui/material";
import { LineChart } from '@mui/x-charts/LineChart';
import InventoryIcon from "@mui/icons-material/Inventory";
import WarningIcon from "@mui/icons-material/Warning";
import TimelineIcon from "@mui/icons-material/Timeline";

// 🚨 ASUMIMOS QUE ESTOS SERVICIOS HAN SIDO ACTUALIZADOS/CREADOS
import { getKpiSummary, getLowStockItems, getMovementFlowData, formatFlowDataForChart} from "../services/Dashboard"; // <-- Se asume que este archivo existe y tiene las dos funciones

// Helper Componente para los botones de navegación
const RouterLinkButton = ({ to, children }) => (
    <Button
        variant="contained"
        color="error"
        fullWidth
        component={RouterLink}
        to={to}
        sx={{ mb: 1, boxShadow: 3 }}
    >
        {children}
    </Button>
);

const getInitialDates = () => {
    const end = new Date();
    const start = new Date(end);
    start.setDate(end.getDate() - 30);
    
    return {
        start: start.toISOString().slice(0, 10),
        end: end.toISOString().slice(0, 10),
    };
};

export default function DashboardPage() {
    // --- ESTADOS PRINCIPALES ---
    const [kpis, setKpis] = useState(null);
    const [lowStockItems, setLowStockItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS DEL FLUJO (MOVIDOS AQUÍ) ---
    const initialDates = getInitialDates(); // 🔑 MOVIDO AQUÍ
    const [isLoadingFlow, setIsLoadingFlow] = useState(true);
    const [flowData, setFlowData] = useState([]);
    const [startDate, setStartDate] = useState(initialDates.start);
    const [endDate, setEndDate] = useState(initialDates.end);

    const startDateRef = useRef(startDate);
    const endDateRef = useRef(endDate);

    useEffect(() => {
        startDateRef.current = startDate;
        endDateRef.current = endDate;
    }, [startDate, endDate]);

    // -----------------------------------------------------------------
    // 🔑 FUNCIÓN DE FLUJO (useCallback MOVIDA AQUÍ)
    // -----------------------------------------------------------------
    const fetchFlowData = useCallback(async () => {
        // Validación básica
        const currentStart = startDateRef.current; 
        const currentEnd = endDateRef.current;

        if (!currentStart || !currentEnd) return;
        console.log(`Cargando datos desde: ${currentStart} hasta: ${currentEnd}`);  

        setIsLoadingFlow(true);
        try {
            // 🔑 REEMPLAZO DEL PLACEHOLDER: Llamada al servicio real
            const rawData = await getMovementFlowData(currentStart, currentEnd);
        
            // 🔑 Formatea los datos para el gráfico
            const formattedData = formatFlowDataForChart(rawData);
        
            // Establece el estado con los datos formateados
            setFlowData(formattedData);
        } catch (err) {
            console.error("Error al obtener datos de flujo:", err);
            // No establecemos error aquí para no sobreescribir el error principal
        } finally {
            setIsLoadingFlow(false);
        }
    }, []); // 🔑 Dependencias de useCallback

    // -----------------------------------------------------------------
    // HOOK PARA CARGAR LOS DATOS AL MONTAR (useEffect)
    // -----------------------------------------------------------------
    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            setError(null);
            
            try {
                // 1. Cargar KPIs y Alertas Críticas simultáneamente
                const [kpiData, lowStockData] = await Promise.all([
                    getKpiSummary(), 
                    getLowStockItems(), 
                ]);

                setKpis(kpiData); 
                setLowStockItems(Array.isArray(lowStockData) ? lowStockData : []);
                
                // 2. INICIAR LA CARGA DEL FLUJO
                await fetchFlowData(); // 🔑 Llamada válida

            } catch (err) {
                console.error("Error al cargar el dashboard:", err);
                setError("Error al cargar los datos. Verifique el backend.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [fetchFlowData]); // 🔑 Dependencia: se ejecuta al inicio y cuando fetchFlowData cambia

  const handleStartDateChange = (e) => {
    e.preventDefault();
    setStartDate(e.target.value);
  };

  const handleEndDateChange = (e) => {
    e.preventDefault();
    setEndDate(e.target.value);
  };

  // Manejo de valores por defecto mientras carga
  const kpiData = kpis || { total_stock: 0, monthly_movements: 0, low_stock_alerts: 0 };
  const totalStockValue = kpiData.total_stock?.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' }) || '$0';
  const totalUnitsCount = kpiData.total_units?.toLocaleString('es-AR') || '0';

  // Manejo de Carga y Error
  if (loading) {
    return (
      <Container
        maxWidth="xl"
        sx={{ mt: 8, display: "flex", justifyContent: "center" }}
      >
      <CircularProgress />
        <Typography variant="h6" sx={{ ml: 2 }}>
          Cargando datos...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="xl" sx={{ mt: 8 }}>
        <Typography color="error" variant="h6">
          {error}
        </Typography>
      </Container>
    );
  }

  // --------------------------------------------------------
  // Renderizado
  // --------------------------------------------------------
  return (
    < Container  maxWidth="xl" sx={{ mt: 4, mb: 4, justifyContent: "center" }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Dashboard de Inventario 📊
      </Typography>

      <Divider sx={{ mb: 4 }} />

      {/* -------------------------------------------------------- */}
      {/* Fila 1: Stock Total y Alerta de Stock Mínimo */}
      {/* -------------------------------------------------------- */}
      <Grid container spacing={3} justifyContent="center" sx={{ mb: 3 }}>
        {/* 1. Tarjeta KPI: Stock Total */}
        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={3} sx={{ bgcolor: "info.main", color: "white" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <InventoryIcon sx={{ mr: 1, fontSize: 30 }} />
                <Typography variant="h6">Valor Total de Inventrario en Almacén</Typography>
              </Box>
              <Typography variant="h3" component="p">
                {totalStockValue}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
         {/* 2. Tarjeta KPI: Stock Total */}
        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={3} sx={{ bgcolor: "info.main", color: "white" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <InventoryIcon sx={{ mr: 1, fontSize: 30 }} />
                <Typography variant="h6">Stock Total</Typography>
              </Box>
              <Typography variant="h3" component="p">
                {totalUnitsCount} unidades
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        {/* 3. Tarjeta KPI: Alerta de Stock Mínimo */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              elevation={3}
              sx={{
              bgcolor: kpiData.low_stock_alerts > 0 ? "error.main" : "success.light",
              color: kpiData.low_stock_alerts > 0 ? "white" : "black",
              }}
            >
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <WarningIcon sx={{ mr: 1, fontSize: 30 }} />
                  <Typography variant="h6">Alerta Stock Mínimo</Typography>
                </Box>
                <Typography variant="h3" component="p">
                  {kpiData.low_stock_alerts.toLocaleString()} insumos
                </Typography>
              </CardContent>
            </Card>
          </Grid>
      </Grid>
      
      {/* -------------------------------------------------------- */}
      {/* Fila 2: Insumos Críticos */}
      {/* -------------------------------------------------------- */}
      <Grid container spacing={3} justifyContent="center" sx={{ mb: 4 }}>
          {/* 🏆 TARJETA DE ALERTA DETALLADA (Insumos Críticos) */}
          {lowStockItems.length > 0 && (
          <Grid item xs={12} sm={6} md={4}>
            <Paper elevation={3} sx={{ p: 3, border: '1px solid #dc3545', bgcolor: '#ffebeb' }}>
              <Typography variant="h5" color="error.main" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <WarningIcon sx={{ mr: 1 }} /> Insumos Críticos ({lowStockItems.length})
              </Typography>

              {/* Lista Detallada */}
              <List dense>
                {lowStockItems.map((item, index) => (
                  <ListItem key={index} sx={{ borderBottom: '1px solid #fbdada' }}>
                    <ListItemText 
                      primary={item.nombre}
                      secondary={`Stock: ${item.stock} | Mínimo requerido: ${item.minimo}`}
                      primaryTypographyProps={{ fontWeight: 'bold' }}
                    />
                  </ListItem>
                ))}
              </List>
              <Box sx={{ mt: 2, textAlign: 'right' }}>
                <Button size="small" variant="outlined" color="error" component={RouterLink} to="/insumos">
                  Ir a Gestión de Insumos
                </Button>
              </Box>
            </Paper>
          </Grid>
        )}
        </Grid>
        {/* 📈 NUEVA TARJETA: GRÁFICO DE FLUJO DE MOVIMIENTOS */}
        {/* Usamos el tamaño restante de la fila, asegurando que ocupe 8/12 o 12/12 */}
       <Grid item xs={12} md={lowStockItems.length > 0 ? 8 : 12}>
        <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TimelineIcon sx={{ mr: 1, color: "secondary.main" }} /> Flujo de Compras y Entregas
            </Typography>

            {/* Selector de Fechas (CONECTADO A ESTADOS Y FUNCIÓN) */}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }} className="row g-3 mb-3 p-1">

                <div className="col-md-5">
                    <label className="form-label">Fecha Inicio</label>
                    <input
                        type="date"
                        name="inicio"
                        className="form-control"
                        value={startDate}
                        onChange={handleStartDateChange}
                        required
                    />
                </div>
                <div className="col-md-5">
                    <label className="form-label">Fecha Fin</label>
                    <input
                        type="date"
                        name="fin"
                        className="form-control"
                        value={endDate}
                        onChange={handleEndDateChange}
                        required
                    />
                </div>

              <div className="col-md-2 d-flex align-items-end gap-2">
                <Button 
                    variant="contained" 
                    color="secondary" 
                    // 🔑 CONEXIÓN: Solo usamos onClick para disparar la acción
                    onClick={fetchFlowData} 
                    // CRÍTICO: Asegura que el botón no sea de envío
                    type="button" 
                    className="w-100" // Clases de Bootstrap
                    disabled={isLoadingFlow || !startDate || !endDate} 
                    size="small"
                >
                    {isLoadingFlow ? <CircularProgress size={24} color="inherit" /> : 'Filtrar'}
                </Button>
              </div>
              
            </Box>

            <Box sx={{ height: 400 }}>
                {/* Renderizado Condicional de la Gráfica */}
                {isLoadingFlow ? (
                    // Indicador de Carga
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <CircularProgress />
                    </Box>
                ) : flowData.length > 0 ? (
                    // 🔑 GRÁFICO (SOLO CUANDO HAY DATOS)
                    <LineChart
                      // ... (propiedades de width, height, series, margin) ...
                      width={700}
                      height={400} 
                      series={[
                          { data: flowData.map(d => d.Entradas), label: 'Compras', color: '#4CAF50' },
                          { data: flowData.map(d => d.Salidas), label: 'Entregas', color: '#F44336' },
                      ]}
                      margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                    
                      yAxis={[
                          {
                              tickNumber: 15, // Intentar forzar 15 marcas (0, 50, 100... 700)
                              domain: [0, (max) => Math.ceil(max / 50) * 50], // Asegura que el valor máximo sea múltiplo de 50
                          }
                      ]}
                      xAxis={[{
                        scaleType: 'point', 
                        data: flowData.map(d => d.fecha)
                      },
                    ]} 
                  />
                ) : (
                    // Mensaje si no hay datos después de la carga
                    <Typography variant="body1" color="textSecondary" sx={{ pt: 15, textAlign: 'center' }}>
                        No hay movimientos registrados para el rango de fechas seleccionado.
                    </Typography>
                )}
            </Box>
        </Paper>
      </Grid>
    </Container>
  );
}
