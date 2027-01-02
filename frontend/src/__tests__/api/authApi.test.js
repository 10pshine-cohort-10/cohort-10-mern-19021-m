import { signup, login, getProfile, updateProfile, changePassword } from '../../api/authApi';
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

    it('gets the user profile and returns response data', async () => {
        const signal = new AbortController().signal;
        const responseData = {
            user: { name: 'Ali' },
            notesCount: 5,
        };

        client.get.mockResolvedValue({ data: responseData });

        const result = await getProfile(signal);

        expect(client.get).toHaveBeenCalledWith('/auth/me', {
            signal,
        });
        expect(result).toEqual(responseData);
    });

    it('updates the user profile and returns response data', async () => {
        const profileData = { name: 'Sara' };
        const responseData = {
            user: { name: 'Sara' },
        };

        client.patch.mockResolvedValue({ data: responseData });

        const result = await updateProfile(profileData);

        expect(client.patch).toHaveBeenCalledWith('/auth/me', profileData);
        expect(result).toEqual(responseData);
    });

    it('changes the user password and returns response data', async () => {
        const passwordData = {
            currentPassword: 'Current123',
            newPassword: 'NewPassword123',
        };
        const responseData = {
            message: 'Password changed successfully',
        };

        client.patch.mockResolvedValue({ data: responseData });

        const result = await changePassword(passwordData);

        expect(client.patch).toHaveBeenCalledWith(
            '/auth/me/password',
            passwordData
        );
        expect(result).toEqual(responseData);
    });

    it('propagates getProfile errors', async () => {
        client.get.mockRejectedValue(new Error('boom'));

        await expect(getProfile()).rejects.toThrow('boom');
    });

    it('propagates updateProfile errors', async () => {
        client.patch.mockRejectedValue(new Error('boom'));

        await expect(updateProfile({})).rejects.toThrow('boom');
    });

    it('propagates changePassword errors', async () => {
        client.patch.mockRejectedValue(new Error('boom'));

        await expect(changePassword({})).rejects.toThrow('boom');
    });
});
