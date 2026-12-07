import { useState, useEffect } from "react";

import { useAuth } from "../context/AuthContext";
import apiClient from "../api/axios";
import { type User, type Category } from '../types/models'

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

        <p>User: {user?.first_name ?? user?.username}</p>
        <p>Email: {user?.email}</p>
    

        <ul>
            {categories.map( (category) => (
                <li key={category.id}>{category.name}</li>
                ) ) }
        </ul>


        </>
    );
}
export default Dashboard;