import axios from 'axios';
import { auth } from './firebase';
import { API_BASE_URL } from '@/config';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Request interceptor: Add Firebase Auth token and log request
api.interceptors.request.use(
    async (config) => {
        // Simple Request Log
        console.log(`HTTP Request: ${config.method?.toUpperCase()} ${API_BASE_URL}${config.url}`);

        if (auth.currentUser) {
            const token = await auth.currentUser.getIdToken();
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor: Global error handling and logging
api.interceptors.response.use(
    (response) => {
        // Simple Response Log
        console.log(`HTTP Response: ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        // Simple Error Log
        console.warn(`HTTP Error: ${error.response?.status || 'Network Error'} ${error.config?.url}`);
        return Promise.reject(error);
    }
);

export default api;