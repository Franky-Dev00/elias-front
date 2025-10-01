import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user } = useAuth();

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-info">
          <h1>Sistema de Gestión Clínica</h1>
          <div className="user-welcome">
            <span>Bienvenido, <strong>{user?.full_name}</strong></span>
            <span className="user-role">{user?.role}</span>
          </div>
        </div>
        <div className="header-actions">
          <div className="current-time">
            {new Date().toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;