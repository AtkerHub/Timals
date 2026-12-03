// Library imports
import { BrowserRouter, Route, Routes, Navigate} from "react-router-dom";

// File imports
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

function App () {

    return( 

        <AuthProvider>
            <BrowserRouter>
            <Routes>

                {/* Public Routes*/}
                <Route path = "/login" element = {<Login/>}/>
                

                {/* Protected Routes */}
                <Route element = {<ProtectedRoute/>}>
                    <Route path = "/dashboard" element = {<Dashboard/>}/>
                    <Route path = "*" element = {<Navigate to="/dashboard" replace/>}/>
                </Route>

            </Routes>
            </BrowserRouter>
        </AuthProvider>
        
    );

    
}

export default App;