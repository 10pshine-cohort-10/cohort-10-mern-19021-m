import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import AuthContext from '../../context/authContext';
import Signup from '../../pages/Signup';
import { signup as signupUser } from '../../api/authApi';

jest.mock('../../api/authApi', () => ({
    signup: jest.fn(),
}));

const renderSignup = () => {
    const authLogin = jest.fn();

    render(
        <AuthContext.Provider value={{ login: authLogin }}>
            <MemoryRouter initialEntries={['/signup']}>
                <Routes>
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/" element={<p>Home page</p>} />
                    <Route path="/login" element={<p>Login page</p>} />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );

    return { authLogin };
};

const fillAndSubmit = async (actor) => {
    await actor.type(screen.getByLabelText('Name'), 'Ali');
    await actor.type(screen.getByLabelText('Email'), 'a@b.com');
    await actor.type(screen.getByLabelText('Password'), 'secret123');
    await actor.click(screen.getByRole('button', { name: 'Sign Up' }));
};

beforeEach(() => {
    jest.clearAllMocks();
});

describe('Signup', () => {
    it('renders the Create Account heading and Login link', () => {
        renderSignup();

        expect(
            screen.getByRole('heading', { name: 'Create Account' })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', { name: 'Login' })
        ).toHaveAttribute('href', '/login');
    });

    it('renders the correct name and password length constraints', () => {
        renderSignup();

        const nameInput = screen.getByLabelText('Name');
        const passwordInput = screen.getByLabelText('Password');

        expect(nameInput).toHaveAttribute('minlength', '2');
        expect(nameInput).toHaveAttribute('maxlength', '50');

        expect(passwordInput).toHaveAttribute('minlength', '8');
        expect(passwordInput).toHaveAttribute('maxlength', '72');
    });

    it('signs up successfully and navigates to the home page', async () => {
        const actor = userEvent.setup();
        const { authLogin } = renderSignup();

        signupUser.mockResolvedValue({
            token: 't1',
            user: { name: 'Ali' },
        });

        await fillAndSubmit(actor);

        expect(signupUser).toHaveBeenCalledWith({
            name: 'Ali',
            email: 'a@b.com',
            password: 'secret123',
        });

        expect(authLogin).toHaveBeenCalledWith(
            't1',
            { name: 'Ali' }
        );

        expect(await screen.findByText('Home page')).toBeInTheDocument();
    });

    it('shows a pending state while the signup request is processing', async () => {
        const actor = userEvent.setup();

        renderSignup();

        let resolveSignup;

        signupUser.mockReturnValue(
            new Promise((resolve) => {
                resolveSignup = resolve;
            })
        );

        await fillAndSubmit(actor);

        expect(
            screen.getByRole('button', { name: 'Creating account...' })
        ).toBeDisabled();

        resolveSignup({
            token: 't1',
            user: { name: 'Ali' },
        });

        expect(await screen.findByText('Home page')).toBeInTheDocument();
    });

    it('displays the server error message and enables the Sign Up button again', async () => {
        const actor = userEvent.setup();

        renderSignup();

        signupUser.mockRejectedValue({
            response: {
                data: {
                    message: 'Email already registered',
                },
            },
        });

        await fillAndSubmit(actor);

        expect(
            await screen.findByText('Email already registered')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', { name: 'Sign Up' })
        ).toBeEnabled();
    });

    it('displays a generic error message when the signup request fails', async () => {
        const actor = userEvent.setup();

        renderSignup();

        signupUser.mockRejectedValue(new Error('network'));

        await fillAndSubmit(actor);

        expect(
            await screen.findByText('Signup failed. Please try again.')
        ).toBeInTheDocument();
    });

    it('clears the error message when the user changes the name input', async () => {
        const actor = userEvent.setup();

        renderSignup();

        signupUser.mockRejectedValue(new Error('network'));

        await fillAndSubmit(actor);

        expect(
            await screen.findByText('Signup failed. Please try again.')
        ).toBeInTheDocument();

        await actor.type(screen.getByLabelText('Name'), 'x');

        expect(
            screen.queryByText('Signup failed. Please try again.')
        ).not.toBeInTheDocument();
    });
});
