import React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import './Layout.css';

const Layout = ({ children }) => {
  const location = useLocation();

  // Determinar el nombre de la actividad actual basado en la ruta
  const getActivityName = () => {
    const path = location.pathname;
    
    if (path === '/dashboard') return 'Dashboard Principal';
    if (path === '/patients') return 'Gestión de Pacientes';
    if (path === '/patients/new') return 'Crear Nuevo Paciente';
    if (path.startsWith('/patients/edit/')) return 'Editar Paciente';
    if (path.startsWith('/patients/')) return 'Detalles del Paciente';
    
    // Rutas de fichas clínicas
    if (path === '/clinical-records') return 'Fichas Clínicas';
    if (path.startsWith('/clinical-records/patient/')) return 'Historial Médico';
    if (path.startsWith('/clinical-records/new/')) return 'Nueva Ficha Clínica';
    if (path.startsWith('/clinical-records/edit/')) return 'Editar Ficha Clínica';
    if (
      path.startsWith('/clinical-records/') && 
      !path.includes('/patient/') && 
      !path.includes('/new/') && 
      !path.includes('/edit/')
    ) {
      return 'Ver Ficha Clínica';
    }

    // Rutas de administración
    if (path === '/admin/users') return 'Gestión de Usuarios';
    if (path === '/admin/users/new') return 'Crear Usuario';
    if (path.startsWith('/admin/users/edit/')) return 'Editar Usuario';
    
    return 'Sistema Clínico';
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="layout-content">
        <Header />
        <main className="main-content">
          {children}
        </main>
        <Footer activityName={getActivityName()} />
      </div>
    </div>
  );
};

export default Layout;
