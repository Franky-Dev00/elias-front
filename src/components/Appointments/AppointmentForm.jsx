import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { appointmentService } from '../../services/appointmentService';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../context/AuthContext';
import './AppointmentForm.css';

const AppointmentForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    duration_minutes: 30,
    appointment_type: '',
    reason: '',
    observations: '',
    status: 'pendiente'
  });

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadInitialData();
  }, [id]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const patientsData = await patientService.getPatients();
      setPatients(patientsData);

      // Cargar usuarios que son médicos (simulación - en producción vendría del backend)
      const allUsers = []; // Aquí deberías obtener usuarios del backend
      const medicos = allUsers.filter(u => u.role === 'medico' || u.role === 'administrador');
      setDoctors(medicos);

      if (isEditing) {
        const appointment = await appointmentService.getAppointment(id);
        const datetime = new Date(appointment.appointment_date);
        setFormData({
          patient_id: appointment.patient_id,
          doctor_id: appointment.doctor_id_snapshot || '',
          appointment_date: datetime.toISOString().split('T')[0],
          appointment_time: datetime.toTimeString().slice(0, 5),
          duration_minutes: appointment.duration_minutes,
          appointment_type: appointment.appointment_type,
          reason: appointment.reason,
          observations: appointment.observations || '',
          status: appointment.status
        });
      }
    } catch (err) {
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Combinar fecha y hora
      const appointmentDateTime = `${formData.appointment_date}T${formData.appointment_time}`;

      const appointmentData = {
        patient_id: parseInt(formData.patient_id),
        doctor_id: parseInt(formData.doctor_id || user.id),
        appointment_date: appointmentDateTime,
        duration_minutes: parseInt(formData.duration_minutes),
        appointment_type: formData.appointment_type,
        reason: formData.reason,
        observations: formData.observations,
        status: formData.status
      };

      if (isEditing) {
        await appointmentService.updateAppointment(id, appointmentData);
        setSuccess('Cita actualizada exitosamente');
      } else {
        await appointmentService.createAppointment(appointmentData);
        setSuccess('Cita creada exitosamente');
      }

      setTimeout(() => {
        navigate('/appointments');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar la cita');
    } finally {
      setLoading(false);
    }
  };

  // Obtener fecha mínima (hoy)
  const getMinDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  if (loading && isEditing) {
    return (
      <div className="appointment-form-loading">
        <div>Cargando datos de la cita...</div>
      </div>
    );
  }

  return (
    <div className="appointment-form">
      <div className="form-header">
        <h1>{isEditing ? '✏️ Editar Cita' : '📅 Nueva Cita'}</h1>
        <p>
          {isEditing
            ? 'Actualiza la información de la cita'
            : 'Completa los datos para programar una nueva cita'
          }
        </p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success} Redirigiendo...
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-container">
        <div className="form-grid">
          {/* Selección de Paciente */}
          <div className="form-section">
            <h3>👤 Paciente</h3>
            
            <div className="form-group">
              <label htmlFor="patient_id">Paciente *</label>
              <select
                id="patient_id"
                name="patient_id"
                value={formData.patient_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Seleccionar paciente...</option>
                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.full_name} ({patient.rut})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Información de la Cita */}
          <div className="form-section">
            <h3>📅 Información de la Cita</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="appointment_date">Fecha *</label>
                <input
                  type="date"
                  id="appointment_date"
                  name="appointment_date"
                  value={formData.appointment_date}
                  onChange={handleInputChange}
                  min={getMinDate()}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="appointment_time">Hora *</label>
                <input
                  type="time"
                  id="appointment_time"
                  name="appointment_time"
                  value={formData.appointment_time}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="duration_minutes">Duración (minutos) *</label>
                <select
                  id="duration_minutes"
                  name="duration_minutes"
                  value={formData.duration_minutes}
                  onChange={handleInputChange}
                  required
                >
                  <option value="15">15 minutos</option>
                  <option value="30">30 minutos</option>
                  <option value="45">45 minutos</option>
                  <option value="60">1 hora</option>
                  <option value="90">1.5 horas</option>
                  <option value="120">2 horas</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="appointment_type">Tipo de Cita *</label>
                <select
                  id="appointment_type"
                  name="appointment_type"
                  value={formData.appointment_type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="Consulta General">Consulta General</option>
                  <option value="Control">Control</option>
                  <option value="Emergencia">Emergencia</option>
                  <option value="Chequeo">Chequeo</option>
                  <option value="Seguimiento">Seguimiento</option>
                  <option value="Especialidad">Especialidad</option>
                </select>
              </div>
            </div>

            {isEditing && (
              <div className="form-group">
                <label htmlFor="status">Estado</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="confirmada">Confirmada</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>
            )}
          </div>

          {/* Motivo y Observaciones */}
          <div className="form-section">
            <h3>📝 Detalles</h3>
            
            <div className="form-group">
              <label htmlFor="reason">Motivo de la Cita *</label>
              <textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                placeholder="Describe el motivo de la consulta..."
                rows="3"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="observations">Observaciones</label>
              <textarea
                id="observations"
                name="observations"
                value={formData.observations}
                onChange={handleInputChange}
                placeholder="Información adicional sobre la cita..."
                rows="3"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/appointments')}
            className="btn btn-secondary"
          >
            ↩️ Cancelar
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? '⏳ Guardando...' : isEditing ? '💾 Actualizar' : '✅ Crear Cita'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AppointmentForm;