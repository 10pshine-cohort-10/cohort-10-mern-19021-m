import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AuthContext from '../../context/authContext';
import ProtectedRoute from '../../components/ProtectedRoute';

const renderRoute = (token) =>
    render(
        <AuthContext.Provider value={{ token }}>
            <MemoryRouter initialEntries={['/notes']}>
                <Routes>
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/notes"
                            element={<p>Secret notes</p>}
                        />
                    </Route>

                    <Route
                        path="/login"
                        element={<p>Login page</p>}
                    />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );

describe('ProtectedRoute', () => {
    it('redirects unauthenticated users to login', () => {
        renderRoute(null);

        expect(screen.getByText('Login page')).toBeInTheDocument();
        expect(screen.queryByText('Secret notes')).not.toBeInTheDocument();
    });

    it('renders protected content for authenticated users', () => {
        renderRoute('abc');

        expect(screen.getByText('Secret notes')).toBeInTheDocument();
        expect(screen.queryByText('Login page')).not.toBeInTheDocument();
    });
});