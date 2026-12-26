import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getProfile, updateProfile, changePassword } from '../api/authApi';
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

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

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
    const initial = profile ? Array.from(profile.user.name.trim())[0]?.toUpperCase() : '';

    const passwordBytes = new TextEncoder().encode(newPassword).length;
    const lengthOk = newPassword.length >= 8 && passwordBytes <= 72;
    const differsFromCurrent = newPassword.length > 0 && newPassword !== currentPassword;
    const matches = confirmPassword.length > 0 && newPassword === confirmPassword;
    const canSubmit = currentPassword.length > 0 && lengthOk && differsFromCurrent && matches;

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

    const handleChangePassword = async (e) => {
        e.preventDefault();

        if (!canSubmit) return;

        setPasswordError('');
        setPasswordSuccess('');
        setSavingPassword(true);

        try {
            await changePassword({ currentPassword, newPassword });

            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setShowPasswords(false);
            setPasswordSuccess('Password changed successfully');
        } catch (err) {
            if (err.response?.status === 401) {
                logout();
                return;
            }

            setPasswordError(
                err.response?.data?.message ||
                'Failed to change password'
            );
        } finally {
            setSavingPassword(false);
        }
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
                                        disabled={savingName}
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

                        <section className="profile-card">
                            <h2>Change password</h2>

                            <form onSubmit={handleChangePassword}>
                                <div className="form-group">
                                    <label htmlFor="current-password">
                                        Current password
                                    </label>

                                    <input
                                        id="current-password"
                                        type={showPasswords ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        value={currentPassword}
                                        onChange={(e) => {
                                            setCurrentPassword(e.target.value);
                                            setPasswordError('');
                                            setPasswordSuccess('');
                                        }}
                                        required
                                        disabled={savingPassword}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="new-password">
                                        New password
                                    </label>

                                    <input
                                        id="new-password"
                                        type={showPasswords ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        value={newPassword}
                                        onChange={(e) => {
                                            setNewPassword(e.target.value);
                                            setPasswordError('');
                                            setPasswordSuccess('');
                                        }}
                                        minLength={8}
                                        maxLength={72}
                                        required
                                        disabled={savingPassword}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="confirm-password">
                                        Confirm new password
                                    </label>

                                    <input
                                        id="confirm-password"
                                        type={showPasswords ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            setConfirmPassword(e.target.value);
                                            setPasswordError('');
                                            setPasswordSuccess('');
                                        }}
                                        maxLength={72}
                                        required
                                        disabled={savingPassword}
                                    />
                                </div>

                                <ul className="password-rules">
                                    <li className={lengthOk ? 'is-met' : ''}>
                                        {lengthOk ? '✓' : '○'} 8–72 characters (max 72 bytes)
                                    </li>

                                    <li className={differsFromCurrent ? 'is-met' : ''}>
                                        {differsFromCurrent ? '✓' : '○'} Different from current password
                                    </li>

                                    <li className={matches ? 'is-met' : ''}>
                                        {matches ? '✓' : '○'} Passwords match
                                    </li>
                                </ul>

                                <label className="checkbox-row">
                                    <input
                                        type="checkbox"
                                        checked={showPasswords}
                                        onChange={(e) => setShowPasswords(e.target.checked)}
                                    />
                                    Show passwords
                                </label>

                                {passwordError && (
                                    <p className="error-message" role="alert">
                                        {passwordError}
                                    </p>
                                )}

                                {passwordSuccess && (
                                    <p className="success-message" role="status">
                                        {passwordSuccess}
                                    </p>
                                )}

                                <div className="form-actions">
                                    <button
                                        type="submit"
                                        disabled={savingPassword || !canSubmit}
                                    >
                                        {savingPassword ? 'Updating...' : 'Update password'}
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