import { useEffect, useState, useCallback } from "react";
import type { Activity,  Category } from "../../types/models";
import apiClient from "../../api/axios";
import ActivityForm from "./ActivityForm";
import ActivityLogs from "./ActivityLogs";
import ActivityEditForm from "./ActivityEditForm";
import "./ActivityTracker.css";

interface ActivityTrackerProps {
    categories: Category[],
}

function ActivityTracker( {categories}: ActivityTrackerProps) {
    const [activities, setActivities] = useState<Activity[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [editingId, setEditingId] = useState<number | null>(null);

    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>('');

    const [streaks, setStreaks] = useState<Record <number, number>>({});

    const fetchActivities = async () => {
        try {
            const response = await apiClient.get<Activity[]>('/activities/');
            setActivities(response.data);
        } catch {
            setError('Cant fetch Activities');
        } finally {
            setIsLoading(false);
        }
    }

    useEffect( () =>{
        fetchActivities();
    }, [])


    const handleActivityAdded = (newActivity: Activity) => {
        setActivities( (prev) => [...prev, newActivity]);
    }

    const handleActivityUpdated = (updatedActivity: Activity) => {
        setActivities( (prev) =>
        prev.map( (activity) =>
        activity.id === updatedActivity.id ? updatedActivity : activity));
        
        setEditingId(null);
    }

    const handleActivityDelete = async (id: number) => {
        setDeletingId(id);
        setDeleteError(null);

        try {
            await apiClient.delete(`/activities/${id}`);
            setActivities( (prev) => prev.filter( (activity) => activity.id !== id))

            setStreaks( (prev) => {
                const copy = { ...prev };
                delete copy[id];
                return copy;
            })
        } catch {
            setDeleteError('Cant delete data');
        } finally {
            setDeletingId(null);
        }
    }

    const handleStreakChange = useCallback( (activityId: number, streak: number) => {
        setStreaks( (prev) => ({...prev, [activityId]: streak}));
    }, [])

    const bestOverallStreak = Math.max(0, ...Object.values(streaks));

    if (isLoading) return <p className="tracker-status">Loading...</p>;
    if (error) return <p className="tracker-error">{error}</p>;

    return (
        <>
        <div className="tracker">
            <div className="tracker-streak-banner">
                <span className="tracker-streak-label">Longest overall streak</span>
                <span className="tracker-streak-value">{bestOverallStreak}</span>
            </div>

            <ActivityForm categories={categories} onActivityAdded={handleActivityAdded}/>

            {deleteError && <p className="tracker-error">{deleteError}</p>}

            {activities.length === 0 ? (
                <p className="tracker-empty">No activities yet</p>
            ): (
                <ul className="tracker-list">
                    {activities.map( (activity) => (
                        <li key={activity.id} className="tracker-item">
                            {editingId === activity.id ? (
                                <ActivityEditForm
                                activity={activity}
                                categories={categories}
                                onActivityUpdated={handleActivityUpdated}
                                onCancel={ () => setEditingId(null)}
                                />
                            ) : (
                                <div className="tracker-item-header">
                                    <span className="tracker-item-name">{activity.name}</span>
                                    <div className="tracker-item-actions">
                                        <button
                                        type="button"
                                        className="tracker-btn" 
                                        onClick={ () => {setEditingId(activity.id)} }
                                        >
                                            Edit
                                        </button>
                                        
                                        <button 
                                        type="button"
                                        className="tracker-btn-danger"
                                        disabled={deletingId === activity.id}
                                        onClick={ () => handleActivityDelete(activity.id) }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            )}

                            <ActivityLogs 
                            activityId={activity.id} 
                            onStreakChange={handleStreakChange}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </div>




        

        
        </>
    )

}

export default ActivityTracker;