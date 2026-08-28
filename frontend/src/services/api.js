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

export const userAPI = {
  getAll: () => api.get('/users/'),
  create: (data) => api.post('/users/', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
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
// Feedback & Sentiment APIs
// ===============================

export const feedbackAPI = {
  create: (data) =>
    api.post('/feedback/', data),

  getAll: (params = {}) =>
    api.get('/feedback/', { params }),

  getAnalytics: (params = {}) =>
    api.get('/feedback/analytics', { params }),

  reanalyze: () =>
    api.post('/feedback/reanalyze')
};

// ===============================
// Multi-Channel APIs
// ===============================

export const channelAPI = {
  getConfig: () => api.get('/channels/config'),

  updateConfig: (key, data) => api.patch(`/channels/config/${key}`, data),

  testChannel: (channels = []) => api.post('/channels/test', { channels }),

  sendMultiChannel: (data) => api.post('/channels/send', data),

  getWebBroadcasts: () => api.get('/channels/web-broadcasts')
};

// ===============================
// Schedule APIs
// ===============================

export const scheduleAPI = {
  getAll: () => api.get('/schedules/'),

  getById: (id) => api.get(`/schedules/${id}`),

  create: (data) => api.post('/schedules/', data),

  update: (id, data) => api.put(`/schedules/${id}`, data),

  delete: (id) => api.delete(`/schedules/${id}`),

  cancel: (id) => api.post(`/schedules/${id}/cancel`),

  execute: (id) => api.post(`/schedules/${id}/execute`)
};

// ===============================
// Delivery Tracking & Engagement APIs
// ===============================

export const trackingAPI = {
  getMetrics: (campaignId = null) =>
    api.get('/tracking/metrics', { params: campaignId ? { campaign_id: campaignId } : {} }),

  getLogs: (params = {}) =>
    api.get('/tracking/logs', { params }),

  retryLog: (logId) =>
    api.post(`/tracking/retry/${logId}`),

  retryAllFailed: (campaignId = null) =>
    api.post('/tracking/retry-all-failed', null, { params: campaignId ? { campaign_id: campaignId } : {} }),

  simulateEvent: (logId, eventType) =>
    api.post('/tracking/simulate-event', null, { params: { log_id: logId, event_type: eventType } })
};

export default api;