import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clinicalRecordService } from '../../services/clinicalRecordService';
import { patientService } from '../../services/patientService';
import './ClinicalRecordsMain.css';

const ClinicalRecordsMain = () => {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [recordsData, patientsData] = await Promise.all([
        clinicalRecordService.getClinicalRecords(),
        patientService.getPatients()
      ]);
      
      // Combinar datos de fichas con datos de pacientes
      const recordsWithPatients = recordsData.map(record => {
        const patient = patientsData.find(p => p.id === record.patient_id);
        return {
          ...record,
          patient_name: patient?.full_name || 'Paciente no encontrado',
          patient_rut: patient?.rut || 'N/A'
        };
      });
      
      setRecords(recordsWithPatients);
      setPatients(patientsData);
    } catch (err) {
      setError('Error al cargar las fichas clínicas');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar fichas basado en búsqueda y paciente seleccionado
  const filteredRecords = records.filter(record => {
    const matchesSearch = record.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.patient_rut.includes(searchTerm) ||
                         (record.diagnosis && record.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesPatient = !selectedPatient || record.patient_id.toString() === selectedPatient;
    
    return matchesSearch && matchesPatient;
  });

  const handleViewRecord = (recordId) => {
    navigate(`/clinical-records/${recordId}`);
  };

  const handleEditRecord = (recordId) => {
    navigate(`/clinical-records/edit/${recordId}`);
  };

  const handleViewPatientHistory = (patientId) => {
    navigate(`/clinical-records/patient/${patientId}`);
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

  const getDiagnosisSummary = (diagnosis) => {
    if (!diagnosis) return 'Sin diagnóstico registrado';
    return diagnosis.length > 100 ? diagnosis.substring(0, 100) + '...' : diagnosis;
  };

  if (loading) {
    return (
      <div className="clinical-records-main-loading">
        <div>Cargando fichas clínicas...</div>
      </div>
    );
  }

  return (
    <div className="clinical-records-main">
      {/* Header */}
      <div className="records-main-header">
        <div className="header-title">
          <h1>📋 Fichas Clínicas</h1>
          <p>Gestión completa del historial médico de los pacientes</p>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="records-toolbar">
        <div className="search-section">
          <div className="search-box">
            <input
              type="text"
              placeholder="Buscar por paciente, RUT o diagnóstico..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          
          <div className="filter-box">
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              className="patient-filter"
            >
              <option value="">Todos los pacientes</option>
              {patients.map(patient => (
                <option key={patient.id} value={patient.id}>
                  {patient.full_name} ({patient.rut})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="records-stats">
          <span className="stat">
            Total: <strong>{records.length}</strong> fichas
          </span>
          <span className="stat">
            Mostrando: <strong>{filteredRecords.length}</strong>
          </span>
          <span className="stat">
            Pacientes: <strong>{new Set(records.map(r => r.patient_id)).size}</strong>
          </span>
        </div>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="error-message">
          {error}
          <button onClick={loadData} className="retry-btn">Reintentar</button>
        </div>
      )}

      {/* Lista de fichas */}
      <div className="records-grid">
        {filteredRecords.length === 0 ? (
          <div className="no-records">
            {searchTerm || selectedPatient ? 
              'No se encontraron fichas clínicas con esos criterios' : 
              'No hay fichas clínicas registradas en el sistema'
            }
          </div>
        ) : (
          filteredRecords.map(record => {
            const patient = patients.find(p => p.id === record.patient_id);
            return (
              <div key={record.id} className="record-card">
                <div className="record-card-header">
                  <div className="patient-info">
                    <h3>{record.patient_name}</h3>
                    <span className="patient-rut">{record.patient_rut}</span>
                  </div>
                  <div className="visit-date">
                    {new Date(record.visit_date).toLocaleDateString('es-ES')}
                  </div>
                </div>

                <div className="record-card-content">
                  <div className="patient-details">
                    {patient && (
                      <>
                        <span>Edad: {calculateAge(patient.birth_date)} años</span>
                        <span>|</span>
                        <span>Género: {patient.gender === 'male' ? 'Masculino' : 'Femenino'}</span>
                        {patient.blood_type && (
                          <>
                            <span>|</span>
                            <span>Tipo: {patient.blood_type}</span>
                          </>
                        )}
                      </>
                    )}
                  </div>

                  <div className="diagnosis-preview">
                    <h4>Diagnóstico</h4>
                    <p>{getDiagnosisSummary(record.diagnosis)}</p>
                  </div>

                  {(record.blood_pressure || record.heart_rate || record.temperature) && (
                    <div className="vitals-preview">
                      <h4>Signos Vitales</h4>
                      <div className="vitals-summary">
                        {record.blood_pressure && <span>PA: {record.blood_pressure}</span>}
                        {record.heart_rate && <span>FC: {record.heart_rate} lpm</span>}
                        {record.temperature && <span>T°: {record.temperature}°C</span>}
                      </div>
                    </div>
                  )}

                  {record.doctor_name && (
                    <div className="doctor-info">
                      <span>Médico: {record.doctor_name}</span>
                    </div>
                  )}
                </div>

                <div className="record-card-actions">
                  <button
                    onClick={() => handleViewRecord(record.id)}
                    className="btn btn-primary"
                    title="Ver ficha completa"
                  >
                    👁️ Ver
                  </button>
                  
                  <button
                    onClick={() => handleEditRecord(record.id)}
                    className="btn btn-secondary"
                    title="Editar ficha"
                  >
                    ✏️ Editar
                  </button>
                  
                  <button
                    onClick={() => handleViewPatientHistory(record.patient_id)}
                    className="btn btn-info"
                    title="Ver historial completo del paciente"
                  >
                    📋 Historial
                  </button>
                </div>

                <div className="record-card-footer">
                  <small>
                    Creada: {new Date(record.created_at).toLocaleDateString('es-ES')}
                    {record.updated_at !== record.created_at && (
                      <> | Actualizada: {new Date(record.updated_at).toLocaleDateString('es-ES')}</>
                    )}
                  </small>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ClinicalRecordsMain;