import { useState, type SyntheticEvent } from "react";
import type { Activity, Category } from "../../types/models";
import apiClient from "../../api/axios";
import "./ActivityForms.css";

interface ActivityEditFormProps {
    activity: Activity,
    categories: Category[],
    onActivityUpdated: (updated: Activity) => void;
    onCancel: () => void;
}

function ActivityEditForm( {activity, categories, onActivityUpdated, onCancel}: ActivityEditFormProps) {
    const [name, setName] = useState(activity.name);
    const [categoryId, setCategoryId] = useState(
        activity.category_id ? String(activity.category_id) : ''
    );

    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        } else {
            setIsUpdating(true);
            setUpdateError(null);
        }

        try {
            const response = await apiClient.patch<Activity>(`/activities/${activity.id}`, {
                name: name.trim(),
                category_id: categoryId ? Number(categoryId) : null,
            })

            onActivityUpdated(response.data);
        } catch {
            setUpdateError('Error during update');
        } finally {
            setIsUpdating(false);
        }
    }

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
                value={categoryId} 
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
                disabled={isUpdating}
                >
                    Save
                </button>

                <button 
                type="button" 
                className="activity-form-submit"
                onClick={onCancel}
                >
                    Cancel
                </button>

            </div>

            {updateError && <p className="activity-form-error">{updateError}</p>}
        </form>
    );
}

export default ActivityEditForm;