import { useState, type SyntheticEvent } from "react";
import type { Category } from "../types/models";
import apiClient from "../api/axios";

interface CategoryFormProps {
    onCategoryAdded: (newCategory: Category) => void;
}

function CategoryForm( {onCategoryAdded}: CategoryFormProps ) {
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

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

                    onCategoryAdded(response.data)
                    setNewCategoryName('');
                } catch {
                    setSubmitError('Error during submit');
                } finally {
                    setIsSubmitting(false);
                }
                
        };

    return (
        <form onSubmit={handleAddCategory}>
            <input type="text" 
            placeholder="Enter new Category name"
            value={newCategoryName}
            onChange={ (e) => setNewCategoryName(e.target.value)}
            required/>
            <button type="submit" disabled={isSubmitting}>Submit</button>
            {submitError && <p>{submitError}</p>}
        </form>
    )
}



export default CategoryForm;