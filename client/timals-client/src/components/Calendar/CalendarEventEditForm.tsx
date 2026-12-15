import { useState, type SyntheticEvent } from "react";
import { type CalendarEvent, type Category } from "../../types/models";
import apiClient from "../../api/axios";
import "./CalendarForms.css";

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

        if (endTime < startTime) {
            setUpdateError('End time cannot be earlier than start time');
            return;
        }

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
        <form className="calendar-form" onSubmit={handleSubmit}>
            <h4 className="calendar-form-title">Edit Event</h4>

            <div className="calendar-form-grid">
                <div className="calendar-form-field">
                    <label className="calendar-form-label">Event name</label>
                    <input 
                    type="text" 
                    placeholder="Enter Event name"
                    className="calendar-form-input"
                    value={name}
                    onChange={ (e) => setName(e.target.value)}
                    required
                    />
                </div>

                <div className="calendar-form-grid">
                    <label className="calendar-form-label">Category</label>
                    <select
                    className="calendar-form-input" 
                    value={categoryId} 
                    onChange={ (e) => setCategoryId(e.target.value)}
                    >
                        <option value="">No category</option>

                        {categories.map( (category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ) ) }
                    </select>
                </div>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">Start time</label>
                    <input 
                    className="calendar-form-input"
                    type="datetime-local" 
                    value={startTime}
                    onChange={ (e) => setStartTime(e.target.value)}
                    required
                    />
                </div>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">End time</label>
                    <input 
                    className="calendar-form-input"
                    type="datetime-local" 
                    value={endTime}
                    min={startTime}
                    onChange={ (e) => setEndTime(e.target.value)}
                    required
                    />
                </div>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">Repeat</label>
                    <select 
                    className="calendar-form-input"
                    value={repeat}
                    onChange={ (e) => setRepeat(e.target.value)}
                    >
                        <option value="">Dont repeat</option>
                        <option value="FREQ=DAILY">Daily</option>
                        <option value="FREQ=WEEKLY">Weekly</option>
                        <option value="FREQ=MONTHLY">Monthly</option>
                        <option value="FREQ=YEARLY">Yearly</option>
                    </select>
                </div>

                <label className="calendar-form-checkbox">
                    Whole day
                    <input
                    type="checkbox"
                    checked={wholeDay}
                    onChange={ (e) => setWholeDay(e.target.checked)}
                    />
                </label>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">Place</label>
                    <input 
                    className="calendar-form-input" 
                    type="text" 
                    placeholder="Enter place"
                    value={place}
                    onChange={ (e) => setPlace(e.target.value)}
                    />
                </div>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">Note</label>
                    <input
                    className="calendar-form-input"
                    type="text" 
                    placeholder="Enter note"
                    value={note}
                    onChange={ (e) => setNote(e.target.value)}
                    />
                </div>
            </div>

            <div className="calendar-form-reminders">
                <label className="calendar-form-label">Reminders</label>
                <div className="calendar-form-reminder-row">
                    <input
                    className="calendar-form-input"
                    type="number"
                    min="0"
                    placeholder="Minutes before"
                    value={reminderInput}
                    onChange={(e) => setReminderInput(e.target.value)}
                    />
                
                    <button 
                    type="button"
                    className="calendar-form-reminder-btn" 
                    onClick={handleAddReminder}
                    >
                        + Add reminder
                    </button>
                </div>
                
                {reminders.length > 0 && (
                    <ul className="calendar-form-reminder-list">
                        {reminders.map( (reminder, index) => (
                            <li 
                            key={reminder.id ?? `new-${index}`} 
                            className="calendar-form-reminder-chip"
                            >
                                <span>{reminder.minutes_before} min before</span>
                                <button 
                                type="button"
                                className="calendar-form-reminder-remove"
                                onClick={() => handleRemoveReminder(index)}
                                aria-label="Remove reminder"
                                >
                                    X
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="calendar-form-actions">
                <button 
                type="submit" 
                className="calendar-form-submit"
                disabled={isUpdating}
                >
                    {isUpdating ? 'Saving...' : 'Save'}
                </button>
                <button 
                type="button" 
                className="calendar-form-cancel"
                onClick={onCancel}
                >
                    Cancel
                </button>
            </div>

            {updateError && <p className="calendar-form-error">{updateError}</p>}
        </form>
    )
}

export default CalendarEventEditForm;