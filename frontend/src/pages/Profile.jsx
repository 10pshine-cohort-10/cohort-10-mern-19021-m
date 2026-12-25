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

    const hasChanges = profile && name.trim() !== profile.user.name;
    const initial = profile?.user.name.trim().charAt(0).toUpperCase();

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

    const handleCancel = () => {
        if (hasChanges && !window.confirm('Discard unsaved changes?')) {
            return;
        }

        setName(profile.user.name);
        setNameError('');
        setNameSuccess('');
    };

    const handleLogout = () => {
        logout();
        void navigate('/login');
    };

    return (
        <>
            <Navbar />

            <main className="page profile-page">
                <Link to="/" className="back-link">Back to notes</Link>

                <h1>My Profile</h1>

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
                    <>
                        <section className="profile-card profile-header">
                            <div className="profile-avatar" aria-hidden="true">
                                {initial}
                            </div>

                            <div className="profile-summary">
                                <h2>{profile.user.name}</h2>
                                <p>{profile.user.email}</p>
                            </div>

                            <div className="profile-stat">
                                <strong>{profile.notesCount}</strong>
                                <span>Notes</span>
                            </div>
                        </section>

                        <section className="profile-card">
                            <h2>Edit name</h2>

                            <form onSubmit={handleSaveName}>
                                <div className="form-group">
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

                                    <small className="field-hint">
                                        2–50 characters
                                    </small>
                                </div>

                                {nameError && (
                                    <p className="error-message" role="alert">
                                        {nameError}
                                    </p>
                                )}

                                {nameSuccess && (
                                    <p className="success-message" role="status">
                                        {nameSuccess}
                                    </p>
                                )}

                                <div className="form-actions">
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        disabled={savingName}
                                        onClick={handleCancel}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={savingName || !hasChanges}
                                    >
                                        {savingName ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </section>

                        <div className="profile-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </div>
                    </>
                ) : null}
            </main>
        </>
    );
}

export default Profile;