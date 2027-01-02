import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AuthContext from '../../context/authContext';
import Navbar from '../../components/Navbar';

const renderNavbar = (authValue) =>
    render(
        <AuthContext.Provider value={authValue}>
            <MemoryRouter initialEntries={['/']}>
                <Routes>
                    <Route path="/" element={<Navbar />} />
                    <Route
                        path="/login"
                        element={<p>Login page</p>}
                    />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );

describe('Navbar', () => {
    it('displays the authenticated user name', () => {
        renderNavbar({
            user: { name: 'Ali' },
            logout: jest.fn(),
        });

        expect(screen.getByText('Ali')).toBeInTheDocument();
    });

    it('renders without crashing when user is null', () => {
        renderNavbar({
            user: null,
            logout: jest.fn(),
        });

        expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    });

    it('calls logout and redirects to login when Logout is clicked', async () => {
        const logout = jest.fn();

        renderNavbar({
            user: { name: 'Ali' },
            logout,
        });

        const actor = userEvent.setup();

        await actor.click(screen.getByRole('button', { name: 'Logout' }));

        expect(logout).toHaveBeenCalledTimes(1);
        expect(screen.getByText('Login page')).toBeInTheDocument();
    });

    it('links the authenticated user name to the profile page', () => {
        renderNavbar({
            user: { name: 'Ali' },
            logout: jest.fn(),
        });

        expect(
            screen.getByRole('link', { name: 'Ali' })
        ).toHaveAttribute('href', '/profile');
    });
});
