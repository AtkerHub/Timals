import { useState, type SyntheticEvent } from "react";
import { type CalendarEvent, type Category } from "../types/models";
import apiClient from "../api/axios";

interface CalendarEventFormProps {
    event: CalendarEvent,
    categories: Category[],
    onEventUpdated: (updatedEvent: CalendarEvent) => void,
    onCancel: () => void,
}

interface EditableReminder {
    id?: number,
    minutes_before: number,
}

function CalendarEventEditForm( {event, categories, onEventUpdated, onCancel}: CalendarEventFormProps) {
    const [name, setName] = useState(event.name ?? '');
    const [categoryId, setCategoryId] = useState(event.category_id ? String(event.category_id) : '');
    const [startTime, setStartTime] = useState(event.start_time.slice(0, 16));
    const [endTime, setEndTime] = useState(event.end_time.slice(0, 16));
    const [wholeDay, setWholeDay] = useState(event.whole_day);
    const [repeat, setRepeat] = useState(event.repeat ?? '');
    const [note, setNote] = useState(event.note ?? '');
    const [place, setPlace] = useState(event.place ?? '');

    const [reminders, setReminders] = useState<EditableReminder[]>(
    (event.calendarreminders ?? [])
    .filter( (reminder) => reminder.minutes_before != null)
    .map( (reminder) => ({ id: reminder.id, minutes_before: reminder.minutes_before as number}) )
    );
    const [reminderInput, setReminderInput] = useState('');

    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>('');

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setIsUpdating(true);
        setUpdateError(null);

        try {
            const response = await apiClient.patch<CalendarEvent>(`/calendar_events/${event.id}`, {
                name: name.trim() || null,
                category_id: categoryId ? Number(categoryId) : null,
                start_time: startTime,
                end_time: endTime,
                whole_day: wholeDay,
                repeat: repeat || null,
                note: note.trim() || null,
                place: place.trim() || null,
                calendarreminders: reminders,
            });

            onEventUpdated(response.data);
        } catch {
            setUpdateError('Cant update event');
        } finally {
            setIsUpdating(false);
        }
    }

    const handleAddReminder = () => {
        const minutes = Number(reminderInput);
        if (!reminderInput || isNaN(minutes) || minutes < 0) return;

        setReminders( (prev) => [...prev, {minutes_before: minutes}] );
        setReminderInput('');
    }

    const handleRemoveReminder = (indexToRemove: number) => {
        setReminders( (prev) => prev.filter( (_, index) => index !== indexToRemove));       
    }

    return (
        <form onSubmit={handleSubmit}>
            <input type="text" 
            placeholder="Enter Event name"
            value={name}
            onChange={ (e) => setName(e.target.value)}
            required
            />
            
            <select 
            value={categoryId} 
            onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">No category</option>

                {categories.map( (category) => (
                    <option key={category.id} value={category.id}>
                        {category.name}
                    </option>
                    ) ) }
                    
            </select>

            <input type="datetime-local" 
            placeholder="Enter start time"
            value={startTime}
            onChange={ (e) => setStartTime(e.target.value)}
            required
            />

            <input type="datetime-local" 
            placeholder="Enter end time"
            value={endTime}
            onChange={ (e) => setEndTime(e.target.value)}
            required
            />
            
            <label>
                Whole day
                <input
                type="checkbox"
                checked={wholeDay}
                onChange={ (e) => setWholeDay(e.target.checked)}
                />
            </label>

            <select value={repeat} onChange={ (e) => setRepeat(e.target.value)}>
                <option value="">Dont repeat</option>
                <option value="FREQ=DAILY">Daily</option>
                <option value="FREQ=WEEKLY">Weekly</option>
                <option value="FREQ=MONTHLY">Monthly</option>
                <option value="FREQ=YEARLY">Yearly</option>
            </select>

            <input type="text" 
            placeholder="Enter note"
            value={note}
            onChange={ (e) => setNote(e.target.value)}
            required
            />

            <input type="text" 
            placeholder="Enter place"
            value={place}
            onChange={ (e) => setPlace(e.target.value)}
            required
            />

            <div>
                <input
                type="number"
                min="0"
                placeholder="Minutes before"
                value={reminderInput}
                onChange={(e) => setReminderInput(e.target.value)}
                />
                
                <button type="button" onClick={handleAddReminder}>
                    Add reminder
                </button>
                
                {reminders.length > 0 && (
                    <ul>
                        {reminders.map((reminder, index) => (
                            <li key={reminder.id ?? `new-${index}`}>
                                {reminder.minutes_before} min before
                                <button type="button" onClick={ () => handleRemoveReminder(index)}>
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <button type="submit" disabled={isUpdating}>
                Save
            </button>
            <button type="button" onClick={onCancel}>
                Cancel
            </button>

            {updateError && <p>{updateError}</p>}
        </form>
    )
}

export default CalendarEventEditForm;