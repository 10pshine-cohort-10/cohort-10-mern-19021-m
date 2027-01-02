import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AuthProvider } from '../../context/AuthProvider';
import { useAuth } from '../../hooks/useAuth';

function Consumer() {
    const { user, token, login, logout, updateUser } = useAuth();

    return (
        <div>
            <p>User: {user ? user.name : 'none'}</p>
            <p>Token: {token ?? 'none'}</p>

            <button
                type="button"
                onClick={() => login('t1', { name: 'Ali' })}
            >
                Login
            </button>

            <button type="button" onClick={logout}>
                Logout
            </button>

            <button
                type="button"
                onClick={() => updateUser({ name: 'Sara' })}
            >
                Update user
            </button>
        </div>
    );
}

function renderProvider() {
    return render(
        <AuthProvider>
            <Consumer />
        </AuthProvider>
    );
}

describe('AuthProvider', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('initially provides null user and token', () => {
        renderProvider();

        expect(screen.getByText('User: none')).toBeInTheDocument();
        expect(screen.getByText('Token: none')).toBeInTheDocument();
    });

    it('restores the saved session from localStorage', () => {
        localStorage.setItem('token', 'abc');
        localStorage.setItem('user', JSON.stringify({ name: 'Ali' }));

        renderProvider();

        expect(screen.getByText('User: Ali')).toBeInTheDocument();
        expect(screen.getByText('Token: abc')).toBeInTheDocument();
    });

    it('updates user and token when login is called', async () => {
        const actor = userEvent.setup();

        renderProvider();

        await actor.click(
            screen.getByRole('button', { name: 'Login' })
        );

        expect(screen.getByText('User: Ali')).toBeInTheDocument();
        expect(screen.getByText('Token: t1')).toBeInTheDocument();

        expect(localStorage.getItem('token')).toBe('t1');
        expect(JSON.parse(localStorage.getItem('user'))).toEqual({
            name: 'Ali',
        });
    });

    it('clears user, token and localStorage when logout is called', async () => {
        const actor = userEvent.setup();

        localStorage.setItem('token', 'abc');
        localStorage.setItem('user', JSON.stringify({ name: 'Ali' }));

        renderProvider();

        await actor.click(
            screen.getByRole('button', { name: 'Logout' })
        );

        expect(screen.getByText('User: none')).toBeInTheDocument();
        expect(screen.getByText('Token: none')).toBeInTheDocument();

        expect(localStorage.getItem('token')).toBeNull();
        expect(localStorage.getItem('user')).toBeNull();
    });

    it('clears invalid saved user data and reports the parsing error', () => {
        localStorage.setItem('token', 'abc');
        localStorage.setItem('user', '{bad');

        const consoleSpy = jest
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        renderProvider();

        expect(screen.getByText('User: none')).toBeInTheDocument();
        expect(screen.getByText('Token: none')).toBeInTheDocument();

        expect(localStorage.getItem('token')).toBeNull();
        expect(localStorage.getItem('user')).toBeNull();

        expect(consoleSpy).toHaveBeenCalled();
    });

    it('handles localStorage read failures', () => {
        const consoleSpy = jest
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('Storage read failed');
        });

        renderProvider();

        expect(screen.getByText('User: none')).toBeInTheDocument();
        expect(screen.getByText('Token: none')).toBeInTheDocument();

        expect(consoleSpy).toHaveBeenCalledTimes(2);
    });

    it('clears user and token state when localStorage removal fails', async () => {
        localStorage.setItem('token', 'abc');
        localStorage.setItem('user', JSON.stringify({ name: 'Ali' }));

        const actor = userEvent.setup();

        renderProvider();

        const consoleSpy = jest
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
            throw new Error('Storage removal failed');
        });

        await actor.click(
            screen.getByRole('button', { name: 'Logout' })
        );

        expect(screen.getByText('User: none')).toBeInTheDocument();
        expect(screen.getByText('Token: none')).toBeInTheDocument();

        expect(consoleSpy).toHaveBeenCalledTimes(2);
    });

    it('updates the user and localStorage without changing the token', async () => {
        const actor = userEvent.setup();

        localStorage.setItem('token', 'abc');
        localStorage.setItem('user', JSON.stringify({ name: 'Ali' }));

        renderProvider();

        await actor.click(
            screen.getByRole('button', { name: 'Update user' })
        );

        expect(screen.getByText('User: Sara')).toBeInTheDocument();
        expect(screen.getByText('Token: abc')).toBeInTheDocument();

        expect(JSON.parse(localStorage.getItem('user'))).toEqual({
            name: 'Sara',
        });
        expect(localStorage.getItem('token')).toBe('abc');
    });

    it('updates the user state when localStorage update fails', async () => {
        const actor = userEvent.setup();

        renderProvider();

        const consoleSpy = jest
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage update failed');
        });

        await actor.click(
            screen.getByRole('button', { name: 'Update user' })
        );

        expect(screen.getByText('User: Sara')).toBeInTheDocument();
        expect(consoleSpy).toHaveBeenCalledTimes(1);
    });
});
