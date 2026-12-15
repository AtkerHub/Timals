import { useState } from "react";
import CalendarEvents from "../../components/Calendar/CalendarEvents";
import { useCategories } from "../../context/CategoryContext"; 
import "./CalendarPage.css";

interface ExtraCalendar {
    id: number,
    title: string,
}

function CalendarPage() {
    const { categories, isLoading, error } = useCategories();

    const [extraCalendars, setExtraCalendars] = useState<ExtraCalendar[]>([]);

    const handleAddCalendar = () => {
        if (extraCalendars.length >= 3) return ;
        setExtraCalendars( (prev) => [
            ...prev,
            { id: Date.now(), title: `Calendar: ${prev.length + 2}` },
        ]);
    }

    const handleRemoveCalendar = (id: number) => {
        setExtraCalendars( (prev) => prev.filter( (cal) => cal.id !== id))
    }

    if (isLoading) {
        return <p className="calendar-page-status">Loading calendar...</p>;
    }

    if (error) {
        return <p className="calendar-page-error">{error}</p>;
    }
    
    return (
        <div className="calendar-page">
            <header className="calendar-page-header">
                <div>
                    <h1 className="calendar-page-title">Calendar</h1>
                    <p className="calendar-page-subtitle">
                        Manage events and compare filtered views
                    </p>
                </div>

                <button
                type="button"
                className="calendar-page-add-btn"
                onClick={handleAddCalendar}
                disabled={extraCalendars.length >= 3}
                >
                    + Add Calendar ({extraCalendars.length} / 3)
                </button>
            </header>

            <section className="calendar-page-card">
                <CalendarEvents categories={categories} showFilters/>
            </section>

            {extraCalendars.map( (cal) => (
                <section key={cal.id} className="calendar-page-card">
                    <div className="calendar-page-card-header">
                        <h2 className="calendar-page-card-title">{cal.title}</h2>
                        <button 
                        type="button"
                        className="calendar-page-remove-btn" 
                        onClick={ () => handleRemoveCalendar(cal.id)}>
                            Remove
                        </button>
                    </div>
                    <CalendarEvents categories={categories} readOnly showFilters/>
                </section>
            ))}
        </div>
    );
}

export default CalendarPage;