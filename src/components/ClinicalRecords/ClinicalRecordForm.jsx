import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { clinicalRecordService } from '../../services/clinicalRecordService';
import { patientService } from '../../services/patientService';
import './ClinicalRecordForm.css';

const ClinicalRecordForm = () => {
  const navigate = useNavigate();
  const { id, patientId } = useParams();          // id para editar, patientId para crear
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    patient_id: patientId || '',
    visit_date: new Date().toISOString().split('T')[0],
    reason_visit: '',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    blood_pressure: '',
    heart_rate: '',
    temperature: '',
    weight: '',
    height: '',
    observations: '',
    next_appointment: ''
  });

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (patientId) {
      loadPatientData();
    }
    if (isEditing) {
      loadClinicalRecord();
    }
  }, [patientId, id]);

  const loadPatientData = async () => {
    try {
      const patientData = await patientService.getPatient(patientId);
      setPatient(patientData);
    } catch (err) {
      setError('Error al cargar los datos del paciente');
    }
  };

  const loadClinicalRecord = async () => {
    try {
      setLoading(true);
      const record = await clinicalRecordService.getClinicalRecord(id);
      setFormData({
        patient_id: record.patient_id || '',
        visit_date: record.visit_date || '',
        reason_visit: record.reason_visit || '',
        symptoms: record.symptoms || '',
        diagnosis: record.diagnosis || '',
        treatment: record.treatment || '',
        blood_pressure: record.blood_pressure || '',
        heart_rate: record.heart_rate || '',
        temperature: record.temperature || '',
        weight: record.weight || '',
        height: record.height || '',
        observations: record.observations || '',
        next_appointment: record.next_appointment || ''
      });
      
      // Cargar datos del paciente también
      const patientData = await patientService.getPatient(record.patient_id);
      setPatient(patientData);
    } catch (err) {
      setError('Error al cargar la ficha clínica');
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
        await clinicalRecordService.updateClinicalRecord(id, formData);
        setSuccess('Ficha clínica actualizada exitosamente');
      } else {
        await clinicalRecordService.createClinicalRecord(formData);
        setSuccess('Ficha clínica creada exitosamente');
      }

      // Redirigir después de 2 segundos
      setTimeout(() => {
        navigate(`/clinical-records/patient/${formData.patient_id}`);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar la ficha clínica');
    } finally {
      setLoading(false);
    }
  };

  const calculateBMI = () => {
    const weight = parseFloat(formData.weight);
    const height = parseFloat(formData.height);
    
    if (weight && height) {
      const bmi = weight / ((height / 100) ** 2);
      return bmi.toFixed(1);
    }
    return null;
  };

  if (loading && isEditing) {
    return (
      <div className="clinical-form-loading">
        <div>Cargando ficha clínica...</div>
      </div>
    );
  }

  return (
    <div className="clinical-record-form">
      <div className="form-header">
        <h1>{isEditing ? '✏️ Editar Ficha Clínica' : '📋 Nueva Ficha Clínica'}</h1>
        {patient && (
          <div className="patient-info-header">
            <h2>{patient.full_name} (RUT: {patient.rut})</h2>
            <p>Edad: {calculateAge(patient.birth_date)} años | Género: {patient.gender === 'male' ? 'Masculino' : 'Femenino'}</p>
          </div>
        )}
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
          {/* Información de la consulta */}
          <div className="form-section">
            <h3>📅 Información de la Consulta</h3>
            
            <div className="form-group">
              <label htmlFor="visit_date">Fecha de Consulta *</label>
              <input
                type="date"
                id="visit_date"
                name="visit_date"
                value={formData.visit_date}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reason_visit">Motivo de la Consulta *</label>
              <textarea
                id="reason_visit"
                name="reason_visit"
                value={formData.reason_visit}
                onChange={handleInputChange}
                placeholder="Describe el motivo principal de la consulta..."
                rows="3"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="symptoms">Síntomas</label>
              <textarea
                id="symptoms"
                name="symptoms"
                value={formData.symptoms}
                onChange={handleInputChange}
                placeholder="Detalla los síntomas presentados..."
                rows="3"
              />
            </div>
          </div>

          {/* Signos vitales */}
          <div className="form-section">
            <h3>📊 Signos Vitales</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="blood_pressure">Presión Arterial</label>
                <input
                  type="text"
                  id="blood_pressure"
                  name="blood_pressure"
                  value={formData.blood_pressure}
                  onChange={handleInputChange}
                  placeholder="120/80"
                />
                <small>Formato: sistólica/diastólica</small>
              </div>

              <div className="form-group">
                <label htmlFor="heart_rate">Frecuencia Cardíaca</label>
                <input
                  type="number"
                  id="heart_rate"
                  name="heart_rate"
                  value={formData.heart_rate}
                  onChange={handleInputChange}
                  placeholder="75"
                  min="0"
                  max="300"
                />
                <small>Latidos por minuto</small>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="temperature">Temperatura</label>
                <input
                  type="number"
                  id="temperature"
                  name="temperature"
                  value={formData.temperature}
                  onChange={handleInputChange}
                  placeholder="36.5"
                  step="0.1"
                  min="30"
                  max="45"
                />
                <small>Grados Celsius</small>
              </div>

              <div className="form-group">
                <label htmlFor="weight">Peso</label>
                <input
                  type="number"
                  id="weight"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="70"
                  step="0.1"
                  min="0"
                />
                <small>Kilogramos</small>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="height">Altura</label>
                <input
                  type="number"
                  id="height"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder="170"
                  min="0"
                  max="250"
                />
                <small>Centímetros</small>
              </div>

              <div className="form-group">
                <label>IMC Calculado</label>
                <div className="calculated-field">
                  {calculateBMI() ? `${calculateBMI()} kg/m²` : 'Ingrese peso y altura'}
                </div>
              </div>
            </div>
          </div>

          {/* Diagnóstico y tratamiento */}
          <div className="form-section">
            <h3>🩺 Diagnóstico y Tratamiento</h3>
            
            <div className="form-group">
              <label htmlFor="diagnosis">Diagnóstico *</label>
              <textarea
                id="diagnosis"
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleInputChange}
                placeholder="Describe el diagnóstico médico..."
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="treatment">Tratamiento</label>
              <textarea
                id="treatment"
                name="treatment"
                value={formData.treatment}
                onChange={handleInputChange}
                placeholder="Detalla el tratamiento prescrito, medicamentos, dosis, etc..."
                rows="4"
              />
            </div>

            <div className="form-group">
              <label htmlFor="observations">Observaciones</label>
              <textarea
                id="observations"
                name="observations"
                value={formData.observations}
                onChange={handleInputChange}
                placeholder="Observaciones adicionales..."
                rows="3"
              />
            </div>

            <div className="form-group">
              <label htmlFor="next_appointment">Próxima Cita</label>
              <input
                type="date"
                id="next_appointment"
                name="next_appointment"
                value={formData.next_appointment}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate(patientId ? `/clinical-records/patient/${patientId}` : '/patients')}
            className="btn btn-secondary"
          >
            ↩️ Cancelar
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? '⏳ Guardando...' : isEditing ? '💾 Actualizar' : '✅ Crear Ficha'}
          </button>
        </div>
      </form>
    </div>
  );
};

// Función auxiliar para calcular edad
const calculateAge = (birthDate) => {
  if (!birthDate) return 'N/A';
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

export default ClinicalRecordForm;