import axios from 'axios';

const resolveBaseURL = () => {
  // If explicitly configured via environment variable
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/+$/, '');
  }

  // In development mode, use Vite's proxy configured at '/api'
  if (import.meta.env.DEV) {
    return '/api';
  }

  // In production builds served locally on localhost (e.g. preview, Docker, static server)
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    window.location.port !== '8080'
  ) {
    return 'http://localhost:8080';
  }

  // Production cloud tunnel endpoint fallback
  return 'https://communications-sheer-earning-forward.trycloudflare.com';
};

const API = axios.create({
  baseURL: resolveBaseURL(),
  headers: {
    'Content-Type': 'application/json',
    'Bypass-Tunnel-Reminder': 'true',
  },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('precision_auto_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
