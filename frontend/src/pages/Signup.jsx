import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup as signupUser } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';

function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await signupUser({ name, email, password });

            login(data.token, data.user);
            void navigate('/', { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Signup failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-card">
            <h1>Create Account</h1>
            <p>Sign up to start managing your notes.</p>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="name">Name</label>
                    <input 
                       id="name"
                       type="text"
                       value={name}
                       onChange={(e) => {
                        setName(e.target.value);
                        setError('');
                       }}
                       placeholder="Enter your name"
                       minLength={2}
                       maxLength={50}
                       autoComplete="name"
                       required
                    
                    />
                </div>
                <div>
                    <label htmlFor="email">Email</label>
                    <input 
                       id="email"
                       type="email"
                       value={email}
                       onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                       }}
                       placeholder="Enter your email"
                       autoComplete="email"
                       required
                    
                    />
                </div>
                <div>
                    <label htmlFor="password">Password</label>
                    <input 
                       id="password"
                       type="password"
                       value={password}
                       onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                       }}
                       placeholder="Create a password"
                       minLength={8}
                       maxLength={72}
                       autoComplete="new-password"
                       required
                    
                    />
                </div>

                {error && <p className="error-message">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Creating account...' : 'Sign Up'}
                </button>
            </form>

            <p>
                Already have an account? <Link to="/login">Login</Link>
            </p>

        </div>
    );
}
export default Signup;