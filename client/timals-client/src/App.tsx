// Library imports
import { BrowserRouter, Route, Routes, Navigate} from "react-router-dom";

// File imports
import Login from "./pages/LoginPage/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout/Layout";
import CalendarPage from "./pages/CalendarPage/CalendarPage";
import TrackerPage from "./pages/TrackerPage/TrackerPage";
import TimerPage from "./pages/TimerPage/TimerPage";
import ProfilePage from "./pages/ProfilePage/ProfilePage";
import Register from "./pages/LoginPage/Register";

function App () {

    return( 

        <AuthProvider>
            <BrowserRouter>
            <Routes>

                {/* Public Routes*/}
                <Route path = "/login" element = {<Login/>}/>
                <Route path = "/register" element = {<Register/>}/>
                

                {/* Protected Routes */}
                <Route element = {<ProtectedRoute/>}>
                    <Route element = {<Layout/>}>
                        <Route path = "/dashboard" element = {<Dashboard/>}/>
                        <Route path = "/calendar" element = {<CalendarPage/>}/>
                        <Route path = "/tracker" element = {<TrackerPage/>}/>
                        <Route path = "/timer" element = {<TimerPage/>}/>
                        <Route path = "/profile" element = {<ProfilePage/>}/>
                        <Route path = "*" element = {<Navigate to="/dashboard" replace/>}/>
                    </Route>
                </Route>

            </Routes>
            </BrowserRouter>
        </AuthProvider>
        
    );

    
}

export default App;