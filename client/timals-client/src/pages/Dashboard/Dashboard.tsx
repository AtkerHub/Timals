import { useState, useEffect } from "react";

import { useAuth } from "../../context/AuthContext";
import apiClient from "../../api/axios";
import { type User, type Category } from '../../types/models'
import CategoryForm from "../../components/Categories/CategoryForm";
import CategoryList from "../../components/Categories/CategoryList";
import CalendarEvents from "../../components/Calendar/CalendarEvents";
import Timer from "../../components/Timer/Timer";
import { useCategories } from "../../context/CategoryContext";
import UpcomingEvents from "../../components/Calendar/UpcomingEvents";
import "./Dashboard.css";

function Dashboard() {
    const { logout } = useAuth();

    const [user, setUser] = useState<User | null>(null);

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const { categories, handleAddCategory, handleEditCategory, handleDeleteCategory } = useCategories();

    useEffect( () => {

        const fetchData = async () => {
            try {
                const getUser = await apiClient.get<User>('/users/me');
                setUser(getUser.data);
            } catch {
                setError('Cant fetch data');
            } finally {
                setIsLoading(false);
            }
        } 

        fetchData();
    }, []);


    if (isLoading) {
        return <p className="dashboard-status">Loading...</p>;
    }
    
    if (error) {
        return (
        <div className="dashboard-error">
            <p>{error}</p>
            <button type="button"
            className="dashboard-logout-btn"
            onClick={logout}>Logout</button>
        </div>
        );
    }
   
    return (
        <>

        <div className="dashboard">
            <header className="dashboard-header">
                <div>
                    <h1 className="dashboard-title">Dashboard</h1>
                    <p className="dashboard-subtitle">Timals Overview</p>
                </div>

                <div className="dashboard-user-box">
                    <div className="dashboard-user-meta">
                        <p className="dashboard-user-name">
                            {user?.first_name ?? user?.username}
                        </p>
                        <p className="dashboard-user-mail">{user?.email}</p>
                    </div>
                    <button type="button"
                    className="dashboard-logout-btn"
                    onClick={logout}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <div className="dashboard-grid">
                <div className="dashboard-col">
                    <section className="dashboard-card">
                        <h2 className="dashboard-card-title">Calendar</h2>
                         <CalendarEvents categories={categories} readOnly />
                    </section>

                    <section className="dashboard-card">
                        <h2 className="dashboard-card-title">Categories</h2>
                        <CategoryForm onCategoryAdded={handleAddCategory}/>
                        <CategoryList categories={categories} onCategoryUpdated={handleEditCategory} onCategoryDeleted={handleDeleteCategory}/>
                    </section>
                </div>

                <div className="dashboard-col">
                    <section className="dashboard-card">
                        <UpcomingEvents/>
                    </section>

                    <section className="dashboard-card">
                        <Timer allowManage={false}/>
                    </section>
                </div>
            </div>
        </div>
        </>
    );
}
export default Dashboard;