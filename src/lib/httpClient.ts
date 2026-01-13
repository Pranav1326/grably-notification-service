import axios from 'axios';
import { env } from '../config/env';

export const authServiceClient = axios.create({
  baseURL: env.AUTH_SERVICE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for internal service authentication
authServiceClient.interceptors.request.use((config) => {
  // Add service-to-service authentication token
  const serviceToken = env.SERVICE_SECRET_TOKEN;
  if (serviceToken) {
    config.headers['X-Service-Token'] = serviceToken;
  }
  return config;
});

// Add response interceptor for error handling
authServiceClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Auth Service API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.response?.data?.error || error.message,
    });
    throw error;
  }
);
