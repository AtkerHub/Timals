import { useState, useEffect } from "react";

import { useAuth } from "../context/AuthContext";
import apiClient from "../api/axios";
import { type User, type Category } from '../types/models'
import CategoryForm from "../components/CategoryForm";
import CategoryList from "../components/CategoryList";
import CalendarEvents from "../components/CalendarEvents";
import Timer from "../components/Timer";
import ActivityTracker from "../components/ActivityTracker";

function Dashboard() {
    const { logout } = useAuth();

    const [user, setUser] = useState<User | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    useEffect( () => {

        const fetchData = async () => {
            try {
                const getUser = await apiClient.get<User>('/users/me');
                setUser(getUser.data);

                const getCategories = await apiClient.get<Category[]>('/categories/');
                setCategories(getCategories.data);
            } catch {
                setError('Cant fetch data');
            } finally {
                setIsLoading(false);
            }
        } 

        fetchData();
    }, []);
    
    const handleAddCategory = (newCategory: Category) => {
        setCategories( (prev) => [...prev, newCategory] )
    };

    const handleEditCategory = (updatedCategory: Category) => {
        setCategories( (prev) => prev.map( (category) => (category.id === updatedCategory.id ? updatedCategory : category) ) );
    };

    const handleDeleteCategory = (deletedId: number) => {
        setCategories( (prev) => prev.filter( (category) => category.id !== deletedId) );
    }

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

        <h2>Categories</h2>
        <CategoryForm onCategoryAdded={handleAddCategory}/>

        <CategoryList categories={categories} onCategoryUpdated={handleEditCategory} onCategoryDeleted={handleDeleteCategory}/>
        
        <br/>
        
        <h2>Calendar</h2>
        <CalendarEvents categories={categories}/>

        <Timer allowManage={false}/>

        <br/>

        <h2>Activity Tracker</h2>
        <ActivityTracker categories={categories}/>
        </>
    );
}
export default Dashboard;