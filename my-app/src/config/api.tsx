import axios from 'axios';
import { Platform } from 'react-native';
import { auth } from './firebase';

// Use PC's LAN IP directly to allow connection from both emulator and physical devices
export const BASE_URL = (() => {
  const port = 5001;
  // Use LAN IP for all platforms to ensure connectivity from real devices
  return `http://192.168.1.14:${port}/api`;
})();

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to attach Firebase token to every request
api.interceptors.request.use(
    async (config) => {
        const user = auth.currentUser;
        if (user) {
            const token = await user.getIdToken();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
