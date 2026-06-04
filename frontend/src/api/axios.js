import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      // Beritahu AuthContext untuk reset state via custom event
      window.dispatchEvent(new CustomEvent('auth:force-logout'));
    }
    const errors = error.response?.data?.errors;
    const firstFieldError = errors
      ? Object.values(errors)[0]?.[0]
      : null;
    const message =
      firstFieldError ||
      error.response?.data?.message ||
      error.message ||
      'Terjadi kesalahan. Silakan coba lagi.';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
