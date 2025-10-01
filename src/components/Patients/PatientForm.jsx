import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { patientService } from '../../services/patientService';
import './PatientForm.css';

const PatientForm = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Si hay ID, es edición
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    rut: '',
    full_name: '',
    birth_date: '',
    gender: '',
    address: '',
    phone: '',
    email: '',
    emergency_contact: '',
    emergency_phone: '',
    blood_type: '',
    allergies: '',
    chronic_diseases: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Cargar datos del paciente si es edición
  useEffect(() => {
    if (isEditing) {
      loadPatientData();
    }
  }, [id]);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      const patient = await patientService.getPatient(id);
      setFormData({
        rut: patient.rut || '',
        full_name: patient.full_name || '',
        birth_date: patient.birth_date || '',
        gender: patient.gender || '',
        address: patient.address || '',
        phone: patient.phone || '',
        email: patient.email || '',
        emergency_contact: patient.emergency_contact || '',
        emergency_phone: patient.emergency_phone || '',
        blood_type: patient.blood_type || '',
        allergies: patient.allergies || '',
        chronic_diseases: patient.chronic_diseases || ''
      });
    } catch (err) {
      setError('Error al cargar los datos del paciente');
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
      if (isEditing) {
        await patientService.updatePatient(id, formData);
        setSuccess('Paciente actualizado exitosamente');
      } else {
        await patientService.createPatient(formData);
        setSuccess('Paciente creado exitosamente');
      }

      // Redirigir después de 2 segundos
      setTimeout(() => {
        navigate('/patients');
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar el paciente');
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    return today.getFullYear() - birth.getFullYear();
  };

  if (loading && isEditing) {
    return (
      <div className="patient-form-loading">
        <div>Cargando datos del paciente...</div>
      </div>
    );
  }

  return (
    <div className="patient-form">
      <div className="form-header">
        <h1>{isEditing ? '✏️ Editar Paciente' : '➕ Crear Nuevo Paciente'}</h1>
        <p>
          {isEditing 
            ? 'Actualiza la información del paciente' 
            : 'Completa los datos para registrar un nuevo paciente'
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
          {/* Información Básica */}
          <div className="form-section">
            <h3>📋 Información Básica</h3>
            
            <div className="form-group">
              <label htmlFor="rut">RUT *</label>
              <input
                type="text"
                id="rut"
                name="rut"
                value={formData.rut}
                onChange={handleInputChange}
                placeholder="12345678-9"
                required
                disabled={isEditing} // RUT no se puede editar
              />
              <small>Formato: 12345678-9</small>
            </div>

            <div className="form-group">
              <label htmlFor="full_name">Nombre Completo *</label>
              <input
                type="text"
                id="full_name"
                name="full_name"
                value={formData.full_name}
                onChange={handleInputChange}
                placeholder="Juan Pérez González"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="birth_date">Fecha de Nacimiento *</label>
                <input
                  type="date"
                  id="birth_date"
                  name="birth_date"
                  value={formData.birth_date}
                  onChange={handleInputChange}
                  required
                />
                {formData.birth_date && (
                  <small>Edad: {calculateAge(formData.birth_date)} años</small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="gender">Género *</label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="male">Masculino</option>
                  <option value="female">Femenino</option>
                  <option value="other">Otro</option>
                </select>
              </div>
            </div>
          </div>

          {/* Información de Contacto */}
          <div className="form-section">
            <h3>📞 Información de Contacto</h3>
            
            <div className="form-group">
              <label htmlFor="address">Dirección</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Av. Principal 123, Ciudad"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">Teléfono</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+56912345678"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="paciente@email.com"
                />
              </div>
            </div>
          </div>

          {/* Información Médica */}
          <div className="form-section">
            <h3>🏥 Información Médica</h3>
            
            <div className="form-group">
              <label htmlFor="blood_type">Tipo de Sangre</label>
              <select
                id="blood_type"
                name="blood_type"
                value={formData.blood_type}
                onChange={handleInputChange}
              >
                <option value="">Seleccionar...</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="allergies">Alergias</label>
              <textarea
                id="allergies"
                name="allergies"
                value={formData.allergies}
                onChange={handleInputChange}
                placeholder="Penicilina, Mariscos, etc."
                rows="2"
              />
              <small>Separar por comas</small>
            </div>

            <div className="form-group">
              <label htmlFor="chronic_diseases">Enfermedades Crónicas</label>
              <textarea
                id="chronic_diseases"
                name="chronic_diseases"
                value={formData.chronic_diseases}
                onChange={handleInputChange}
                placeholder="Diabetes, Hipertensión, etc."
                rows="2"
              />
              <small>Separar por comas</small>
            </div>
          </div>

          {/* Contacto de Emergencia */}
          <div className="form-section">
            <h3>🚨 Contacto de Emergencia</h3>
            
            <div className="form-group">
              <label htmlFor="emergency_contact">Nombre de Contacto</label>
              <input
                type="text"
                id="emergency_contact"
                name="emergency_contact"
                value={formData.emergency_contact}
                onChange={handleInputChange}
                placeholder="María González"
              />
            </div>

            <div className="form-group">
              <label htmlFor="emergency_phone">Teléfono de Emergencia</label>
              <input
                type="tel"
                id="emergency_phone"
                name="emergency_phone"
                value={formData.emergency_phone}
                onChange={handleInputChange}
                placeholder="+56987654321"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/patients')}
            className="btn btn-secondary"
          >
            ↩️ Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? '⏳ Guardando...' : isEditing ? '💾 Actualizar' : '✅ Crear Paciente'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientForm;