import { NavLink, Outlet } from "react-router-dom";
import { TimerProvider } from "../../context/TimerContext";
import { CategoryProvider } from "../../context/CategoryContext";
import "./Layout.css";
import { useEffect, useState } from "react";

function Layout() {
    const [theme, setTheme] = useState<'dark' | 'light'>( () => {
        const saved = localStorage.getItem('theme');
        return saved === 'light' ? 'light' : 'dark';
    });

    useEffect( () => {
        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme( (prev) => (prev) === 'dark' ? 'light' : 'dark');
    };

    const getLinkClass = ( {isActive}: {isActive: boolean}) => {
        return isActive ? 'layout-link is-active' : 'layout-link';
    };

    return (
        <>
        <CategoryProvider>
            <TimerProvider>
                <div className="layout">
                    <header className="layout-header">
                        <div className="layout-header-inner">
                            <NavLink to="/" className="layout-brand">
                                Timals
                            </NavLink>
                            
                            <nav className="layout-nav">
                                <NavLink to="/dashboard" end className={getLinkClass}>Dashboard</NavLink>
                                <NavLink to="/calendar" className={getLinkClass}>Calendar</NavLink>
                                <NavLink to="/tracker" className={getLinkClass}>Tracker</NavLink>
                                <NavLink to="/timer" className={getLinkClass}>Timer</NavLink>
                                <NavLink to="/profile" className={getLinkClass}>Profile</NavLink>
                            </nav>
                            
                            <div className="layout-actions">
                                <button
                                type="button"
                                className="layout-theme-btn"
                                onClick={toggleTheme}
                                >
                                    {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                                </button>
                            </div>
                        </div>
                    </header>
                    
                    <main className="layout-main">
                        <Outlet />
                    </main>
                </div>
            </TimerProvider>
        </CategoryProvider>
        </>
    );
}

export default Layout;