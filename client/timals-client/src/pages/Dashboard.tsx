import { useState, useEffect, type SyntheticEvent } from "react";

import { useAuth } from "../context/AuthContext";
import apiClient from "../api/axios";
import { type User, type Category } from '../types/models'

function Dashboard() {
    const { logout } = useAuth();

    const [user, setUser] = useState<User | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);

    const [newCategoryName, setNewCategoryName] = useState('');
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);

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
    
    const handleAddCategory = async (e: SyntheticEvent) => {
            e.preventDefault();

            if (!newCategoryName.trim()) {
                return;
            } else {
                setIsSubmitting(true);
                setSubmitError(null);
            }

            try{
                const response = await apiClient.post<Category>('/categories/', {
                    name: newCategoryName,
                });

                setCategories( (prev) => [...prev, response.data])
                setNewCategoryName('');
            } catch {
                setSubmitError('Error during submit');
            } finally {
                setIsSubmitting(false);
            }
            
    };

    const handleDeleteCategory = async (id: number) => {
        setDeletingId(id);
        setDeleteError(null);

        try {
            await apiClient.delete(`/categories/${id}`);
            setCategories( (prev) => prev.filter( (category) => category.id !== id) );
        } catch {
            setDeleteError('Cant delete data');
        } finally {
            setDeleteError(null);
        }


    };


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

        <form onSubmit={handleAddCategory}>
            <input type="text" 
            placeholder="Enter new Category name"
            value={newCategoryName}
            onChange={ (e) => setNewCategoryName(e.target.value)}
            required/>
            <button type="submit" disabled={isSubmitting}>Submit</button>
            {submitError && <p>{submitError}</p>}
        </form>

        {deleteError && <p>{deleteError}</p>}
        <ul>
            {categories.map( (category) => (
                <li key={category.id}>{category.name} <button disabled={deletingId === category.id} onClick={ () => handleDeleteCategory(category.id) }>Delete</button> </li>
                ) ) }
        </ul>
        


        </>
    );
}
export default Dashboard;