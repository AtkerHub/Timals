import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../../api/axios";
import "./Login.css";

function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setError(null);

        if (!username.trim()) {
            setError('Username cannot be empty');
            return;
        }

        if (password.length < 8 || password.length > 72) {
            setError('Password must be between 8 and 72 characters');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setIsLoading(true);

        try {
            await apiClient.post('/users/', {
                username: username.trim(),
                email: email.trim(),
                password,
                first_name: firstName.trim() || null,
                last_name: lastName.trim() || null,
            });

            navigate('/login', { replace: true });
        } catch {
            setError('Cant create account. Email might already be in use.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card is-wide">
                <div className="login-header">
                    <h1 className="login-brand">Timals</h1>
                    <p className="login-subtitle">Create your account</p>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="login-field">
                        <label className="login-label" htmlFor="reg-username">
                            Username
                        </label>
                        <input
                        id="reg-username"
                        className="login-input"
                        type="text"
                        placeholder="johndoe"
                        value={username}
                        onChange={ (e) => setUsername(e.target.value)}
                        required
                        />
                    </div>

                    <div className="login-field">
                        <label className="login-label" htmlFor="reg-email">
                            Email
                        </label>
                        <input
                        id="reg-email"
                        className="login-input"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={ (e) => setEmail(e.target.value)}
                        required
                        />
                    </div>

                    <div className="login-form-row">
                        <div className="login-field">
                            <label className="login-label" htmlFor="reg-first-name">
                                First name
                            </label>
                            <input
                            id="reg-first-name"
                            className="login-input"
                            type="text"
                            placeholder="Optional"
                            value={firstName}
                            onChange={ (e) => setFirstName(e.target.value)}
                            />
                        </div>

                        <div className="login-field">
                            <label className="login-label" htmlFor="reg-last-name">
                                Last name
                            </label>
                            <input
                            id="reg-last-name"
                            className="login-input"
                            type="text"
                            placeholder="Optional"
                            value={lastName}
                            onChange={ (e) => setLastName(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="login-field">
                        <label className="login-label" htmlFor="reg-password">
                            Password
                        </label>
                        <input
                        id="reg-password"
                        className="login-input"
                        type="password"
                        placeholder="*******"
                        value={password}
                        onChange={ (e) => setPassword(e.target.value)}
                        required
                        />
                        <span className="login-hint">8 - 72 characters</span>
                    </div>

                    <div className="login-field">
                        <label className="login-label" htmlFor="reg-confirm-password">
                            Confirm password
                        </label>
                        <input
                        id="reg-confirm-password"
                        className="login-input"
                        type="password"
                        placeholder="Repeat password"
                        value={confirmPassword}
                        onChange={ (e) => setConfirmPassword(e.target.value)}
                        required
                        />
                    </div>

                    {error && <p className="login-error">{error}</p>}

                    <button
                        className="login-submit-btn"
                        disabled={isLoading}
                        type="submit"
                    >
                        {isLoading ? "Creating account..." : "Create account"}
                    </button>
                </form>

                <p className="login-footer">
                    Already have an account?{" "}
                    <Link to="/login" className="login-link">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Register;