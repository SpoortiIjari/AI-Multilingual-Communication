import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT Bearer Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jansamvad_jwt');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('jansamvad_jwt');
    }

    return Promise.reject(error);
  }
);

// ===============================
// Authentication APIs
// ===============================

export const authAPI = {
  login: (data) => api.post('/login', data),

  register: (data) => api.post('/register', data),

  getProfile: () => api.get('/profile'),

  getAdminDashboard: () => api.get('/admin')
};

// ===============================
// Campaign APIs
// ===============================

export const campaignAPI = {
  getAll: () => api.get('/campaign/'),

  getById: (id) => api.get(`/campaign/${id}`),

  create: (data) => api.post('/campaign/', data),

  update: (id, data) => api.put(`/campaign/${id}`, data),

  delete: (id) => api.delete(`/campaign/${id}`),

  updateStatus: (id, status) =>
    api.patch(`/campaign/${id}/status`, { status }),

  createFromTemplate: (data) =>
    api.post('/campaign/from-template', data)
};

// ===============================
// Audience APIs
// ===============================

export const audienceAPI = {
  getAll: () => api.get('/audience/'),

  getById: (id) => api.get(`/audience/${id}`),

  create: (data) => api.post('/audience/', data),

  update: (id, data) => api.put(`/audience/${id}`, data),

  delete: (id) => api.delete(`/audience/${id}`)
};

// ===============================
// Notification APIs
// ===============================

export const notificationAPI = {
  getAll: () => api.get('/notification/'),

  getById: (id) => api.get(`/notification/${id}`),

  create: (data) => api.post('/notification/', data),

  updateStatus: (id, status) =>
    api.put(`/notification/${id}?status=${status}`),

  delete: (id) => api.delete(`/notification/${id}`)
};

// ===============================
// Delivery APIs
// ===============================

export const deliveryAPI = {
  deliverNotification: (notificationId) =>
    api.post(`/delivery/${notificationId}`)
};

// ===============================
// Translation APIs
// ===============================

export const translationAPI = {
  translate: (data) =>
    api.post('/translation/', data)
};
export const complianceAPI = {
  check: (data) => api.post('/compliance/check', data)
};


// ===============================
// AI Generator APIs
// ===============================

export const aiAPI = {
  generate: (data) =>
    api.post('/ai/generate', data)
};

// ===============================
// Audio APIs
// ===============================

export const audioAPI = {
  generateAudio: (text, language) =>
    api.post(
      `/audio/?text=${encodeURIComponent(text)}&language=${encodeURIComponent(language)}`,
      null,
      {
        responseType: 'blob'
      }
    )
};

// ===============================
// Analytics APIs
// ===============================

export const analyticsAPI = {
  getDashboardData: () =>
    api.get('/analytics/dashboard'),

  getDashboardStats: () =>
    api.get('/dashboard/stats')
};

// ===============================
// Template APIs
// ===============================

export const templateAPI = {
  getAll: () =>
    api.get('/templates/'),

  getById: (id) =>
    api.get(`/templates/${id}`),

  create: (data) =>
    api.post('/templates/', data),

  update: (id, data) =>
    api.put(`/templates/${id}`, data),

  delete: (id) =>
    api.delete(`/templates/${id}`)
};

// ===============================
// Feedback APIs
// ===============================

export const feedbackAPI = {
  create: (data) =>
    api.post('/feedback/', data),

  getAll: () =>
    api.get('/feedback/')
};

export default api;