import { useState } from "react";
import type { Category } from "../types/models";
import apiClient from "../api/axios";

interface CategoryListProps {
    categories: Category[],
    onCategoryUpdated: (updatedCategory: Category) => void;
    onCategoryDeleted: (deletedId: number) => void;
}


function CategoryList( {categories, onCategoryUpdated, onCategoryDeleted}: CategoryListProps) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const [isUpdating, setIsUpdating] = useState(false);

    const [updateError, setUpdateError] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);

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

            onCategoryUpdated(response.data);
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
            onCategoryDeleted(id);
        } catch {
            setDeleteError('Cant delete data');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
        {updateError && <p>{updateError}</p>}
        {deleteError && <p>{deleteError}</p>}
        <ul>
            {categories.map( (category) => (
                <li key={category.id}>
                    {editingId === category.id ? (
                        <>
                        <input type="text" value={editingName} onChange={ (e) => setEditingName(e.target.value) }/>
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

export default CategoryList;