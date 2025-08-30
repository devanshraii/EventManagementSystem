import axios from 'axios';
import { toast } from 'react-hot-toast';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:4000/api',
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.request.use(config => {
  const token = localStorage.getItem('ems_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    const status = err?.response?.status;
    const msg = err?.response?.data?.message || err.message || 'Network error';
    if (status === 401) {
      
      localStorage.removeItem('ems_token');
      localStorage.removeItem('ems_user');
      toast.error('Session expired — please log in again');
    }
    
    return Promise.reject(err);
  }
);

export default API;
