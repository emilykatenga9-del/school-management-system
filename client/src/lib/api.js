import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api',
});

api.interceptors.request.use((config) => {
  const isAdmin = (config.url || '').startsWith('/admin');
  const token = localStorage.getItem(isAdmin ? 'adminToken' : 'token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      const isAdmin = (error.config?.url || '').startsWith('/admin') || window.location.pathname.startsWith('/admin');
      if (isAdmin) {
        localStorage.removeItem('adminToken');
        if (window.location.pathname !== '/admin/login') window.location.href = '/admin/login';
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('profile');
        if (window.location.pathname !== '/login') window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
