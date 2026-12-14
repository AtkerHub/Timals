import { NavLink, Outlet } from "react-router-dom";
import { TimerProvider } from "../context/TimerContext";
import { CategoryProvider } from "../context/CategoryContext";

function Layout() {
    return (
        <>
        <CategoryProvider>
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
        </CategoryProvider>
        </>
    );
}

export default Layout;