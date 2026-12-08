import { useEffect, useState } from "react";
import  { type CalendarEventSimple } from "../types/models";
import apiClient from "../api/axios";

function CalendarEvents() {
    const [events, setEvents] = useState<CalendarEventSimple[]>([]);

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] = useState<string |null>(null);

    useEffect( () => {

        const fetchData = async () => {
            try {

                const getEvents = await apiClient.get<CalendarEventSimple[]>('/calendar_events/');
                setEvents(getEvents.data);
            } catch {
                setError('Cant fetch calendar events');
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
        return (
        <div>
            <p>{error}</p>
        </div>
        );
    }

    return (
        <>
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