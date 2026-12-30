import { signup, login } from '../../api/authApi';
import client from '../../api/client';

jest.mock('../../api/client', () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        post: jest.fn(),
        delete: jest.fn(),
        patch: jest.fn(),
    },
}));

describe('authApi', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('signs up a user and returns response data', async () => {
        const userData = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'Password123',
        };
        const responseData = {
            message: 'User registered successfully',
        };

        client.post.mockResolvedValue({ data: responseData });

        const result = await signup(userData);

        expect(client.post).toHaveBeenCalledWith('/auth/signup', userData);
        expect(result).toEqual(responseData);
    });

    it('logs in a user with credentials and signal', async () => {
        const credentials = {
            email: 'test@example.com',
            password: 'Password123',
        };
        const signal = new AbortController().signal;
        const responseData = { token: 'test-token' };

        client.post.mockResolvedValue({ data: responseData });

        const result = await login(credentials, signal);

        expect(client.post).toHaveBeenCalledWith('/auth/login', credentials, {
            signal,
        });
        expect(result).toEqual(responseData);
    });

    it('propagates signup errors', async () => {
        client.post.mockRejectedValue(new Error('boom'));

        await expect(signup({})).rejects.toThrow('boom');
    });

    it('propagates login errors', async () => {
        client.post.mockRejectedValue(new Error('boom'));

        await expect(login({})).rejects.toThrow('boom');
    });
});
