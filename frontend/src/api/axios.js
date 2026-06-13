import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiry gracefully
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Clear expired token
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Show message before redirecting
      alert('Your session expired. Please login again.');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default API;