import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Category } from "../types/models";
import apiClient from "../api/axios";

interface CategoryContextProps {
    categories: Category[],
    isLoading: boolean,
    error: string | null,
    handleAddCategory: (newCategory: Category) => void,
    handleEditCategory: (updatedCategory: Category) => void,
    handleDeleteCategory: (deletedId: number) => void,
}

const CategoryContext = createContext<CategoryContextProps | undefined>(undefined);

export function CategoryProvider( {children}: {children: ReactNode}) {
    const [categories, setCategories] = useState<Category[]>([]);
    
    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    useEffect( () => {

        const fetchData = async () => {
            try {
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

    return (
        <CategoryContext.Provider
            value={{
                categories,
                isLoading,
                error,
                handleAddCategory,
                handleEditCategory,
                handleDeleteCategory,
            }}
            >
                {children}
            </CategoryContext.Provider>
    );
} 

export function useCategories() {
    const context = useContext(CategoryContext);
    if (!context) {
        throw new Error('useCategory must be used within a CategoryContext')
    }
    return context;
}