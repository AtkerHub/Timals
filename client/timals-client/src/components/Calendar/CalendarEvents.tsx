import { useEffect, useState } from "react";
import  { type CalendarEvent, type CalendarEventSimple, type Category } from "../../types/models";
import apiClient from "../../api/axios";
import CalendarEventForm from "./CalendarEventForm";
import { addDays, addMonths, eachDayOfInterval, endOfDay, format, isSameDay, isSameMonth, isToday, isWithinInterval, parseISO, startOfDay, startOfMonth, startOfWeek, subMonths } from "date-fns";
import CalendarEventEditForm from "./CalendarEventEditForm";
import "./CalendarEvents.css";

interface CalendarEventsProps {
    categories: Category[],
    readOnly?: boolean,
    showFilters?: boolean,
}

function CalendarEvents( {categories, readOnly = false, showFilters = false}: CalendarEventsProps ) {
    const [events, setEvents] = useState<CalendarEventSimple[]>([]);

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());

    const gridStart = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1});
    const grindEnd = addDays(gridStart, 41);
    const days = eachDayOfInterval( {start: gridStart, end: grindEnd} );

    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
    const [selectedWeekDays, setSelectedWeekDays] = useState<number[]>([]);

    const weekDayFilters = [
        { label: 'Mon', value: 1 },
        { label: 'Tue', value: 2 },
        { label: 'Wed', value: 3 },
        { label: 'Thu', value: 4 },
        { label: 'Fri', value: 5 },
        { label: 'Sat', value: 6 },
        { label: 'Sun', value: 0 },
    ];

    const hasActiveFilters =
        selectedCategoryIds.length > 0 || selectedWeekDays.length > 0;

    const fetchEvents = async () => {
        try {
            const getEvents = await apiClient.get<CalendarEventSimple[]>('/calendar_events/', {
                params: {
                    start_date: format(gridStart, 'yyyy-MM-dd'),
                    end_date: format(grindEnd, 'yyyy-MM-dd'),
                },
            });
            setEvents(getEvents.data);


        } catch {
            setError('Cant fetch calendar events');
        } finally {
            setIsLoading(false);
        }
    }

    const isEventOnDay = (event: CalendarEventSimple, day: Date) => {
        const start = startOfDay(parseISO(event.start_time));
        const end = endOfDay(parseISO(event.end_time));

        if (end < start) return isSameDay(start, day);

        return isWithinInterval(day, {start, end});
    }

    const isCategoryMatch = (event: CalendarEventSimple) => {
        if (selectedCategoryIds.length === 0) return true;

        return event.category_id !== null && selectedCategoryIds.includes(event.category_id);
    }

    const sortedEvents = [...events].sort( (a, b) => {
        const startDiff = a.start_time.localeCompare(b.start_time);
        
        if (startDiff !== 0) return startDiff;
        
        return b.end_time.localeCompare(a.end_time);
    })

    const selectedDayEvents = sortedEvents.filter( (event) => 
        isEventOnDay(event, selectedDate)
    );

    const toggleCategory = (categoryId: number) => {
        setSelectedCategoryIds( (prev) => 
        prev.includes(categoryId) ? prev.filter( (id) => id !== categoryId) : [...prev, categoryId])
    }

    const toggleWeekDay = (dayIndex: number) => {
        setSelectedWeekDays( (prev) => 
        prev.includes(dayIndex) ? prev.filter( (id) => id !== dayIndex) : [...prev, dayIndex])
    }

    const handleSelectEvent = async (eventId: number) => {
        setIsLoadingDetails(true);
        setIsEditing(false);

        try {
            const response = await apiClient.get<CalendarEvent>(`/calendar_events/${eventId}`);
            setSelectedEvent(response.data);
        } catch {
            setError('Cant fetch event details');
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const handleDeleteEvent = async (eventId: number) => {
        setIsDeleting(true);
        
        try {
            await apiClient.delete(`/calendar_events/${eventId}`);
            setSelectedEvent(null);
            setIsEditing(false);
            fetchEvents();
        } catch {
            setError('Cant delete event');
        } finally {
            setIsDeleting(false);
        }
    };
    
    useEffect( () => {
        fetchEvents();
    }, [currentMonth]);


    if (isLoading) {
        return <p className="calendar-status">Loading...</p>;
    }

    return (
        <>
        <div className="calendar">
            {!readOnly && (
                <CalendarEventForm categories={categories} onEventAdded={fetchEvents}/>
            )}

            {showFilters && (
                <div className="calendar-filters">
                    {/* Category Filter */}
                    <div className="calendar-filter-row">
                        <span className="calendar-filter-label">Categories:</span>
                        {categories.map( (cat) => {
                            const isActive = selectedCategoryIds.includes(cat.id);
                            return (
                            <button
                            key={cat.id}
                            type="button"
                            onClick={() => toggleCategory(cat.id)}
                            className={`calendar-filter-pill ${isActive ? 'is-active' : ''}`}
                            >
                                {cat.name}
                            </button>
                        );
                    })}
                </div>
                
                {/* Week Day Filter */}
                <div className="calendar-filter-row">
                    <span className="calendar-filter-label">Days:</span>
                    {weekDayFilters.map( (wd) => {
                        const isActive = selectedWeekDays.includes(wd.value);
                        return (
                            <button
                            key={wd.value}
                            type="button"
                            onClick={ () => toggleWeekDay(wd.value)}
                            className={`calendar-filter-pill ${isActive ? 'is-active' : ''}`}    
                            >
                                {wd.label}
                            </button>
                        );
                    })}

                    {hasActiveFilters && (
                        <button
                        type="button"
                        onClick={ () => {
                            setSelectedCategoryIds([]);
                            setSelectedWeekDays([]);
                        }}
                        className="calendar-filter-clear"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            </div>
        )}

        {/* Month Display Change */}
        <div className="calendar-toolbar">
            <h3 className="calendar-month-title">{format(currentMonth, 'MMMM yyyy')}</h3>
            <div className="calendar-nav-group">
                <button 
                type="button"
                className="calendar-nav-btn"
                onClick={ () => setCurrentMonth( (prev) => subMonths(prev, 1) ) }
                >
                    &lt;
                </button>
                <button 
                type="button"
                className="calendar-nav-btn"
                onClick={ () => setCurrentMonth(new Date())}
                >
                    Today
                </button>
                <button 
                type="button"
                className="calendar-nav-btn"
                onClick={ () => setCurrentMonth( (prev) => addMonths(prev, 1) ) }
                >
                    &gt;
                </button>
            </div>
        </div>

        <div className="calendar-weekdays">
            {weekDays.map( (dayName) => (
                <div key={dayName} className="calendar-weekday">{dayName}</div>
            ))}
        </div>
        
        <div className="calendar-grid">
            {days.map( (day) => {
                const isDayAllowed = selectedWeekDays.length === 0 || selectedWeekDays.includes(day.getDay());
                
                const dayEvents = sortedEvents.filter((event) => isEventOnDay(event, day)) ;
                
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isSelected = isSameDay(day, selectedDate);
                const isTodayDate = isToday(day);

                const dayClasses = [
                    'calendar-day',
                    isSelected ? 'is-selected' : '',
                    !isDayAllowed ? 'is-dimmed' : !isCurrentMonth ? 'is-outside' : '',
                ].filter(Boolean).join(' ');

                return (
                    <div
                    key={day.toISOString()}
                    className={dayClasses}
                    onClick={ () => {
                        setSelectedDate(day);
                        setSelectedEvent(null);
                        setIsEditing(false);
                    }}
                    >
                        <div className={`calendar-day-number ${isTodayDate ? 'is-today' : ''}`}>
                            {format(day, 'd')}
                        </div>

                        {dayEvents.slice(0, 3).map( (event) => {
                            const isStart = isSameDay(day, parseISO(event.start_time));
                            const isEnd = isSameDay(day, parseISO(event.end_time));
                            const isMonday = day.getDay() === 1;

                            const matchesCategory = isCategoryMatch(event);
                            
                            const barClasses = [
                                'calendar-event-bar',
                                isStart ? 'is-start' : '',
                                isEnd ? 'is-end' : '',
                                !matchesCategory ? 'is-dimmed' : '',
                            ].filter(Boolean).join(' ');

                            return (
                            <div
                            className={barClasses}
                            key={`${event.id}-${event.start_time}`}
                            >
                                {isStart || isMonday ? (event.name ?? 'Event') : '\u00A0'}
                            </div>
                            )
                        })}

                        {dayEvents.length > 3 && (
                            <div className="calendar-more">
                                +{dayEvents.length - 3} more
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
        
        {/* Events in selected day*/}
        <div className="calendar-selected-section">
            <h3 className="calendar-selected-title">
                Events {format(selectedDate, 'dd.MM.yyyy')}
            </h3>

            {selectedDayEvents.length > 0 ? (
                <ul className="calendar-event-list">
                    {selectedDayEvents.map( (event) => (
                        <li
                        className={`calendar-event-item ${!isCategoryMatch(event) ? 'is-dimmed' : ''}`}
                        key={`${event.id}-${event.start_time}`}
                        >
                            <button 
                            type="button" 
                            className="calendar-event-btn"
                            onClick={ () => handleSelectEvent(event.id)}
                            >
                                <span>{event.name ?? 'Event'}</span>
                                <span className="calendar-event-time">
                                    {format(parseISO(event.start_time), 'HH:mm')}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="calendar-empty">No event on this day</p>
            )}

            {isLoadingDetails && <p className="calendar-status">Loading details...</p>}

            {/* Event Edit Form */}
            {!readOnly && selectedEvent && isEditing && (
                <CalendarEventEditForm
                event={selectedEvent}
                categories={categories}
                onEventUpdated={ (updated) => {
                    setSelectedEvent(updated);
                    setIsEditing(false);
                    fetchEvents();
                } }
                onCancel={ () => setIsEditing(false)}
                />
            )}

            {selectedEvent && !isEditing && (
                <div className="calendar-details-card">
                    <h4 className="calendar-details-title">{selectedEvent.name ?? 'Event'}</h4>
                    <p className="calendar-details-meta">Start: {format(parseISO(selectedEvent.start_time), 'HH:mm dd.MM.yyyy')}</p>
                    <p className="calendar-details-meta">End: {format(parseISO(selectedEvent.end_time), 'HH:mm dd.MM.yyyy')}</p>
                    {selectedEvent.place &&
                    <p className="calendar-details-meta">Place: {selectedEvent.place}</p>}
                    {selectedEvent.note &&
                    <p className="calendar-details-meta">Note: {selectedEvent.note}</p>}

                    {!readOnly && (
                        <div className="calendar-details-actions">
                            <button 
                            type="button"
                            className="calendar-btn"
                            onClick={ () => setIsEditing(true)}
                            >
                                Edit
                            </button>
                            <button 
                            type="button"
                            className="calendar-btn-danger"
                            disabled={isDeleting}
                            onClick={ () => handleDeleteEvent(selectedEvent.id)}
                            >
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
        {error && <p className="calendar-error">{error}</p>}
        </div>
        </>
    );
};

export default CalendarEvents;