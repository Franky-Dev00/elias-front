import api from './api';

export const patientService = {
  // Obtener todos los pacientes
  getPatients: async () => {
    const response = await api.get('/patients/');
    return response.data;
  },

  // Obtener un paciente por ID
  getPatient: async (id) => {
    const response = await api.get(`/patients/${id}`);
    return response.data;
  },

  // Crear nuevo paciente
  createPatient: async (patientData) => {
    const response = await api.post('/patients/', patientData);
    return response.data;
  },

  // Actualizar paciente
  updatePatient: async (id, patientData) => {
    const response = await api.put(`/patients/${id}`, patientData);
    return response.data;
  },

  // Eliminar paciente
  deletePatient: async (id) => {
    const response = await api.delete(`/patients/${id}`);
    return response.data;
  },

  // Buscar pacientes
  searchPatients: async (query) => {
    const response = await api.get(`/patients/search?q=${query}`);
    return response.data;
  }
};