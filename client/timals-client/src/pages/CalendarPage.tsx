import { useState } from "react";
import CalendarEvents from "../components/CalendarEvents";
import { useCategories } from "../context/CategoryContext";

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
    
    return (
        <>
        <h2>Calendar</h2>
        <CalendarEvents categories={categories} showFilters/>

        <button
        type="button"
        onClick={handleAddCalendar}
        disabled={extraCalendars.length >= 3}
        >
            + Add Calendar ({extraCalendars.length} / 3)
        </button>

        {extraCalendars.map( (cal) => (
            <div key={cal.id}
            style={{ marginTop: '32px', borderTop: '2px solid #444', paddingTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>{cal.title}</h3>
                    <button type="button" onClick={ () => handleRemoveCalendar(cal.id)}>
                        Remove
                    </button>
                </div>
                <CalendarEvents categories={categories} readOnly showFilters/>
            </div>
        ))}
        </>
    );
}

export default CalendarPage;