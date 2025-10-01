import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentService } from '../../services/appointmentService';
import { patientService } from '../../services/patientService';
import './AppointmentList.css';

const AppointmentList = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtros
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPatient, setFilterPatient] = useState('');
  const [filterDate, setFilterDate] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [appointmentsData, patientsData] = await Promise.all([
        appointmentService.getAppointments(),
        patientService.getPatients()
      ]);
      setAppointments(appointmentsData);
      setPatients(patientsData);
    } catch (err) {
      setError('Error al cargar las citas');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAppointments = appointments.filter(appointment => {
    const matchesStatus = !filterStatus || appointment.status === filterStatus;
    const matchesPatient = !filterPatient || appointment.patient_id.toString() === filterPatient;
    const matchesDate = !filterDate || appointment.appointment_date.startsWith(filterDate);
    return matchesStatus && matchesPatient && matchesDate;
  });

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pendiente': { label: 'Pendiente', class: 'status-pending' },
      'confirmada': { label: 'Confirmada', class: 'status-confirmed' },
      'completada': { label: 'Completada', class: 'status-completed' },
      'cancelada': { label: 'Cancelada', class: 'status-cancelled' }
    };
    const config = statusConfig[status] || { label: status, class: '' };
    return <span className={`status-badge ${config.class}`}>{config.label}</span>;
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      time: date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    };
  };

  const isToday = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const handleCancel = async (appointmentId) => {
    const reason = prompt('Ingrese el motivo de cancelación:');
    if (!reason) return;

    try {
      await appointmentService.cancelAppointment(appointmentId, reason);
      loadData();
    } catch (err) {
      alert('Error al cancelar la cita');
    }
  };

  if (loading) {
    return (
      <div className="appointments-loading">
        <div>Cargando citas...</div>
      </div>
    );
  }

  return (
    <div className="appointments-list">
      <div className="appointments-header">
        <div className="header-title">
          <h1>Gestión de Citas</h1>
          <p>Administra las citas médicas del sistema</p>
        </div>
        <button
          onClick={() => navigate('/appointments/new')}
          className="btn btn-primary"
        >
          + Nueva Cita
        </button>
      </div>

      {/* Filtros */}
      <div className="appointments-filters">
        <div className="filter-group">
          <label>Estado:</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">Todos</option>
            <option value="pendiente">Pendiente</option>
            <option value="confirmada">Confirmada</option>
            <option value="completada">Completada</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Paciente:</label>
          <select value={filterPatient} onChange={(e) => setFilterPatient(e.target.value)}>
            <option value="">Todos</option>
            {patients.map(patient => (
              <option key={patient.id} value={patient.id}>
                {patient.full_name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Fecha:</label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
        </div>

        <button onClick={() => { setFilterStatus(''); setFilterPatient(''); setFilterDate(''); }} className="btn-clear">
          Limpiar
        </button>
      </div>

      {/* Estadísticas */}
      <div className="appointments-stats">
        <div className="stat-card">
          <span className="stat-number">{appointments.length}</span>
          <span className="stat-label">Total Citas</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{appointments.filter(a => isToday(a.appointment_date)).length}</span>
          <span className="stat-label">Hoy</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{appointments.filter(a => a.status === 'pendiente').length}</span>
          <span className="stat-label">Pendientes</span>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Lista de citas */}
      <div className="appointments-grid">
        {filteredAppointments.length === 0 ? (
          <div className="no-appointments">
            No hay citas que coincidan con los filtros seleccionados
          </div>
        ) : (
          filteredAppointments.map(appointment => {
            const datetime = formatDateTime(appointment.appointment_date);
            return (
              <div key={appointment.id} className={`appointment-card ${isToday(appointment.appointment_date) ? 'today-highlight' : ''}`}>
                <div className="appointment-header">
                  <div className="appointment-patient">
                    <h3>{appointment.patient_name}</h3>
                    {isToday(appointment.appointment_date) && (
                      <span className="today-badge">HOY</span>
                    )}
                  </div>
                  {getStatusBadge(appointment.status)}
                </div>

                <div className="appointment-info">
                  <div className="info-row">
                    <span className="info-label">Fecha:</span>
                    <span className="info-value">{datetime.date}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Hora:</span>
                    <span className="info-value">{datetime.time}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Médico:</span>
                    <span className="info-value">{appointment.doctor_name}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Tipo:</span>
                    <span className="info-value">{appointment.appointment_type}</span>
                  </div>
                  <div className="info-row full-width">
                    <span className="info-label">Motivo:</span>
                    <span className="info-value">{appointment.reason}</span>
                  </div>
                </div>

                <div className="appointment-actions">
                  <button
                    onClick={() => navigate(`/appointments/${appointment.id}`)}
                    className="btn btn-secondary"
                  >
                    Ver
                  </button>
                  {appointment.status !== 'completada' && appointment.status !== 'cancelada' && (
                    <>
                      <button
                        onClick={() => navigate(`/appointments/edit/${appointment.id}`)}
                        className="btn btn-secondary"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleCancel(appointment.id)}
                        className="btn btn-danger"
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AppointmentList;