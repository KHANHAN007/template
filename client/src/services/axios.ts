import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '@config';
import { STORAGE_KEYS } from '@config';
import { message } from 'antd';

// Create axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add auth token if exists
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request in development
    if (import.meta.env.DEV) {
      console.log('🚀 Request:', config.method?.toUpperCase(), config.url, config.data);
    }

    return config;
  },
  (error: AxiosError) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log('✅ Response:', response.config.url, response.data);
    }

    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Log error in development
    if (import.meta.env.DEV) {
      console.error('❌ Response Error:', error.response?.status, error.message);
    }

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Clear auth data
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_INFO);
      
      // Redirect to login
      window.location.href = '/login';
      
      return Promise.reject(error);
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      message.error('Bạn không có quyền thực hiện thao tác này');
    }

    // Handle 404 Not Found
    if (error.response?.status === 404) {
      message.error('Không tìm thấy dữ liệu');
    }

    // Handle 500 Server Error
    if (error.response?.status && error.response.status >= 500) {
      message.error('Lỗi server. Vui lòng thử lại sau');
    }

    // Handle Network Error
    if (!error.response) {
      message.error('Lỗi kết nối mạng. Vui lòng kiểm tra kết nối internet');
    }

    return Promise.reject(error);
  }
);

// API retry logic
const apiWithRetry = async <T>(
  apiCall: () => Promise<T>,
  retries: number = API_CONFIG.RETRY_ATTEMPTS
): Promise<T> => {
  try {
    return await apiCall();
  } catch (error) {
    const axiosError = error as AxiosError;
    if (retries > 0 && (!axiosError.response || (axiosError.response.status >= 500))) {
      console.log(`Retrying... (${API_CONFIG.RETRY_ATTEMPTS - retries + 1}/${API_CONFIG.RETRY_ATTEMPTS})`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return apiWithRetry(apiCall, retries - 1);
    }
    throw error;
  }
};

export { axiosInstance, apiWithRetry };
export default axiosInstance;
