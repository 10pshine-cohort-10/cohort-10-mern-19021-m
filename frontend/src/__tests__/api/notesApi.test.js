import client from '../../api/client';
import {
    getNotes,
    getNote,
    createNote,
    updateNote,
    deleteNote,
} from '../../api/notesApi';

jest.mock('../../api/client', () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        post: jest.fn(),
        delete: jest.fn(),
        patch: jest.fn(),
    },
}));

describe('notesApi', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('fetches notes with params and signal', async () => {
        const params = { page: 1, limit: 10 };
        const signal = new AbortController().signal;
        const responseData = { items: [], total: 0 };

        client.get.mockResolvedValue({ data: responseData });

        const result = await getNotes(params, signal);

        expect(client.get).toHaveBeenCalledWith('/notes', {
            params,
            signal,
        });
        expect(result).toEqual(responseData);
    });

    it('fetches a note by id with signal', async () => {
        const signal = new AbortController().signal;
        const responseData = { _id: 'n1', title: 'Shopping list' };

        client.get.mockResolvedValue({ data: responseData });

        const result = await getNote('n1', signal);

        expect(client.get).toHaveBeenCalledWith('/notes/n1', {
            signal,
        });
        expect(result).toEqual(responseData);
    });

    it('creates a note and returns response data', async () => {
        const data = {
            title: 'Shopping list',
            content: '<p>Milk</p>',
        };
        const responseData = { _id: 'n1', ...data };

        client.post.mockResolvedValue({ data: responseData });

        const result = await createNote(data);

        expect(client.post).toHaveBeenCalledWith('/notes', data);
        expect(result).toEqual(responseData);
    });

    it('updates a note using PATCH and returns response data', async () => {
        const data = {
            title: 'Updated title',
            content: '<p>Eggs</p>',
        };
        const responseData = { _id: 'n1', ...data };

        client.patch.mockResolvedValue({ data: responseData });

        const result = await updateNote('n1', data);

        expect(client.patch).toHaveBeenCalledWith('/notes/n1', data);
        expect(result).toEqual(responseData);
    });

    it('deletes a note and returns empty response data', async () => {
        client.delete.mockResolvedValue({ data: '' });

        const result = await deleteNote('n1');

        expect(client.delete).toHaveBeenCalledWith('/notes/n1');
        expect(result).toBe('');
    });

    it('propagates delete errors', async () => {
        client.delete.mockRejectedValue(new Error('boom'));

        await expect(deleteNote('n1')).rejects.toThrow('boom');
    });
});
