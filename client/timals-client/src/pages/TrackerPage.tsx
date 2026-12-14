import { useEffect, useState } from "react";
import ActivityTracker from "../components/ActivityTracker";
import type { Category } from "../types/models";
import apiClient from "../api/axios";

function TrackerPage() {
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
 
    if (isLoading) {
        return <p>Loading...</p>;
    }

    if (error) {
        return <p>{error}</p>
    }

    return (
        <>
        <h2>Activity Tracker</h2>
        <ActivityTracker categories={categories}/>
        </>
    );
}

export default TrackerPage;