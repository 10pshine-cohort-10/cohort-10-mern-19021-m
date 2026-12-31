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

export const getProfile = async (signal) => {
    const response = await client.get('/auth/me', {
        signal,
    });
    return response.data;
};

export const updateProfile = async (profileData) => {
    const response = await client.patch('/auth/me', profileData);
    return response.data;
};

export const changePassword = async (passwordData) => {
    const response = await client.patch('/auth/me/password', passwordData);
    return response.data;
};