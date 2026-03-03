import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const axiosInstance = axios.create({
    baseURL: (import.meta.env.VITE_API_BASE_URL as string) || '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Attach token
axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token.trim()}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Global error handling
axiosInstance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            console.error('Unauthorized! Redirecting to login...');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }

        const message = (error.response?.data as any)?.message || error.message || 'An unexpected error occurred';
        console.error(`[API Error]: ${message}`);

        return Promise.reject(error);
    }
);

export default axiosInstance;
