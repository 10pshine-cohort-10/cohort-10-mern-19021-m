import { Link, useNavigate } from 'react-router-dom';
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
                <Link to="/profile" className="navbar-user">{user?.name}</Link>

                <button type="button" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </header>
    );
}

export default Navbar;