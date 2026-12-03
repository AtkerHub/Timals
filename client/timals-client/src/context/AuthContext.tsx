import { useState, type ReactNode, createContext, use} from "react";

export interface AuthContextType {
    isAuthenticated: boolean;
    login: (token: string) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider( {children}: {children: ReactNode} ) {
    const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

    const login = (token: string) => {
        localStorage.setItem('token', token);
        setIsAuthenticated(true)
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
    };

    return <AuthContext value={{isAuthenticated, login, logout}}>{children}</AuthContext>
};


export function useAuth() {
    const context = use(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider')
    }

    return context;
}