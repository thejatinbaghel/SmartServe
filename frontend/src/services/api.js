import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smartserve_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('smartserve_token');
      localStorage.removeItem('smartserve_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ──────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/me'),
  getUsers: () => api.get('/auth/users'),
  getEngineers: () => api.get('/auth/engineers')
};

// ─── Tickets API ────────────────────────────────────────
export const ticketsAPI = {
  create: (data) => api.post('/tickets', data),
  getAll: (params) => api.get('/tickets', { params }),
  getById: (id) => api.get(`/tickets/${id}`),
  update: (id, data) => api.put(`/tickets/${id}`, data),
  delete: (id) => api.delete(`/tickets/${id}`),
  getStats: () => api.get('/tickets/stats')
};

// ─── Comments API ───────────────────────────────────────
export const commentsAPI = {
  create: (data) => api.post('/comments', data),
  getByTicket: (ticketId) => api.get(`/comments/${ticketId}`)
};

// ─── AI API ─────────────────────────────────────────────
export const aiAPI = {
  classify: (data) => api.post('/ai/classify', data),
  suggest: (data) => api.post('/ai/suggest', data)
};

export default api;
