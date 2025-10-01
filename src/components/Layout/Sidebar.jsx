import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { logout, user } = useAuth();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Clínica Semillero</h2>
      </div>
      
      <nav className="sidebar-nav">
        <ul>
          <li>
            <Link
              to="/dashboard"
              className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
            >
              📊 Dashboard
            </Link>
          </li>
          
          <li>
            <Link
              to="/patients"
              className={`nav-link ${location.pathname.startsWith('/patients') ? 'active' : ''}`}
            >
              👥 Pacientes
            </Link>
          </li>
          
          <li>
            <Link
              to="/clinical-records"
              className={`nav-link ${location.pathname.startsWith('/clinical-records') ? 'active' : ''}`}
            >
              📋 Fichas Clínicas
            </Link>
          </li>
          
          {/* Citas - Solo Administrador y Administrativo */}
          {(user?.role === 'administrativo' || user?.role === 'administrador') && (
            <li>
              <Link
                to="/appointments"
                className={`nav-link ${location.pathname.startsWith('/appointments') ? 'active' : ''}`}
              >
                📅 Citas
              </Link>
            </li>
          )}
          
          {user?.role === 'administrador' && (
            <li>
              <Link
                to="/admin/users"
                className={`nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
              >
                ⚙️ Administración
              </Link>
            </li>
          )}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button onClick={logout} className="logout-button">
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
