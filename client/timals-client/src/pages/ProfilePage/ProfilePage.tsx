import { useEffect, useState, type SyntheticEvent } from "react";
import apiClient from "../../api/axios";
import { useAuth } from "../../context/AuthContext"; 
import type { User } from "../../types/models"; 
import "./ProfilePage.css";

function ProfilePage() {
    const { logout } = useAuth();

    const [user, setUser] = useState<User | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isEditing, setIsEditing] = useState(false);
    const [username, setUsername] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    useEffect( () => {
        const fetchUser = async () => {
            try {
                const response = await apiClient.get<User>('/users/me');
                setUser(response.data);
            } catch {
                setError('Cant fetch user profile');
            } finally {
                setIsLoading(false);
            }
        };

        fetchUser();
    }, []);

    const startEditing = () => {
        if (!user) return;
        setUsername(user.username);
        setFirstName(user.first_name ?? '');
        setLastName(user.last_name ?? '');
        setNewPassword('');
        setConfirmPassword('');
        setSaveError(null);
        setSaveSuccess(null);
        setIsEditing(true);
    };

    const cancelEditing = () => {
        setIsEditing(false);
        setSaveError(null);
        setNewPassword('');
        setConfirmPassword('');
    }

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setSaveError(null);
        setSaveSuccess(null);

        if (!username.trim()) {
            setSaveError('Username cannot be empty');
            return;
        }

        if (newPassword) {
            if (newPassword.length < 8 || newPassword.length > 72) {
                setSaveError('Password must be between 8 and 72 characters');
                return;
            }
            if (newPassword !== confirmPassword) {
                setSaveError('Passwords do not match');
                return;
            }
        }

        setIsSaving(true);

        try {
            const payload: Record<string, string | null> = {
                username: username.trim(),
                first_name: firstName.trim() || null,
                last_name: lastName.trim() || null,
            };

            if (newPassword) {
                payload.new_password = newPassword;
            }

            const response = await apiClient.patch<User>('/users/me', payload);
            setUser(response.data);
            setIsEditing(false);
            setNewPassword('');
            setConfirmPassword('');
            setSaveSuccess('Profile updated successfully');
        } catch {
            setSaveError('Cant update profile');
        } finally {
            setIsSaving(false);
        }
    }

    const handleDeleteAccount = async () => {
        if (deleteConfirmText !== 'DELETE') return;

        setIsDeleting(true);
        setDeleteError(null);

        try {
            await apiClient.delete('users/me');
            logout();
        } catch {
            setDeleteError('Cant delete account');
            setIsDeleting(false);
        }
    }

    if (isLoading) {
        return <p className="profile-status">Loading profile...</p>;
    }

    if (error) {
        return <p className="profile-error">{error}</p>;
    }

    return (
        <div className="profile-page">
            <header className="profile-header">
                <h1 className="profile-title">Profile</h1>
                <p className="profile-subtitle">Account details and session</p>
            </header>

            <section className="profile-card">
                {saveSuccess && <p className="profile-success">{saveSuccess}</p>}

                {isEditing ? (
                    <form className="profile-form" onSubmit={handleSubmit}>
                        <div className="profile-form-grid">
                            <div className="profile-field is-full">
                                <label className="profile-label" htmlFor="profile-username">
                                    Username
                                </label>
                                <input
                                id="profile-username"
                                className="profile-input"
                                type="text"
                                value={username}
                                onChange={ (e) => setUsername(e.target.value)}
                                required
                                />
                            </div>

                            <div className="profile-field">
                                <label className="profile-label" htmlFor="profile-first-name">
                                    First name
                                </label>
                                <input
                                id="profile-first-name"
                                className="profile-input"
                                type="text"
                                placeholder="Optional"
                                value={firstName}
                                onChange={ (e) => setFirstName(e.target.value)}
                                />
                            </div>

                            <div className="profile-field">
                                <label className="profile-label" htmlFor="profile-last-name">
                                    Last name
                                </label>
                                <input
                                id="profile-last-name"
                                className="profile-input"
                                type="text"
                                placeholder="Optional"
                                value={lastName}
                                onChange={ (e) => setLastName(e.target.value)}
                                />
                            </div>

                            <div className="profile-field">
                                <label className="profile-label" htmlFor="profile-new-password">
                                    New password
                                </label>
                                <input
                                id="profile-new-password"
                                className="profile-input"
                                type="password"
                                placeholder="Leave blank to keep current"
                                value={newPassword}
                                onChange={ (e) => setNewPassword(e.target.value)}
                                />
                                <span className="profile-hint">8-72 characters</span>
                            </div>

                            <div className="profile-field">
                                <label className="profile-label" htmlFor="profile-confirm-password">
                                    Confirm new password
                                </label>
                                <input
                                id="profile-confirm-password"
                                className="profile-input"
                                type="password"
                                placeholder="Repeat new password"
                                value={confirmPassword}
                                onChange={ (e) => setConfirmPassword(e.target.value)}
                                disabled={!newPassword}
                                />
                            </div>
                        </div>

                        {saveError && <p className="profile-error">{saveError}</p>}

                        <div className="profile-form-actions">
                            <button
                            type="submit"
                            className="profile-save-btn"
                            disabled={isSaving}
                            >
                                {isSaving ? 'Saving...' : 'Save changes'}
                            </button>

                            <button
                            type="button"
                            className="profile-cancel-btn"
                            onClick={cancelEditing}
                            disabled={isSaving}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                    <div className="profile-info-list">
                        <div className="profile-info-row">
                            <span className="profile-info-label">Username</span>
                            <span className="profile-info-value">{user?.username ?? '-'}</span>
                        </div>


                        <div className="profile-info-row">
                            <span className="profile-info-label">First name</span>
                            <span className="profile-info-value">{user?.first_name || '-'}</span>
                        </div>

                        <div className="profile-info-row">
                            <span className="profile-info-label">Last name</span>
                            <span className="profile-info-value">{user?.last_name || '-'}</span>
                        </div>
                    

                        <div className="profile-info-row">
                            <span className="profile-info-label">Email</span>
                            <span className="profile-info-value">{user?.email ?? '-'}</span>
                        </div>
                    </div>

                    <div className="profile-actions">
                        <button
                        type="button"
                        className="profile-edit-btn"
                        onClick={startEditing}
                        >
                            Edit profile
                        </button>
                        <button
                        type="button"
                        className="profile-logout-btn"
                        onClick={logout}
                        >
                            Logout
                        </button>
                    </div>
                    </>
                )}
            </section>

            <section className="profile-card profile-danger-card">
                <div className="profile-danger-header">
                    <h2 className="profile-danger-title">Danger Zone</h2>
                    <p className="profile-danger">
                        Permanently delete your account along with all your data. This action cannot be undone.
                    </p>
                </div>

                {!showDeleteConfirm ? (
                    <div className="profile-danger-actions">
                        <button
                        type="button"
                        className="profile-logout-btn"
                        onClick={ () => {
                            setShowDeleteConfirm(true);
                            setDeleteConfirmText('');
                            setDeleteError(null);
                        }}
                        >
                            Delete Account
                        </button>
                    </div>
                ) : (
                    <div className="profile-danger-confirm">
                        <label className="profile-danger-prompt" htmlFor="delete-confirm-input">
                            Type <strong>DELETE</strong> to confirm account deletion:
                        </label>
                        <input
                        id="delete-confirm-input"
                        className="profile-input"
                        type="text"
                        placeholder="DELETE"
                        value={deleteConfirmText}
                        onChange={ (e) => setDeleteConfirmText(e.target.value)}
                        disabled={isDeleting}
                        />

                        {deleteError && <p className="profile-error">{deleteError}</p>}

                        <div className="profile-danger-actions">
                            <button
                            type="button"
                            className="profile-delete-solid-btn"
                            disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                            onClick={handleDeleteAccount}
                            >
                                {isDeleting ? 'Deleting...' : 'Permanently delete'}
                            </button>

                            <button
                            type="button"
                            className="profile-cancel-btn"
                            disabled={isDeleting}
                            onClick={ () => {
                                setShowDeleteConfirm(false);
                                setDeleteConfirmText('');
                                setDeleteError(null);
                            }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}

export default ProfilePage;