import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { clinicalRecordService } from '../../services/clinicalRecordService';
import { patientService } from '../../services/patientService';
import './ClinicalRecordList.css';

const ClinicalRecordList = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  
  const [records, setRecords] = useState([]);
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [patientId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [recordsData, patientData] = await Promise.all([
        clinicalRecordService.getPatientRecords(patientId),
        patientService.getPatient(patientId)
      ]);
      setRecords(recordsData);
      setPatient(patientData);
    } catch (err) {
      setError('Error al cargar los datos');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta ficha clínica?')) {
      return;
    }

    try {
      await clinicalRecordService.deleteClinicalRecord(recordId);
      setRecords(records.filter(record => record.id !== recordId));
    } catch (err) {
      setError('Error al eliminar la ficha clínica');
    }
  };

  const getDiagnosisSummary = (diagnosis) => {
    if (!diagnosis) return 'Sin diagnóstico registrado';
    return diagnosis.length > 100 ? diagnosis.substring(0, 100) + '...' : diagnosis;
  };

  if (loading) {
    return (
      <div className="clinical-records-loading">
        <div>Cargando historial médico...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="clinical-records-error">
        <div>{error}</div>
        <button onClick={loadData}>Reintentar</button>
      </div>
    );
  }

  return (
    <div className="clinical-records">
      {/* Header */}
      <div className="clinical-records-header">
        <div className="header-info">
          <Link to="/patients" className="back-link">← Volver a Pacientes</Link>
          <h1>📋 Historial Médico</h1>
          <h2>{patient?.full_name} (RUT: {patient?.rut})</h2>
          <div className="patient-info">
            <span>Edad: {calculateAge(patient?.birth_date)} años</span>
            <span>|</span>
            <span>Género: {patient?.gender === 'male' ? 'Masculino' : 'Femenino'}</span>
            {patient?.blood_type && (
              <>
                <span>|</span>
                <span>Tipo Sangre: {patient?.blood_type}</span>
              </>
            )}
          </div>
        </div>
        <button 
          onClick={() => navigate(`/clinical-records/new/${patientId}`)}
          className="create-record-btn"
        >
          ➕ Nueva Ficha Clínica
        </button>
      </div>

      {/* Estadísticas */}
      <div className="records-stats">
        <div className="stat-card">
          <span className="stat-number">{records.length}</span>
          <span className="stat-label">Total de Consultas</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">
            {records.filter(r => r.next_appointment).length}
          </span>
          <span className="stat-label">Próximas Citas</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">
            {new Set(records.map(r => r.doctor_id)).size}
          </span>
          <span className="stat-label">Médicos Involucrados</span>
        </div>
      </div>

      {/* Lista de fichas clínicas */}
      <div className="records-list">
        {records.length === 0 ? (
          <div className="no-records">
            <div className="no-records-icon">📝</div>
            <h3>No hay fichas clínicas registradas</h3>
            <p>Este paciente aún no tiene historial médico.</p>
            <button 
              onClick={() => navigate(`/clinical-records/new/${patientId}`)}
              className="btn btn-primary"
            >
              Crear Primera Ficha Clínica
            </button>
          </div>
        ) : (
          records.map(record => (
            <div key={record.id} className="record-card">
              <div className="record-header">
                <div className="record-info">
                  <h3>Consulta del {new Date(record.visit_date).toLocaleDateString('es-ES')}</h3>
                  <span className="record-doctor">Médico: {record.doctor_name}</span>
                </div>
                <div className="record-actions">
                  <button 
                    onClick={() => navigate(`/clinical-records/${record.id}`)}
                    className="btn btn-primary"
                  >
                    👁️ Ver
                  </button>
                  <button 
                    onClick={() => navigate(`/clinical-records/edit/${record.id}`)}
                    className="btn btn-secondary"
                  >
                    ✏️ Editar
                  </button>
                  <button 
                    onClick={() => handleDeleteRecord(record.id)}
                    className="btn btn-danger"
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>

              <div className="record-content">
                <div className="record-section">
                  <h4>📋 Diagnóstico</h4>
                  <p>{getDiagnosisSummary(record.diagnosis) || 'No registrado'}</p>
                </div>

                <div className="record-section">
                  <h4>💊 Tratamiento</h4>
                  <p>{record.treatment ? record.treatment.substring(0, 150) + '...' : 'No registrado'}</p>
                </div>

                <div className="record-vitals">
                  <h4>📊 Signos Vitales</h4>
                  <div className="vitals-grid">
                    {record.blood_pressure && (
                      <span>Presión: {record.blood_pressure}</span>
                    )}
                    {record.heart_rate && (
                      <span>Ritmo Cardíaco: {record.heart_rate} lpm</span>
                    )}
                    {record.temperature && (
                      <span>Temperatura: {record.temperature}°C</span>
                    )}
                    {record.weight && record.height && (
                      <span>IMC: {calculateBMI(record.weight, record.height)}</span>
                    )}
                  </div>
                </div>

                {record.next_appointment && (
                  <div className="next-appointment">
                    <span className="appointment-badge">
                      📅 Próxima cita: {new Date(record.next_appointment).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                )}
              </div>

              <div className="record-footer">
                <small>
                  Creado: {new Date(record.created_at).toLocaleDateString('es-ES')} | 
                  Actualizado: {new Date(record.updated_at).toLocaleDateString('es-ES')}
                </small>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Funciones auxiliares
const calculateAge = (birthDate) => {
  if (!birthDate) return 'N/A';
  const today = new Date();
  const birth = new Date(birthDate);
  return today.getFullYear() - birth.getFullYear();
};

const calculateBMI = (weight, height) => {
  if (!weight || !height) return 'N/A';
  const bmi = weight / ((height / 100) ** 2);
  return bmi.toFixed(1);
};

export default ClinicalRecordList;