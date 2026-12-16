import client from './client';

export const getNotes = async (params, signal) => {
    const response = await client.get('/notes', {
        params,
        signal,
    });

    return response.data;
};

export const deleteNote = async (id) => {
    const response = await client.delete(`/notes/${id}`);
    return response.data;
};

export const getNote = async (id, signal) => {
    const response = await client.get(`/notes/${id}`, {
        signal,
    });

    return response.data;
};

export const createNote = async (data) => {
    const response = await client.post('/notes', data);

    return response.data;
};

export const updateNote = async (id, data) => {
    const response = await client.patch(`/notes/${id}`, data);

    return response.data;
};