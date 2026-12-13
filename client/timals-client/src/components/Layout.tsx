import { NavLink, Outlet } from "react-router-dom";

function Layout() {
    return (
        <>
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
        </>
    );
}

export default Layout;