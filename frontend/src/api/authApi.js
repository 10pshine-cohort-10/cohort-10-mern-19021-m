import client from './client';

export const signup = async (userData) => {
    const response = await client.post('/auth/signup', userData);
    return response.data;
};

export const login = async (credentials, signal) => {
    const response = await client.post('/auth/login', credentials, {
        signal,
    });
    return response.data;
};