import axios from 'axios';

const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

client.interceptors.request.use((config) => {
    let token = null;

    try{
        token = localStorage.getItem('token');
    } catch (error) {
        console.error('Failed to read token from local storage:', error);
    }

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default client;