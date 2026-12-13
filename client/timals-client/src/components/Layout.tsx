import { NavLink, Outlet } from "react-router-dom";
import { TimerProvider } from "../context/TimerContext";

function Layout() {
    return (
        <>
        <TimerProvider>
            <nav>
                <NavLink to="/dashboard">
                    Home
                </NavLink>
                <NavLink to="/calendar">
                    Calendar
                </NavLink>
                <NavLink to="/tracker">
                    Tracker
                </NavLink>
                <NavLink to="/timer">
                    Timer
                </NavLink>
                <NavLink to="/profile">
                    Profile
                </NavLink>
            </nav>
            <main><Outlet/></main>
        </TimerProvider>
        </>
    );
}

export default Layout;