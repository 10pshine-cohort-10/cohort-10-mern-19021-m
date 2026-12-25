import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getProfile, updateProfile } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';

function Profile() {
    const { logout, updateUser } = useAuth();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);
    const [sessionExpired, setSessionExpired] = useState(false);

    const [name, setName] = useState('');
    const [savingName, setSavingName] = useState(false);
    const [nameError, setNameError] = useState('');
    const [nameSuccess, setNameSuccess] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const loadProfile = async () => {
            setLoading(true);
            setLoadError('');

            try {
                const data = await getProfile(controller.signal);

                setProfile(data);
                setName(data.user.name);
            } catch (err) {
                if (
                    err.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                if (err.response?.status === 401) {
                    setSessionExpired(true);
                    return;
                }

                setLoadError(
                    err.response?.data?.message ||
                    'Failed to load profile'
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        void loadProfile();

        return () => controller.abort();
    }, [reloadKey]);

    useEffect(() => {
        if (sessionExpired) {
            logout();
        }
    }, [sessionExpired, logout]);

    const handleSaveName = async (e) => {
        e.preventDefault();

        setNameError('');
        setNameSuccess('');

        const trimmedName = name.trim();

        if (trimmedName.length < 2 || trimmedName.length > 50) {
            setNameError('Name must be between 2 and 50 characters');
            return;
        }

        setSavingName(true);

        try {
            const data = await updateProfile({ name: trimmedName });

            updateUser(data.user);
            setProfile((prev) => ({
                ...prev,
                user: data.user,
            }));
            setName(data.user.name);
            setNameSuccess('Name updated successfully');
        } catch (err) {
            if (err.response?.status === 401) {
                logout();
                return;
            }

            setNameError(
                err.response?.data?.message ||
                'Failed to update name'
            );
        } finally {
            setSavingName(false);
        }
    };

    const handleLogout = () => {
        logout();
        void navigate('/login');
    };

    return (
        <>
            <Navbar />

            <main className="page">
                <header>
                    <h1>My Profile</h1>
                    <Link to="/">Back to notes</Link>
                </header>

                {loading ? (
                    <p>Loading profile...</p>
                ) : loadError ? (
                    <>
                        <p role="alert">{loadError}</p>

                        <button
                            type="button"
                            onClick={() => setReloadKey((key) => key + 1)}
                        >
                            Retry
                        </button>
                    </>
                ) : profile ? (
                    <section aria-label="Profile details">
                        <div>
                            <h2>Account Details</h2>

                            <p>
                                <strong>Name:</strong> {profile.user.name}
                            </p>

                            <p>
                                <strong>Email:</strong> {profile.user.email}
                            </p>

                            <p>
                                <strong>Notes:</strong> {profile.notesCount}
                            </p>
                        </div>

                        <form onSubmit={handleSaveName}>
                            <h2>Edit Name</h2>

                            <label htmlFor="profile-name">Name</label>

                            <input
                                id="profile-name"
                                type="text"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setNameError('');
                                    setNameSuccess('');
                                }}
                                minLength={2}
                                maxLength={50}
                                required
                            />

                            {nameError && (
                                <p className="error-message" role="alert">
                                    {nameError}
                                </p>
                            )}

                            {nameSuccess && (
                                <p role="status">{nameSuccess}</p>
                            )}

                            <button
                                type="submit"
                                disabled={savingName}
                            >
                                {savingName ? 'Saving...' : 'Save Changes'}
                            </button>

                            <button
                                type="button"
                                disabled={savingName}
                                onClick={() => {
                                    setName(profile.user.name);
                                    setNameError('');
                                    setNameSuccess('');
                                }}
                            >
                                Cancel
                            </button>
                        </form>

                        <button type="button" onClick={handleLogout}>
                            Logout
                        </button>
                    </section>
                ) : null}
            </main>
        </>
    );
}

export default Profile;
