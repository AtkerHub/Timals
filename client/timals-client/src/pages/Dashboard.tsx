import { useState, useEffect, type SyntheticEvent } from "react";

import { useAuth } from "../context/AuthContext";
import apiClient from "../api/axios";
import { type User, type Category } from '../types/models'

function Dashboard() {
    const { logout } = useAuth();

    const [user, setUser] = useState<User | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);

    const [newCategoryName, setNewCategoryName] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [updateError, setUpdateError] = useState<string | null>(null);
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


    const startEditing = (category: Category) => {
        setEditingId(category.id);
        setEditingName(category.name);
        setUpdateError(null);
    }

    const cancelEditing =() => {
        setEditingId(null);
        setEditingName('');
        setUpdateError(null);
    }

    const handleEditCategory = async (id: number) => {
        setIsUpdating(true);
        setUpdateError(null);

        try {
            const response = await apiClient.patch<Category>(`/categories/${id}`, {
                name: editingName.trim() || null,
            })

            setCategories( (prev) => prev.map( (category) => (category.id === id ? response.data : category) ) );

            setEditingId(null);
        } catch {
            setUpdateError('Cant update data');
        } finally {
            setIsUpdating(false);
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
            setDeletingId(null);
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

        {updateError && <p>{updateError}</p>}
        {deleteError && <p>{deleteError}</p>}
        <ul>
            {categories.map( (category) => (
                <li key={category.id}>
                    {editingId === category.id ? (
                        <>
                        <input type="test" value={editingName} onChange={ (e) => setEditingName(e.target.value) }/>
                        <button disabled={isUpdating} onClick={ () => handleEditCategory(category.id) }>Save</button>
                        <button disabled={isUpdating} onClick={cancelEditing}>Cancel</button>
                        </>
                    ) : (
                        <>
                        {category.name}
                        <button onClick={ () => startEditing(category) }>Edit</button> 
                        <button disabled={deletingId === category.id} onClick={ () => handleDeleteCategory(category.id) }>Delete</button>
                        </>
                    )}
                </li>
             ) ) }
        </ul>
        </>
    );
}
export default Dashboard;