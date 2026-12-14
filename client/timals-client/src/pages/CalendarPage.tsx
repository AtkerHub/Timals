import CalendarEvents from "../components/CalendarEvents";
import { useCategories } from "../context/CategoryContext";

function CalendarPage() {
    const { categories, isLoading, error } = useCategories();
    
    return (
        <>
        <h2>Calendar</h2>
        <CalendarEvents categories={categories}/>
        </>
    );
}

export default CalendarPage;