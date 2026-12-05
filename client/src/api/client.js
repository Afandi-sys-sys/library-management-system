import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, ''),
  headers: { Accept: 'application/json' },
  timeout: 12000,
});

// Attach the current JWT to protected API requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('openshelf-access-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
