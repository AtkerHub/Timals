import { useEffect, useState } from "react";
import { addDays, format, parseISO } from "date-fns";
import apiClient from "../../api/axios";
import type { CalendarEventSimple } from "../../types/models";
import "./UpcomingEvents.css";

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

    if (isLoading) return <p className="upcoming-status">Loading upcoming events...</p>;
    if (error) return <p className="upcoming-error">{error}</p>;

    return (
        <div className="upcoming">
            <h3 className="upcoming-title">Upcoming Events</h3>
            {events.length > 0 ? (
                <ul className="upcoming-list">
                    {events.map( (event) => (
                        <li 
                        key={`${event.id}-${event.start_time}`}
                        className="upcoming-item"
                        >
                            <span className="upcoming-name">
                                {event.name ?? 'Event'}
                            </span>
                            <span className="upcoming-date">
                                {format(parseISO(event.start_time), 'dd.MM HH:mm')}
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="upcoming-empty">No upcoming events in the next 7 days</p>
            )}
        </div>
    );
}

export default UpcomingEvents;