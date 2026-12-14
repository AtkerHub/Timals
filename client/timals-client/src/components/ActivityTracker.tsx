import { useEffect, useState, useCallback } from "react";
import type { Activity,  Category } from "../types/models";
import apiClient from "../api/axios";
import ActivityForm from "./ActivityForm";
import ActivityLogs from "./ActivityLogs";
import ActivityEditForm from "./ActivityEditForm";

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

    if (isLoading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <>
        <p>Longest streak: {bestOverallStreak}</p>

        <ActivityForm categories={categories} onActivityAdded={handleActivityAdded}/>

        <ul>
            {activities.map( (activity) => (
                <li key={activity.id}>
                    {editingId === activity.id ? (
                        <>
                        <ActivityEditForm
                        activity={activity}
                        categories={categories}
                        onActivityUpdated={handleActivityUpdated}
                        onCancel={ () => setEditingId(null)}
                        />
                        </>
                    ) : (
                        <>
                        {activity.name}
                        <button onClick={ () => {setEditingId(activity.id)} }>
                            Edit
                        </button>
                        <button disabled={deletingId === activity.id} onClick={ () => handleActivityDelete(activity.id) }>
                            Delete
                        </button>
                        </>
                    )}
                     <ActivityLogs activityId={activity.id} onStreakChange={handleStreakChange}/>
                </li>
            ))}
            {deleteError && <p>{deleteError}</p>}
        </ul>
        </>
    )

}

export default ActivityTracker;