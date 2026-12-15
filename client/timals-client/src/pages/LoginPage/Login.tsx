import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import apiClient from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const { login } = useAuth();

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault(); //preventing page from re-load / stops default browser behaviour
        setError(null);
        setIsLoading(true);

        //conversion to string
        const formData = new URLSearchParams();

        formData.append('username', email);
        formData.append('password', password);


        try {
            const response = await apiClient.post('/login', formData);
            const accessToken = response.data.access_token;  

            login(accessToken);

            navigate('/dashboard', {replace: true})
        } catch {
            setError('Cant login');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-header">
                    <h1 className="login-brand">Timals</h1>
                    <p className="login-subtitle">Log in to your account</p>
                </div>
            

            <form className="login-form" onSubmit={handleSubmit}>
                <div className="login-field">
                    <label className="login-label" htmlFor="login-email">
                        Email
                    </label>
                    <input
                    id="login-email"
                    className="login-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={ (e) => setEmail(e.target.value)}
                    required
                    />
                </div>

                <div className="login-field">
                    <label className="login-label" htmlFor="login-password">
                        Password
                    </label>
                    <input
                    id="login-password"
                    className="login-input"
                    type="password"
                    placeholder="********"
                    value={password}
                    onChange={ (e) => setPassword(e.target.value)}
                    required
                    />
                </div>

                {error && <p className="login-error">{error}</p>}

                <button 
                className="login-submit-btn"
                disabled={isLoading} 
                type="submit"
                >
                    {isLoading ? "Logging in..." : "Sign in"}
                </button>
            </form>

            <p className="login-footer">
                Don't have an account?{" "}
                <Link to="/register" className="login-link">
                    Create one
                </Link>
            </p>
            </div>
        </div>
    )

}

export default Login;
