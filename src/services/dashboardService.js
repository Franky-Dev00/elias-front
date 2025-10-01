import api from './api';

export const dashboardService = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },
  
  getPatientStats: async (patientId) => {
    const response = await api.get(`/dashboard/patient-stats/${patientId}`);
    return response.data;
  },
  
  getDoctorStats: async (doctorId) => {
    const response = await api.get(`/dashboard/doctor-stats/${doctorId}`);
    return response.data;
  }
};