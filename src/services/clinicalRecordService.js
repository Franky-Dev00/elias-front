import api from './api';

export const clinicalRecordService = {
  // Obtener todas las fichas clínicas
  getClinicalRecords: async () => {
    const response = await api.get('/clinical-records/');
    return response.data;
  },

  // Obtener fichas de un paciente específico
  getPatientRecords: async (patientId) => {
    const response = await api.get(`/clinical-records/patient/${patientId}`);
    return response.data;
  },

  // Obtener una ficha específica
  getClinicalRecord: async (id) => {
    const response = await api.get(`/clinical-records/${id}`);
    return response.data;
  },

  // Crear nueva ficha clínica
  createClinicalRecord: async (recordData) => {
    const response = await api.post('/clinical-records/', recordData);
    return response.data;
  },

  // Actualizar ficha clínica
  updateClinicalRecord: async (id, recordData) => {
    const response = await api.put(`/clinical-records/${id}`, recordData);
    return response.data;
  },

  // Eliminar ficha clínica
  deleteClinicalRecord: async (id) => {
    const response = await api.delete(`/clinical-records/${id}`);
    return response.data;
  }
};