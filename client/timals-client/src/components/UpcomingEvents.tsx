import { useEffect, useState } from "react";
import { addDays, format, parseISO } from "date-fns";
import apiClient from "../api/axios";
import type { CalendarEventSimple } from "../types/models";

function UpcomingEvents() {
    const [events, setEvents] = useState<CalendarEventSimple[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect( () => {
        const fetchUpcomingEvents = async () => {
            try {
                const now = new Date();
                const response = await apiClient.get<CalendarEventSimple[]>('/calendar_events/', {
                    params: {
                        start_date: format(now, 'yyyy-MM-dd'),
                        end_date: format(addDays(now, 7), 'yyyy-MM-dd'),
                    },
                });

                const upcoming = response.data
                    .filter( (event) => parseISO(event.start_time) >= now)
                    .sort( (a, b) => a.start_time.localeCompare(b.start_time))
                    .slice(0, 5);

                setEvents(upcoming);
            } catch {
                setError('Cant fetch upcoming events');
            } finally {
                setIsLoading(false);
            }
        };

        fetchUpcomingEvents();
    }, []);

    if (isLoading) return <p>Loading upcoming events...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div>
            <h3>Upcoming Events</h3>
            {events.length > 0 ? (
                <ul>
                    {events.map( (event) => (
                        <li key={`${event.id}-${event.start_time}`}>
                            <strong>
                                {event.name ?? 'Event'}
                            </strong> —{' '}
                            {format(parseISO(event.start_time), 'dd.MM HH:mm')}
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No upcoming events in the next 7 days</p>
            )}
        </div>
    );
}

export default UpcomingEvents;