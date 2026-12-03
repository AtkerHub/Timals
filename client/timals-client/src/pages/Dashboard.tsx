import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { logout } = useAuth();

    return (
        <>
        <h1>Dashboard</h1>
        <p>Timals Dashboard</p>
        <button onClick={logout}>Logout</button>
        </>
    );
}
export default Dashboard;