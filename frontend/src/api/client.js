// api/client.js
// Central axios instance. The request interceptor automatically attaches
// the JWT (if present) to every outgoing request, so individual components
// never have to remember to add the Authorization header themselves.

import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fittrack_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
