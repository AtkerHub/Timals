import { useState, useEffect } from "react";

import { useAuth } from "../context/AuthContext";
import apiClient from "../api/axios";
import { type User, type Category } from '../types/models'
import CategoryForm from "../components/CategoryForm";
import CategoryList from "../components/CategoryList";
import CalendarEvents from "../components/CalendarEvents";
import Timer from "../components/Timer";
import { useCategories } from "../context/CategoryContext";
import UpcomingEvents from "../components/UpcomingEvents";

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
        return <p>Loading...</p>;
    }
    
    if (error) {
        return (
        <div>
            <p>{error}</p>
            <button onClick={logout}>Logout</button>
        </div>
        );
    }
   
    return (
        <>
        <h1>Dashboard</h1>
        <p>Timals Dashboard</p>
        <button onClick={logout}>Logout</button>

        <br/>

        <h2>User info</h2>
        <p>User: {user?.first_name ?? user?.username}</p>
        <p>Email: {user?.email}</p>

        <br/>

        <CalendarEvents categories={categories} readOnly />
        <UpcomingEvents/>

        <br/>

        <h2>Categories</h2>
        <CategoryForm onCategoryAdded={handleAddCategory}/>

        <CategoryList categories={categories} onCategoryUpdated={handleEditCategory} onCategoryDeleted={handleDeleteCategory}/>
        
        <br/>
        
        <Timer allowManage={false}/>


        </>
    );
}
export default Dashboard;