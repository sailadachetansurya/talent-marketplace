import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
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
  nearby: ({ lat, lng }) => api.get(`/projects/nearby?lat=${lat}&lng=${lng}`),
  search: ({ q, location, lat, lng }) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (location) params.set('location', location);
    if (lat !== undefined && lng !== undefined) {
      params.set('lat', String(lat));
      params.set('lng', String(lng));
    }
    return api.get(`/projects/search?${params.toString()}`);
  },
  getById: (id, { lat, lng } = {}) => {
    const params = new URLSearchParams();
    if (lat !== undefined && lng !== undefined) {
      params.set('lat', String(lat));
      params.set('lng', String(lng));
    }
    const suffix = params.toString() ? `?${params.toString()}` : '';
    return api.get(`/projects/${id}${suffix}`);
  },
  myProjects: () => api.get('/projects/my-projects'),
};

export default api;
