import { useEffect, useState } from "react";
import apiClient from "../../api/axios";
import { useAuth } from "../../context/AuthContext"; 
import type { User } from "../../types/models"; 
import "./ProfilePage.css";

function ProfilePage() {
    const { logout } = useAuth();

    const [user, setUser] = useState<User | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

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
                <div className="profile-info-list">
                    <div className="profile-info-row">
                        <span className="profile-info-label">Username</span>
                        <span className="profile-info-value">{user?.username ?? '—'}</span>
                    </div>

                    {user?.first_name && (
                        <div className="profile-info-row">
                            <span className="profile-info-label">First name</span>
                            <span className="profile-info-value">{user.first_name}</span>
                        </div>
                    )}

                    <div className="profile-info-row">
                        <span className="profile-info-label">Email</span>
                        <span className="profile-info-value">{user?.email ?? '—'}</span>
                    </div>
                </div>

                <div className="profile-actions">
                    <button
                        type="button"
                        className="profile-logout-btn"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </div>
            </section>
        </div>
    );
}

export default ProfilePage;