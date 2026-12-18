import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import AuthContext from '../../context/authContext';
import Login from '../../pages/Login';
import { login as loginUser } from '../../api/authApi';

jest.mock('../../api/authApi', () => ({
    login: jest.fn(),
}));

const renderLogin = () => {
    const authLogin = jest.fn();

    const view = render(
        <AuthContext.Provider value={{ login: authLogin }}>
            <MemoryRouter initialEntries={['/login']}>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<p>Home page</p>} />
                    <Route path="/signup" element={<p>Signup page</p>} />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );

    return { authLogin, ...view };
};

const fillAndSubmit = async (actor) => {
    await actor.type(screen.getByLabelText('Email'), 'a@b.com');
    await actor.type(screen.getByLabelText('Password'), 'secret123');
    await actor.click(screen.getByRole('button', { name: 'Login' }));
};

beforeEach(() => {
    jest.clearAllMocks();
});

describe('Login', () => {
    it('renders the Login heading and Sign up link', () => {
        renderLogin();

        expect(
            screen.getByRole('heading', { name: 'Login' })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', { name: 'Sign up' })
        ).toHaveAttribute('href', '/signup');
    });

    it('logs in successfully and navigates to the home page', async () => {
        const actor = userEvent.setup();
        const { authLogin } = renderLogin();

        loginUser.mockResolvedValue({
            token: 't1',
            user: { name: 'Ali' },
        });

        await fillAndSubmit(actor);

        expect(loginUser).toHaveBeenCalledWith(
            {
                email: 'a@b.com',
                password: 'secret123',
            },
            expect.any(AbortSignal)
        );

        expect(authLogin).toHaveBeenCalledWith(
            't1',
            { name: 'Ali' }
        );

        expect(await screen.findByText('Home page')).toBeInTheDocument();
    });

    it('shows a pending state while the login request is processing', async () => {
        const actor = userEvent.setup();

        renderLogin();

        let resolveLogin;

        loginUser.mockReturnValue(
            new Promise((resolve) => {
                resolveLogin = resolve;
            })
        );

        await fillAndSubmit(actor);

        expect(
            screen.getByRole('button', { name: 'Logging in...' })
        ).toBeDisabled();

        resolveLogin({
            token: 't',
            user: {},
        });

        expect(await screen.findByText('Home page')).toBeInTheDocument();
    });

    it('displays the server error message and enables the Login button again', async () => {
        const actor = userEvent.setup();

        renderLogin();

        loginUser.mockRejectedValue({
            response: {
                data: {
                    message: 'Invalid credentials',
                },
            },
        });

        await fillAndSubmit(actor);

        expect(
            await screen.findByText('Invalid credentials')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', { name: 'Login' })
        ).toBeEnabled();
    });

    it('displays a generic error message when the login request fails', async () => {
        const actor = userEvent.setup();

        renderLogin();

        loginUser.mockRejectedValue(new Error('network'));

        await fillAndSubmit(actor);

        expect(
            await screen.findByText(
                'Login failed. Please check your email and password.'
            )
        ).toBeInTheDocument();
    });

    it('clears the error message when the user changes the email input', async () => {
        const actor = userEvent.setup();

        renderLogin();

        loginUser.mockRejectedValue(new Error('network'));

        await fillAndSubmit(actor);

        expect(
            await screen.findByText(
                'Login failed. Please check your email and password.'
            )
        ).toBeInTheDocument();

        await actor.type(screen.getByLabelText('Email'), 'x');

        expect(
            screen.queryByText(
                'Login failed. Please check your email and password.'
            )
        ).not.toBeInTheDocument();
    });

    it('does not display an error when the login request is cancelled', async () => {
        const actor = userEvent.setup();

        renderLogin();

        loginUser.mockRejectedValue({
            code: 'ERR_CANCELED',
        });

        await fillAndSubmit(actor);

        expect(
            screen.queryByText(/Login failed/)
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole('button', { name: 'Login' })
        ).toBeEnabled();
    });

    it('aborts the login request when the component unmounts', async () => {
        const actor = userEvent.setup();

        const { unmount } = renderLogin();

        loginUser.mockReturnValue(new Promise(() => {}));

        await fillAndSubmit(actor);

        const signal = loginUser.mock.calls[0][1];

        expect(signal.aborted).toBe(false);

        unmount();

        expect(signal.aborted).toBe(true);
    });
});
