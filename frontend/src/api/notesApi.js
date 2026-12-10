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