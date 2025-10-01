import axios from 'axios';

const API_BASE_URL = 'http://44.199.207.193:8083';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor para agregar el token a todas las requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;