import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import { appointmentService } from '../../services/appointmentService';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, appointmentsData] = await Promise.all([
        dashboardService.getStats(),
        appointmentService.getTodayAppointments()
      ]);
      setStats(statsData);
      setTodayAppointments(appointmentsData);
    } catch (err) {
      setError('Error al cargar las estadísticas');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusClass = (status) => {
    const classes = {
      'pendiente': 'status-pending',
      'confirmada': 'status-confirmed',
      'completada': 'status-completed',
      'cancelada': 'status-cancelled'
    };
    return classes[status] || '';
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div>Cargando dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <div>{error}</div>
        <button onClick={loadDashboardData}>Reintentar</button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Dashboard - Clínica Médica</h1>
          <div className="user-info">
            <span>Bienvenido, <strong>{user?.full_name}</strong> ({user?.role})</span>
            <button onClick={handleLogout} className="logout-btn">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Estadísticas Principales */}
      <main className="dashboard-main">
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>Pacientes Totales</h3>
              <span className="stat-number">{stats?.general_stats?.total_patients || 0}</span>
              <span className="stat-trend">
                +{stats?.today_stats?.new_patients || 0} hoy
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-info">
              <h3>Fichas Clínicas</h3>
              <span className="stat-number">{stats?.general_stats?.total_clinical_records || 0}</span>
              <span className="stat-trend">
                +{stats?.today_stats?.new_records || 0} hoy
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">👨‍⚕️</div>
            <div className="stat-info">
              <h3>Usuarios</h3>
              <span className="stat-number">{stats?.general_stats?.total_users || 0}</span>
              <span className="stat-trend">
                {stats?.users_by_role ? Object.keys(stats.users_by_role).length : 0} roles
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <h3>Citas Hoy</h3>
              <span className="stat-number">{todayAppointments.length}</span>
              <span className="stat-trend">
                {todayAppointments.filter(a => a.status === 'pendiente').length} pendientes
              </span>
            </div>
          </div>
        </section>

        {/* Citas del Día - NUEVA SECCIÓN */}
        {(user?.role === 'administrador' || user?.role === 'administrativo') && todayAppointments.length > 0 && (
          <section className="today-appointments">
            <div className="section-header">
              <h2>Citas de Hoy</h2>
              <button 
                onClick={() => navigate('/appointments')}
                className="view-all-btn"
              >
                Ver todas
              </button>
            </div>
            <div className="appointments-today-list">
              {todayAppointments.slice(0, 5).map(appointment => (
                <div 
                  key={appointment.id} 
                  className="appointment-today-item"
                  onClick={() => navigate(`/appointments/${appointment.id}`)}
                >
                  <div className="appointment-time">
                    {formatTime(appointment.appointment_date)}
                  </div>
                  <div className="appointment-details">
                    <div className="appointment-patient">{appointment.patient_name}</div>
                    <div className="appointment-type">{appointment.appointment_type}</div>
                  </div>
                  <div className="appointment-doctor">{appointment.doctor_name}</div>
                  <div className={`appointment-status ${getStatusClass(appointment.status)}`}>
                    {appointment.status}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Sección de Actividad Reciente */}
        <section className="recent-activity">
          <h2>Actividad Reciente</h2>
          <div className="activity-grid">
            <div className="activity-card">
              <h3>Últimos Pacientes</h3>
              <div className="activity-list">
                {stats?.recent_activity?.recent_patients?.map(patient => (
                  <div key={patient.id} className="activity-item">
                    <span className="patient-name">{patient.full_name}</span>
                    <span className="activity-date">{new Date(patient.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="activity-card">
              <h3>Últimas Fichas Clínicas</h3>
              <div className="activity-list">
                {stats?.recent_activity?.recent_records?.map(record => (
                  <div key={record.id} className="activity-item">
                    <span className="record-info">
                      {record.patient_name} - {record.doctor_name}
                    </span>
                    <span className="activity-date">
                      {new Date(record.visit_date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Distribuciones */}
        <section className="distributions">
          <h2>Distribuciones</h2>
          <div className="distribution-grid">
            <div className="distribution-card">
              <h3>Pacientes por Género</h3>
              <div className="distribution-list">
                {stats?.gender_distribution && Object.entries(stats.gender_distribution).map(([gender, count]) => (
                  <div key={gender} className="distribution-item">
                    <span className="gender">{gender}</span>
                    <span className="count">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="distribution-card">
              <h3>Usuarios por Rol</h3>
              <div className="distribution-list">
                {stats?.users_by_role && Object.entries(stats.users_by_role).map(([role, count]) => (
                  <div key={role} className="distribution-item">
                    <span className="role">{role}</span>
                    <span className="count">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;