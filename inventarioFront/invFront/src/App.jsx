import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// COMPONENTES
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";

// PÁGINAS
import Home from "./pages/home.jsx"; // ESTE ES EL COMPONENTE DE LA ANTIGUA PÁGINA DE INICIO
import DashboardPage from "./pages/DashboardPage.jsx"; // ⬅️ IMPORTAR TU NUEVO DASHBOARD
import Categorias from "./pages/Categorias.jsx";
import Insumos from "./pages/Insumos.jsx";
import Proveedores from "./pages/Proveedores.jsx";
import Movimientos from "./pages/Movimientos.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <div 
        style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          minHeight: '100vh' // Ocupa el 100% del alto visible
        }}
      >

      <Header />  
      <main className="container" style={{flexGrow: 1,}}>
        <Routes>
          {/* ✅ RUTA PRINCIPAL: VUELVE AL COMPONENTE HOME ANTIGUO */}
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/insumos" element={<Insumos />} />
          <Route path="/proveedores" element={<Proveedores />} />
          <Route path="/movimientos" element={<Movimientos />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
      </div>
    </BrowserRouter>
  );
}
