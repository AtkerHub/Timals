import { useEffect, useState } from "react";
import  { type CalendarEventSimple, type Category } from "../types/models";
import apiClient from "../api/axios";
import CalendarEventForm from "./CalendarEventForm";

interface CalendarEventsProps {
    categories: Category[],
}

function CalendarEvents( {categories}: CalendarEventsProps ) {
    const [events, setEvents] = useState<CalendarEventSimple[]>([]);

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    
    const fetchEvents = async () => {
        try {
            const getEvents = await apiClient.get<CalendarEventSimple[]>('/calendar_events/');
            setEvents(getEvents.data);
        } catch {
            setError('Cant fetch calendar events');
        } finally {
            setIsLoading(false);
        }
    } 
    
    useEffect( () => {
        fetchEvents();
    }, []);


    if (isLoading) {
        return <p>Loading...</p>;
    }
    
    if (error) {
        return (
        <div>
            <p>{error}</p>
        </div>
        );
    }

    return (
        <>
        <CalendarEventForm categories={categories} onEventAdded={fetchEvents}/>

        {error && <p>{error}</p>}
            {events.length > 0 ? (
                <ul>
                {events.map( (event) => (
                <li key={`${event.id}-${event.start_time}`}>
                    {event.name ?? 'Event'}
                </li>
                ) ) }
                </ul>
            ) : (
                <p>No events in this month</p>
            )}
        </>
    );
};

export default CalendarEvents;