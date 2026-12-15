import { useState, type SyntheticEvent } from "react";
import type { Category } from "../../types/models";
import apiClient from "../../api/axios";
import "./Categories.css";

interface CategoryFormProps {
    onCategoryAdded: (newCategory: Category) => void;
}

function CategoryForm( {onCategoryAdded}: CategoryFormProps ) {
    const [categoryName, setCategoryName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const handleAddCategory = async (e: SyntheticEvent) => {
                e.preventDefault();

                if (!categoryName.trim()) {
                    return;
                } else {
                    setIsSubmitting(true);
                    setSubmitError(null);
                }

                try{
                    const response = await apiClient.post<Category>('/categories/', {
                        name: categoryName,
                    });

                    onCategoryAdded(response.data)
                    setCategoryName('');
                } catch {
                    setSubmitError('Error during submit');
                } finally {
                    setIsSubmitting(false);
                }
                
        };

    return (
        <form className="category-form" onSubmit={handleAddCategory}>
            <div className="category-form-row">
                <input 
                className="category-input"
                type="text" 
                placeholder="Enter new Category name"
                value={categoryName}
                onChange={ (e) => setCategoryName(e.target.value)}
                required
                />

                <button
                className="category-submit-btn"
                type="submit" 
                disabled={isSubmitting}
                >
                    {isSubmitting ? 'Adding...' : 'Add'}
                </button>
            </div>
            {submitError && <p className="category-error">{submitError}</p>}
        </form>
    )
}



export default CategoryForm;