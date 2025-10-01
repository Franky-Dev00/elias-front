import api from './api';

export const appointmentService = {
  // Obtener todas las citas
  getAppointments: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/appointments/?${params}`);
    return response.data;
  },

  // Obtener una cita específica
  getAppointment: async (id) => {
    const response = await api.get(`/appointments/${id}`);
    return response.data;
  },

  // Obtener citas de un paciente
  getPatientAppointments: async (patientId) => {
    const response = await api.get(`/appointments/patient/${patientId}`);
    return response.data;
  },

  // Obtener citas del día
  getTodayAppointments: async () => {
    const response = await api.get('/appointments/today');
    return response.data;
  },

  // Obtener próximas citas
  getUpcomingAppointments: async () => {
    const response = await api.get('/appointments/upcoming');
    return response.data;
  },

  // Crear nueva cita
  createAppointment: async (appointmentData) => {
    const response = await api.post('/appointments/', appointmentData);
    return response.data;
  },

  // Actualizar cita
  updateAppointment: async (id, appointmentData) => {
    const response = await api.put(`/appointments/${id}`, appointmentData);
    return response.data;
  },

  // Eliminar cita
  deleteAppointment: async (id) => {
    const response = await api.delete(`/appointments/${id}`);
    return response.data;
  },

  // Cancelar cita
  cancelAppointment: async (id, reason) => {
    const response = await api.post(`/appointments/${id}/cancel`, {
      cancellation_reason: reason
    });
    return response.data;
  }
};