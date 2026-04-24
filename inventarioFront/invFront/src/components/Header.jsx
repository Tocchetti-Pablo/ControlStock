import { Link, NavLink } from "react-router-dom";

export default function Header() {
  return (
    <nav
      className="navbar navbar-expand-md bg-danger navbar-dark"
      data-bs-theme="dark"
    >
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" to="/inicio">
          Inventario
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto mb-2 mb-md-0">
            <li className="nav-item">
              <NavLink className="nav-link" to="/inicio">
                Inicio
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/categorias">
                Categorías
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/insumos">
                Insumos
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/proveedores">
                Proveedores
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/movimientos">
                Movimientos
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/dashboard">
                Dashboard
              </NavLink>
            </li>
          </ul>
          <img 
            src="../src/img/Logo.jpg" 
            alt="Logo de Inventario" 
            className="d-none d-md-block rounded-circle ms-auto me-3"
            style={{ width: '30px', height: '30px' }}
          />
        </div>
      </div>
    </nav>
  );
}
