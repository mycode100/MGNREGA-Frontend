import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const districtApi = {
  getAllDistricts: () => api.get('/districts'),
  getDistrictsByState: (stateId) => api.get(`/districts/state/${stateId}`),
  getDistrictById: (districtId) => api.get(`/districts/${districtId}`),
  seedDistricts: () => api.post('/districts/seed'),
};

export const performanceApi = {
  getPerformance: (districtId, params) => api.get(`/performance/${districtId}`, { params }),
  getTrend: (districtId, months = 6) => api.get(`/performance/${districtId}/trend`, { params: { months } }),
  compareWithState: (districtId, financialYear) => api.get(`/performance/${districtId}/compare`, { params: { financialYear } }),
  refreshData: (districtId) => api.post(`/performance/${districtId}/refresh`),
};

export const healthApi = {
  check: () => api.get('/health'),
  detailed: () => api.get('/health/detailed'),
};

export default api;
