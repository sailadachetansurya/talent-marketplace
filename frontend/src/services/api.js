import axios from 'axios';

const normalizeApiBaseUrl = (value) => {
  const fallback = 'http://localhost:5000/api';
  if (typeof value !== 'string' || !value.trim()) {
    return fallback;
  }

  let normalized = value.trim();
  normalized = normalized.replace(/([^:]\/)\/+/g, '$1');
  normalized = normalized.replace(/\/+$/, '');

  if (!normalized.toLowerCase().endsWith('/api')) {
    normalized = `${normalized}/api`;
  }

  return normalized;
};

const api = axios.create({
  baseURL: normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL),
  timeout: 10000
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Add response error handling
api.interceptors.response.use(
  response => response,
  error => {
    if (error.code === 'ECONNABORTED') {
      console.error('API request timeout');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const projectsAPI = {
  create: (data) => api.post('/projects', data),
  createProject: (client, details) => api.post('/projects', { ...details, clientId: client?.userId || client?.id }),
  nearby: ({ lat, lng }) => api.get(`/projects/nearby?lat=${lat}&lng=${lng}`),
  getNearbyProjects: (location) => api.get(`/projects/nearby?lat=${location?.lat ?? location?.latitude}&lng=${location?.lng ?? location?.longitude}`),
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
  searchProjects: (query) => api.get(`/projects/search?q=${encodeURIComponent(query || '')}`),
  getById: (id, { lat, lng } = {}) => {
    const params = new URLSearchParams();
    if (lat !== undefined && lng !== undefined) {
      params.set('lat', String(lat));
      params.set('lng', String(lng));
    }
    const suffix = params.toString() ? `?${params.toString()}` : '';
    return api.get(`/projects/${id}${suffix}`);
  },
  getProjectDetails: (projectId) => api.get(`/projects/${projectId}`),
  myProjects: () => api.get('/projects/my-projects'),
  viewMyProjects: () => api.get('/projects/my-projects'),
  submitProposal: (projectId, data) => api.post(`/projects/${projectId}/proposals`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  viewAvailableProjects: () => api.get('/projects/search'),
  submitQuickProposal: (project, talent) => api.post(`/projects/${project?.projectId || project}/proposals/quick`, { talentId: talent?.userId || talent?.id }),
  getProposals: (projectId) => api.get(`/projects/${projectId}/proposals`),
  updateProposalStatus: (projectId, proposalId, status) => api.put(`/projects/${projectId}/proposals/${proposalId}/status`, { status }),
  acceptProject: (projectId) => api.put(`/projects/${projectId}/accept`),
  assignTalent: (projectId, talentId) => api.put(`/projects/${projectId}/assign/${talentId}`),
  assignTalentOverride: (projectId, talentId) => api.put(`/projects/${projectId}/assign-override/${talentId}`),
};

export const usersAPI = {
  me: () => api.get('/users/me'),
  getProfile: (id) => api.get(`/users/${id}`),
  verify: (id) => api.put(`/users/${id}/verify`),
  updateProfile: (payload) => api.put('/users/me/profile', payload),
  uploadPortfolio: (payload) => api.post('/users/me/portfolio', payload),
  updatePortfolio: (payload) => api.post('/users/me/portfolio', payload),
  updatePortfolioItem: (itemId, payload) => api.put(`/users/me/portfolio/${itemId}`, payload),
  viewProposals: () => api.get('/users/me/proposals')
};

export const skillsAPI = {
  listMySkills: () => api.get('/skills/me'),
  createSkill: (payload) => api.post('/skills', payload),
  updateSkillLevel: (skillId, level) => api.put(`/skills/${skillId}/level`, { level })
};

export default api;
