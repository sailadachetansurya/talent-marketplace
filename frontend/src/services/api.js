import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const projectsAPI = {
  create: (data) => api.post('/projects', data),
  nearby: () => api.get('/projects/nearby'),
  myProjects: () => api.get('/projects/my-projects'),
};

export default api;
