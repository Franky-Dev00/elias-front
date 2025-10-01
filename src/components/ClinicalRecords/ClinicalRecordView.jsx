import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { clinicalRecordService } from '../../services/clinicalRecordService';
import { patientService } from '../../services/patientService';
import './ClinicalRecordView.css';

const ClinicalRecordView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRecordData();
  }, [id]);

  const loadRecordData = async () => {
    try {
      setLoading(true);
      const recordData = await clinicalRecordService.getClinicalRecord(id);
      const patientData = await patientService.getPatient(recordData.patient_id);
      
      setRecord(recordData);
      setPatient(patientData);
    } catch (err) {
      setError('Error al cargar la ficha clínica');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateBMI = (weight, height) => {
    if (!weight || !height) return null;
    const bmi = weight / ((height / 100) ** 2);
    return bmi.toFixed(1);
  };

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

  if (loading) {
    return (
      <div className="record-view-loading">
        <div>Cargando ficha clínica...</div>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="record-view-error">
        <div>{error}</div>
        <button onClick={loadRecordData}>Reintentar</button>
      </div>
    );
  }

  return (
    <div className="clinical-record-view">
      {/* Header */}
      <div className="record-view-header">
        <div className="header-info">
          <Link 
            to={`/clinical-records/patient/${record.patient_id}`} 
            className="back-link"
          >
            ← Volver al Historial
          </Link>
          <h1>📋 Ficha Clínica</h1>
          <div className="record-date">
            {new Date(record.visit_date).toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
        </div>
        
        <div className="header-actions">
          <button
            onClick={() => navigate(`/clinical-records/edit/${record.id}`)}
            className="btn btn-primary"
          >
            ✏️ Editar Ficha
          </button>
        </div>
      </div>

      {/* Información del paciente */}
      {patient && (
        <div className="patient-summary">
          <div className="patient-basic-info">
            <h2>{patient.full_name}</h2>
            <div className="patient-details">
              <span>RUT: {patient.rut}</span>
              <span>|</span>
              <span>Edad: {calculateAge(patient.birth_date)} años</span>
              <span>|</span>
              <span>Género: {patient.gender === 'male' ? 'Masculino' : 'Femenino'}</span>
              {patient.blood_type && (
                <>
                  <span>|</span>
                  <span>Tipo Sangre: {patient.blood_type}</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Contenido de la ficha */}
      <div className="record-content">
        {/* Información de la consulta */}
        <div className="content-section">
          <div className="section-header">
            <h3>📅 Información de la Consulta</h3>
            <span className="section-date">
              {new Date(record.visit_date).toLocaleDateString('es-ES')}
            </span>
          </div>
          
          <div className="info-grid">
            <div className="info-item full-width">
              <label>Motivo de la Consulta</label>
              <div className="info-value">{record.reason_visit || 'No registrado'}</div>
            </div>
            
            {record.symptoms && (
              <div className="info-item full-width">
                <label>Síntomas</label>
                <div className="info-value">{record.symptoms}</div>
              </div>
            )}
          </div>
        </div>

        {/* Signos vitales */}
        <div className="content-section">
          <div className="section-header">
            <h3>📊 Signos Vitales</h3>
          </div>
          
          <div className="vitals-grid">
            {record.blood_pressure && (
              <div className="vital-card">
                <div className="vital-icon">🩸</div>
                <div className="vital-info">
                  <label>Presión Arterial</label>
                  <div className="vital-value">{record.blood_pressure}</div>
                </div>
              </div>
            )}
            
            {record.heart_rate && (
              <div className="vital-card">
                <div className="vital-icon">💓</div>
                <div className="vital-info">
                  <label>Frecuencia Cardíaca</label>
                  <div className="vital-value">{record.heart_rate} lpm</div>
                </div>
              </div>
            )}
            
            {record.temperature && (
              <div className="vital-card">
                <div className="vital-icon">🌡️</div>
                <div className="vital-info">
                  <label>Temperatura</label>
                  <div className="vital-value">{record.temperature}°C</div>
                </div>
              </div>
            )}
            
            {record.weight && (
              <div className="vital-card">
                <div className="vital-icon">⚖️</div>
                <div className="vital-info">
                  <label>Peso</label>
                  <div className="vital-value">{record.weight} kg</div>
                </div>
              </div>
            )}
            
            {record.height && (
              <div className="vital-card">
                <div className="vital-icon">📏</div>
                <div className="vital-info">
                  <label>Altura</label>
                  <div className="vital-value">{record.height} cm</div>
                </div>
              </div>
            )}
            
            {record.weight && record.height && (
              <div className="vital-card">
                <div className="vital-icon">📊</div>
                <div className="vital-info">
                  <label>IMC</label>
                  <div className="vital-value">{calculateBMI(record.weight, record.height)} kg/m²</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Diagnóstico y tratamiento */}
        <div className="content-section">
          <div className="section-header">
            <h3>🩺 Diagnóstico y Tratamiento</h3>
          </div>
          
          <div className="diagnosis-treatment">
            <div className="info-item full-width">
              <label>Diagnóstico</label>
              <div className="info-value diagnosis-text">
                {record.diagnosis || 'No registrado'}
              </div>
            </div>
            
            {record.treatment && (
              <div className="info-item full-width">
                <label>Tratamiento</label>
                <div className="info-value treatment-text">
                  {record.treatment}
                </div>
              </div>
            )}
            
            {record.observations && (
              <div className="info-item full-width">
                <label>Observaciones</label>
                <div className="info-value">
                  {record.observations}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Próxima cita */}
        {record.next_appointment && (
          <div className="content-section">
            <div className="section-header">
              <h3>📅 Próxima Cita</h3>
            </div>
            
            <div className="next-appointment-card">
              <div className="appointment-date">
                {new Date(record.next_appointment).toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
          </div>
        )}

        {/* Información de registro */}
        <div className="record-metadata">
          <div className="metadata-item">
            <label>Médico</label>
            <span>{record.doctor_name || 'No especificado'}</span>
          </div>
          <div className="metadata-item">
            <label>Creado</label>
            <span>{new Date(record.created_at).toLocaleDateString('es-ES')}</span>
          </div>
          {record.updated_at !== record.created_at && (
            <div className="metadata-item">
              <label>Última actualización</label>
              <span>{new Date(record.updated_at).toLocaleDateString('es-ES')}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClinicalRecordView;