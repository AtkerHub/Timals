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

    const [isMenuOpen, setIsMenuOpen] = useState(false);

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

    const closeMenu = () => {
        setIsMenuOpen(false);
    }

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
                            <NavLink to="/" className="layout-brand" onClick={closeMenu}>
                                Timals
                            </NavLink>
                            
                            <nav className={`layout-nav ${isMenuOpen ? 'is-open' : ''}`}>
                                <NavLink to="/dashboard" end className={getLinkClass} onClick={closeMenu}>
                                    Dashboard
                                </NavLink>
                                <NavLink to="/calendar" className={getLinkClass} onClick={closeMenu}>
                                    Calendar
                                </NavLink>
                                <NavLink to="/tracker" className={getLinkClass} onClick={closeMenu}>
                                    Tracker
                                </NavLink>
                                <NavLink to="/timer" className={getLinkClass} onClick={closeMenu}>
                                    Timer
                                </NavLink>
                                <NavLink to="/profile" className={getLinkClass} onClick={closeMenu}>
                                    Profile
                                </NavLink>
                            </nav>
                            
                            <div className="layout-actions">
                                <button
                                type="button"
                                className="layout-theme-btn"
                                onClick={toggleTheme}
                                >
                                    {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                                </button>

                                <button
                                type="button"
                                className={`layout-menu-btn ${isMenuOpen} ? 'is-open' : ''`}
                                onClick={ () => setIsMenuOpen( (prev) => !prev) }
                                aria-label="Toggle navigation menu"
                                aria-expanded={isMenuOpen}
                                >
                                    <span className="layout-menu-bar"/>
                                    <span className="layout-menu-bar"/>
                                    <span className="layout-menu-bar"/>
                                </button>
                            </div>
                        </div>
                    </header>

                    {isMenuOpen && (
                        <div
                        className="layout-backdrop"
                        onClick={closeMenu}
                        aria-hidden="true"
                        />
                    )}
                    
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