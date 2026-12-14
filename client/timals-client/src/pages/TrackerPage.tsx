import { useEffect, useState } from "react";
import ActivityTracker from "../components/ActivityTracker";
import type { Category } from "../types/models";
import apiClient from "../api/axios";
import { useCategories } from "../context/CategoryContext";

function TrackerPage() {

    const { categories, isLoading, error} = useCategories();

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