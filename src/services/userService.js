import api from './api';

export const userService = {
  // Obtener todos los usuarios
  getUsers: async () => {
    const response = await api.get('/users/');
    return response.data;
  },

  // Obtener un usuario específico
  getUser: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Obtener estadísticas de usuarios
  getUsersStats: async () => {
    const response = await api.get('/users/stats');
    return response.data;
  },

  // Obtener roles disponibles
  getAvailableRoles: async () => {
    const response = await api.get('/users/roles');
    return response.data;
  },

  // Crear nuevo usuario
  createUser: async (userData) => {
    const response = await api.post('/users/', userData);
    return response.data;
  },

  // Actualizar usuario
  updateUser: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Eliminar usuario
  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  }
};