import { useEffect, useState } from "react";
import  { type CalendarEvent, type CalendarEventSimple, type Category } from "../types/models";
import apiClient from "../api/axios";
import CalendarEventForm from "./CalendarEventForm";
import { addDays, addMonths, eachDayOfInterval, endOfDay, format, isSameDay, isSameMonth, isToday, isWithinInterval, parseISO, startOfDay, startOfMonth, startOfWeek, subMonths } from "date-fns";
import CalendarEventEditForm from "./CalendarEventEditForm";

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
        return <p>Loading...</p>;
    }

    return (
        <>
        {!readOnly && (
            <CalendarEventForm categories={categories} onEventAdded={fetchEvents}/>
        )}

        {showFilters && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                {/* Category Filter */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Categories:</span>
                    {categories.map( (cat) => {
                        const isActive = selectedCategoryIds.includes(cat.id);
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => toggleCategory(cat.id)}
                                style={{
                                    padding: '4px 10px',
                                    borderRadius: '12px',
                                    border: '1px solid #555',
                                    cursor: 'pointer',
                                    backgroundColor: isActive ? '#2563eb' : 'transparent',
                                    color: isActive ? '#fff' : 'inherit',
                                }}
                            >
                                {cat.name}
                            </button>
                        );
                    })}
                </div>

                {/* Week Day Filter */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Days:</span>
                    {weekDayFilters.map( (wd) => {
                        const isActive = selectedWeekDays.includes(wd.value);
                        return (
                            <button
                                key={wd.value}
                                type="button"
                                onClick={ () => toggleWeekDay(wd.value)}
                                style={{
                                    padding: '4px 8px',
                                    borderRadius: '12px',
                                    border: '1px solid #555',
                                    cursor: 'pointer',
                                    backgroundColor: isActive ? '#2563eb' : 'transparent',
                                    color: isActive ? '#fff' : 'inherit',
                                }}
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
                            style={{ marginLeft: '8px', fontSize: '12px', cursor: 'pointer' }}
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            </div>
        )}
        
        {/* Month Display Change */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <button onClick={ () => setCurrentMonth( (prev) => subMonths(prev, 1) ) }>&lt;</button>
            <button onClick={ () => setCurrentMonth(new Date())}>Today</button>
            <button onClick={ () => setCurrentMonth( (prev) => addMonths(prev, 1) ) }>&gt;</button>
            <h3>{format(currentMonth, 'MMMM yyyy')}</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontWeight: 'bold'}}>
            {weekDays.map( (dayName) => (
                <div key={dayName}>{dayName}</div>
            ))}
        </div>

        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)'}}>
            {days.map( (day) => {
                const isDayAllowed = selectedWeekDays.length === 0 || selectedWeekDays.includes(day.getDay());
                
                const dayEvents = sortedEvents.filter((event) => isEventOnDay(event, day)) ;

            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isSelected = isSameDay(day, selectedDate);
            const isTodayDate = isToday(day);

            return (
                <div
                key={day.toISOString()}
                onClick={ () => {
                    setSelectedDate(day);
                    setSelectedEvent(null);
                    setIsEditing(false);
                }}
                style={{
                    minHeight: '80px',
                    padding: '6px',
                    cursor: 'pointer',
                    borderTop: '1px solid #333',
                    backgroundColor: isSelected ? 'rgba(37, 99, 235, 0.15)' : 'transparent',
                    opacity: !isDayAllowed ? 0.25 : (isCurrentMonth ? 1 : 0.4),
                }}
                >
                    <div style={{ fontWeight: isTodayDate ? 'bold' : 'normal'}}>
                        {format(day, 'd')}
                    </div>

                    {dayEvents.slice(0, 3).map( (event) => {
                        const isStart = isSameDay(day, parseISO(event.start_time));
                        const isEnd = isSameDay(day, parseISO(event.end_time));
                        const isMonday = day.getDay() === 1;

                        const matchesCategory = isCategoryMatch(event);

                        let borderRadius = '0';
                        if (isStart && isEnd) borderRadius = '4px';
                        else if (isStart) borderRadius = '4px 0 0 4px';
                        else if (isEnd) borderRadius = '0 4px 4px 0';

                        return (
                        <div
                        key={`${event.id}-${event.start_time}`}
                        style={{
                            fontSize: '12px',
                            backgroundColor: '#e0f2fe',
                            marginTop: '2px',
                            padding: '2px 4px',
                            borderRadius,
                            marginLeft: isStart ? '0' : '-6px',
                            marginRight: isEnd ? '0' : '-6px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            opacity: matchesCategory ? 1 : 0.25,
                        }}
                        >
                            {isStart || isMonday ? (event.name ?? 'Event') : '\u00A0'}
                        </div>
                        )
                    })}

                    {dayEvents.length > 3 && (
                        <div style={{ fontSize: '11px', color: '#666'}}>
                            +{dayEvents.length - 3} more
                        </div>
                    )}
                    </div>
            );

            })}
        </div>

        {/* Events in selected day*/}
        <div style={{ marginTop: '20px' }}>
            <h3>Events {format(selectedDate, 'dd.MM.yyyy')}</h3>

            {selectedDayEvents.length > 0 ? (
                <ul>
                    {selectedDayEvents.map( (event) => (
                        <li key={`${event.id}-${event.start_time}`}
                        style={{ opacity: isCategoryMatch(event) ? 1 : 0.25 }}>
                            <button type="button" onClick={ () => handleSelectEvent(event.id)}>
                                {event.name ?? 'Event'} ( {format(parseISO(event.start_time), 'HH:mm')} )
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No event on this day</p>
            )}

            {isLoadingDetails && <p>Loading details...</p>}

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
                <div style={{ border: '1px solid #ccc', padding: '12px', marginTop: '12px' }}>
                    <h4>{selectedEvent.name ?? 'Event'}</h4>
                    <p>Start: {selectedEvent.start_time}</p>
                    <p>End: {selectedEvent.end_time}</p>
                    {selectedEvent.place && <p>Place: {selectedEvent.place}</p>}
                    {selectedEvent.note && <p>Note: {selectedEvent.note}</p>}

                    {!readOnly && (
                        <>
                        <button type="button" onClick={ () => setIsEditing(true)}>Edit</button>
                        <button 
                        type="button"
                        disabled={isDeleting}
                        onClick={ () => handleDeleteEvent(selectedEvent.id)}
                        >
                            Delete
                        </button>
                        </>
                    )}
                </div>
            )}
        </div>


        {error && <p>{error}</p>}
        </>
    );
};

export default CalendarEvents;