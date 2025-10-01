import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientService } from '../../services/patientService';
import './PatientList.css';

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);
  const navigate = useNavigate();

  // Cargar pacientes al montar el componente
  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const data = await patientService.getPatients();
      setPatients(data);
    } catch (err) {
      setError('Error al cargar los pacientes');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar pacientes basado en la búsqueda
  const filteredPatients = patients.filter(patient =>
    patient.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.rut.includes(searchTerm)
  );

  const handleCreatePatient = () => {
    navigate('/patients/new');
  };

  const handleEditPatient = (patientId) => {
    navigate(`/patients/edit/${patientId}`);
  };

  // Reemplazar handleViewDetails según indicación
  const handleViewDetails = (patientId) => {
    navigate(`/clinical-records/patient/${patientId}`);
  };
  
  const handleDeletePatient = async () => {
    if (!deleteModal) return;

    try {
      await patientService.deletePatient(deleteModal.id);
      setPatients(patients.filter(p => p.id !== deleteModal.id));
      setDeleteModal(null);
    } catch (err) {
      setError('Error al eliminar el paciente');
      console.error('Error:', err);
    }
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
      <div className="patient-list-loading">
        <div>Cargando pacientes...</div>
      </div>
    );
  }

  return (
    <div className="patient-list">
      {/* Header de la página */}
      <div className="patient-list-header">
        <div className="header-title">
          <h1>👥 Gestión de Pacientes</h1>
          <p>Administra los registros de pacientes del sistema</p>
        </div>
        <button 
          onClick={handleCreatePatient}
          className="create-patient-btn"
        >
          ➕ Nuevo Paciente
        </button>
      </div>

      {/* Barra de búsqueda y estadísticas */}
      <div className="patient-list-toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Buscar por nombre o RUT..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
        
        <div className="patient-stats">
          <span className="stat">
            Total: <strong>{patients.length}</strong> pacientes
          </span>
          <span className="stat">
            Mostrando: <strong>{filteredPatients.length}</strong>
          </span>
        </div>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="error-message">
          {error}
          <button onClick={loadPatients} className="retry-btn">Reintentar</button>
        </div>
      )}

      {/* Lista de pacientes */}
      <div className="patients-grid">
        {filteredPatients.length === 0 ? (
          <div className="no-patients">
            {searchTerm ? 'No se encontraron pacientes con ese criterio' : 'No hay pacientes registrados'}
          </div>
        ) : (
          filteredPatients.map(patient => (
            <div key={patient.id} className="patient-card">
              <div className="patient-header">
                <h3>{patient.full_name}</h3>
                <span className="patient-rut">{patient.rut}</span>
              </div>
              
              <div className="patient-info">
                <div className="info-item">
                  <span className="label">Edad:</span>
                  <span className="value">{calculateAge(patient.birth_date)} años</span>
                </div>
                <div className="info-item">
                  <span className="label">Género:</span>
                  <span className="value">{patient.gender === 'male' ? 'Masculino' : 
                                         patient.gender === 'female' ? 'Femenino' : patient.gender}</span>
                </div>
                <div className="info-item">
                  <span className="label">Teléfono:</span>
                  <span className="value">{patient.phone || 'No registrado'}</span>
                </div>
                <div className="info-item">
                  <span className="label">Email:</span>
                  <span className="value">{patient.email || 'No registrado'}</span>
                </div>
                {patient.blood_type && (
                  <div className="info-item">
                    <span className="label">Tipo Sangre:</span>
                    <span className="value blood-type">{patient.blood_type}</span>
                  </div>
                )}
              </div>

              <div className="patient-actions">
                {/* Cambiar botón "Ver" por "📋 Historial" con title */}
                <button 
                  onClick={() => handleViewDetails(patient.id)}
                  className="btn btn-primary"
                  title="Ver historial médico"
                >
                  📋 Historial
                </button>
                <button 
                  onClick={() => handleEditPatient(patient.id)}
                  className="btn btn-secondary"
                >
                  ✏️ Editar
                </button>
                <button 
                  onClick={() => setDeleteModal(patient)}
                  className="btn btn-danger"
                >
                  🗑️ Eliminar
                </button>
              </div>

              <div className="patient-footer">
                <small>
                  Registrado: {new Date(patient.created_at).toLocaleDateString('es-ES')}
                </small>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de confirmación para eliminar */}
      {deleteModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirmar Eliminación</h3>
            <p>
              ¿Estás seguro de que deseas eliminar al paciente 
              <strong> {deleteModal.full_name}</strong> (RUT: {deleteModal.rut})?
            </p>
            <p className="warning-text">
              ⚠️ Esta acción no se puede deshacer.
            </p>
            <div className="modal-actions">
              <button 
                onClick={() => setDeleteModal(null)}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
              <button 
                onClick={handleDeletePatient}
                className="btn btn-danger"
              >
                Confirmar Eliminación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientList;
