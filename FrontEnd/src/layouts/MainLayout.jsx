import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { Sun, Moon } from "lucide-react";

export default function MainLayout({ children }) {
  const [modoClaro, setModoClaro] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("light", modoClaro);
  }, [modoClaro]);

  return (
    <div className="app-root">
      <div className="panel-card main-layout">
        {/* Header */}
        <div className="app-header">
          <h1 className="panel-title">Panel de administración - Informes</h1>

          <button
            onClick={() => setModoClaro((prev) => !prev)}
            className="btn btn-secondary theme-toggle-btn"
          >
            {modoClaro ? (
              <>
                <Moon size={16} /> Modo oscuro
              </>
            ) : (
              <>
                <Sun size={16} /> Modo claro
              </>
            )}
          </button>
        </div>

        {/* Nav */}
        <nav className="app-nav">
          <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Administración
          </NavLink>
          <NavLink to="/clientes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Clientes
          </NavLink>
          <NavLink to="/informes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Informes
          </NavLink>
        </nav>

        {/* Dynamic Content */}
        {children}
      </div>
    </div>
  );
}
