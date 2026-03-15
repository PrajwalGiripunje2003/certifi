import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Request interceptor — attach JWT token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Only redirect if not already on auth pages
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// ─── Certificates ─────────────────────────────────────────────────────────────
export const certificateAPI = {
  // Public: search by certificate ID
  search: (certId) => api.get(`/certificates/${certId}`),

  // Admin: get all with pagination & search
  getAll: (params) => api.get('/certificates', { params }),

  // Admin: upload Excel file
  upload: (formData) =>
    api.post('/certificates/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Admin: delete by MongoDB _id
  delete: (id) => api.delete(`/certificates/${id}`),

  // Public: get download URL (used as href, not axios)
  getDownloadUrl: (certId) => `/api/certificates/${certId}/download`,

  // Admin: stats
  getStats: () => api.get('/certificates/stats'),
};

export default api;
