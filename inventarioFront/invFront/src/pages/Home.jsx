// FRONT — src/pages/Home.jsx
import React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
} from "@mui/material";
import StorageIcon from "@mui/icons-material/Storage"; // Icono representativo del inventario

export default function HomePage() {
  return (
    // Usamos Container para el centrado general de la página
    <Container maxWidth="md" sx={{ mt: 8, mb: 4 }}>
      {" "}
      {/* Aumentamos el margen superior (mt) */}
      {/* 🔑 CORRECCIÓN: Usamos justifyContent="center" para centrar la fila */}
      <Grid container spacing={4} justifyContent="center" alignItems="center">
        {/* === SECCIÓN SUPERIOR Y TEXTO PRINCIPAL === */}
        <Grid item xs={12} sm={8} md={8} sx={{ textAlign: "center" }}>
          {/* Título y descripción centrados */}
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{ color: '#DC3545', fontWeight: 700 }}
          >
            Sistema de Inventario
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Panel de gestión para Sueños Perfectos - Colchones de Lujo.
          </Typography>
          <img 
            src="../src/img/Logo.jpg" 
            alt="Logo de Inventario" 
            style={{ 
              width: '220px', 
              height: '220px', 
              borderRadius: '50%',
              marginLeft: '10px',
              verticalAlign: 'middle', // Alinea con el texto
            }}
          />
        </Grid>

        {/* === TARJETA DE ACCESOS RÁPIDOS === */}
        {/* 🔑 Ajustamos el tamaño para que sea un poco más ancho en pantallas pequeñas */}
        <Grid item xs={12} sm={8} md={8}>
          <Card elevation={4} sx={{ border: "1px solid #e0e0e0" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <StorageIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6" component="div">
                  Accesos Rápidos
                </Typography>
              </Box>

              {/* Los botones son un Grid interno */}
              <Grid container spacing={2}>
                <Grid item xs={6} sm={6}>
                  <Button
                    variant="contained"
                    color="error"
                    fullWidth
                    component={RouterLink}
                    to="/categorias"
                  >
                    Categorías
                  </Button>
                </Grid>
                <Grid item xs={6} sm={6}>
                  <Button
                    variant="contained"
                    color="error"
                    fullWidth
                    component={RouterLink}
                    to="/insumos"
                  >
                    Insumos
                  </Button>
                </Grid>
                <Grid item xs={6} sm={6}>
                  <Button
                    variant="contained"
                    color="error"
                    fullWidth
                    component={RouterLink}
                    to="/proveedores"
                  >
                    Proveedores
                  </Button>
                </Grid>
                <Grid item xs={6} sm={6}>
                  <Button
                    variant="contained"
                    color="error"
                    fullWidth
                    component={RouterLink}
                    to="/movimientos"
                  >
                    Movimientos
                  </Button>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    color="error"
                    fullWidth
                    component={RouterLink}
                    to="/dashboard"
                  >
                    Ver Dashboard
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      {/* Footer de la página (se mantiene centrado) */}
      <Box sx={{ mt: 5, textAlign: "center" }}>
        <Typography variant="caption" color="text.secondary">
          Desarrollado para Inventario
        </Typography>
      </Box>
    </Container>
  );
}
