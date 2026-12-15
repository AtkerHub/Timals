import ActivityTracker from "../../components/ActivityTracker/ActivityTracker";
import { useCategories } from "../../context/CategoryContext";
import "./TrackerPage.css";

function TrackerPage() {

    const { categories, isLoading, error} = useCategories();

    if (isLoading) {
        return <p className="tracker-page-status">Loading...</p>;
    }

    if (error) {
        return <p className="tracker-page-error">{error}</p>
    }

    return (
        <div className="tracker-page">
            <header className="tracker-page-header">
                <h1 className="tracker-page-title">Activity Tracker</h1>
                <p className="tracker-page-subtitle">
                    Track daily habits and build your streaks
                </p>
            </header>

            <section className="tracker-page-card">
                <ActivityTracker categories={categories}/>
            </section>
        </div>
    );
}

export default TrackerPage;