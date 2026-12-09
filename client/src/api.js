import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:3001/api' });

// Show the login token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token expired: back to the login page
api.interceptors.response.use((r) => r, (err) => {
  if (err.response?.status === 401 && !err.config.url.includes('/auth/')) {
    localStorage.clear();
    window.location.href = '/login';
  }
  return Promise.reject(err);
});

export const errMsg = (err) => err.response?.data?.message || 'Something went wrong.';
export default api;