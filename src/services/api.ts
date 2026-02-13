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
        let token = null;

        if (auth.currentUser) {
            token = await auth.currentUser.getIdToken();
            config.headers.Authorization = `Bearer ${token}`;
        }

        console.log(`HTTP Request: ${config.method?.toUpperCase()} ${config.url}`);
        if (token) {
            console.log(`Token: Bearer ${token}`);
        }
        if (config.data) {
            console.log('Request Body:', config.data);
        }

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
        console.log(`HTTP Response: ${response.status} ${response.config.url}`);
        if (response.data) {
            console.log('Response Body:', response.data);
        }
        return response;
    },
    (error) => {
        // Simple Error Log
        console.warn(`HTTP Error: ${error.response?.status || 'Network Error'} ${error.config?.url}`);
        if (error.response?.data) {
            console.warn('Error Details:', error.response.data);
        }
        return Promise.reject(error);
    }
);

export default api;