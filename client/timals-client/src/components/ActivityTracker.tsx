import { useEffect, useState } from "react";
import type { Activity,  Category } from "../types/models";
import apiClient from "../api/axios";
import ActivityForm from "./ActivityForm";
import ActivityLogs from "./ActivityLogs";

interface ActivityTrackerProps {
    categories: Category[],
}

function ActivityTracker( {categories}: ActivityTrackerProps) {
    const [activities, setActivities] = useState<Activity[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>('');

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

    if (isLoading) {
        return <p>Loading...</p>;
    }

    const handleActivityAdded = (newActivity: Activity) => {
        setActivities( (prev) => [...prev, newActivity]);
    }

    const handleActivityDelete = async (id: number) => {
        setDeletingId(id);
        setDeleteError(null);

        try {
            await apiClient.delete(`/activities/${id}`);
            setActivities( (prev) => prev.filter( (activity) => activity.id !== id))
        } catch {
            setDeleteError('Cant delete data');
        } finally {
            setDeletingId(null);
        }
    }

    if (error) return <p>{error}</p>;

    return (
        <>
        <ActivityForm categories={categories} onActivityAdded={handleActivityAdded}/>

        <ul>
            {activities.map( (activity) => (
                <li key={activity.id}>
                    <>
                     {activity.name}
                     <button disabled={deletingId === activity.id} onClick={ () => handleActivityDelete(activity.id) }>Delete</button>
                     {deleteError && <p>{deleteError}</p>}
                     <ActivityLogs activityId={activity.id}/>
                    </>
                </li>
            ))}
        </ul>
        </>
    )

}

export default ActivityTracker;