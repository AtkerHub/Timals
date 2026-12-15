import { useState, type SyntheticEvent } from "react";
import type { Activity, Category } from "../../types/models";
import apiClient from "../../api/axios";

interface ActivityFormProps {
    categories: Category[];
    onActivityAdded: (newActivity: Activity) => void;
}

function ActivityForm( {categories, onActivityAdded}: ActivityFormProps) {
    const [name, setName] = useState('');
    const [categoryId, setCategoryId] = useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();

        try {
            if (!name.trim()) {
                return;
            } else {
                setIsSubmitting(true);
                setSubmitError(null);
            }

            const response = await apiClient.post<Activity>('/activities/', {
                name: name.trim(),
                category_id: !categoryId ? null : Number(categoryId),
            })

            onActivityAdded(response.data);
            setName('');
            setCategoryId(null);
        } catch {
            setSubmitError('Cant submit Activity')
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form className="activity-form" onSubmit={handleSubmit}>
            <div className="activity-form-row">
                <input 
                className="activity-form-input"
                type="text" 
                placeholder="Enter Activity name"
                value={name}
                onChange={ (e) => setName(e.target.value)}
                required
                />

                <select
                className="activity-form-select"
                value={categoryId ?? ''} 
                onChange={ (e) => setCategoryId(e.target.value)}
                >
                    <option value="">No category</option>

                    {categories.map( (category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                        ) ) }
                </select>

                <button 
                type="submit" 
                className="activity-form-submit"
                disabled={isSubmitting}
                >
                    {isSubmitting ? 'Adding...' : 'Add Activity'}
                </button>

            </div>

            {submitError && <p className="activity-form-error">{submitError}</p>}
        </form>
    );
}

export default ActivityForm;