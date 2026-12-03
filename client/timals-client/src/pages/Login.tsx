import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";

import apiClient from "../api/axios";
import { useAuth } from "../context/AuthContext";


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
        <div>
            <form onSubmit={handleSubmit}>
                <input
                type="email"
                value={email}
                onChange={ (e) => setEmail(e.target.value)}
                required
                />

                <input
                type="password"
                value={password}
                onChange={ (e) => setPassword(e.target.value)}
                required
                />

                <button disabled={isLoading} type="submit">
                    {isLoading ? "Loading..." : "Submit"}
                </button>

                {error && <p>{error}</p>}
            </form>
        </div>
    )

}

export default Login;
