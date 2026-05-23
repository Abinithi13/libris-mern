import axios from 'axios';

const deliveryApi = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

deliveryApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('deliveryToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default deliveryApi;
