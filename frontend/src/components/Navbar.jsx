import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
      logout();
      void navigate('/login');
    };

    return(
        <header className="navbar">
            <span className="navbar-brand">Notes App</span>

            <div className="navbar-actions">
                <span>{user?.name}</span>

                <button type="button" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </header>
    );
}

export default Navbar;