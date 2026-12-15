import { useState } from "react";
import type { Category } from "../../types/models";
import apiClient from "../../api/axios";
import "./Categories.css";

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
        <div className="category-list-wrapper">
            {updateError && <p className="category-error">{updateError}</p>}
            {deleteError && <p className="category-error">{deleteError}</p>}

            {categories.length === 0 ? (
                <p className="category-empty">No categories yet</p>
            ) : (
                <ul className="category-list">
                    {categories.map( (category) => (
                        <li key={category.id} className="category-item">
                            {editingId === category.id ? (
                                <>
                                <input 
                                className="category-input"
                                type="text" 
                                value={editingName} 
                                onChange={ (e) => setEditingName(e.target.value) }
                                />

                                <button 
                                className="category-btn-save"
                                type="button"
                                disabled={isUpdating} 
                                onClick={ () => handleEditCategory(category.id) }
                                >
                                    Save
                                </button>

                                <button 
                                className="category-btn"
                                type="button"
                                disabled={isUpdating} 
                                onClick={cancelEditing}
                                >
                                    Cancel
                                </button>
                                </>
                            ) : (
                                <>
                                <span className="category-name">{category.name}</span>
                                <div className="category-actions">
                                    <button
                                    type="button"
                                    className="category-btn"
                                    onClick={ () => startEditing(category) }
                                    >
                                        Edit
                                    </button> 

                                    <button 
                                    type="button"
                                    className="category-btn-danger"
                                    disabled={deletingId === category.id} 
                                    onClick={ () => handleDeleteCategory(category.id) }
                                    >
                                        Delete
                                    </button>
                                </div>
                                </>
                            )}
                        </li>
                    ) ) }
                </ul>
            )}
        </div>
    );
}

export default CategoryList;