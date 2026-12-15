import { useState, type SyntheticEvent } from "react";
import { type Category } from "../../types/models";
import apiClient from "../../api/axios";
import "./CalendarForms.css";

interface CalendarEventFormProps {
    categories: Category[],
    onEventAdded: () => void;
}

function CalendarEventForm( {categories, onEventAdded}: CalendarEventFormProps) {
    const [name, setName] = useState<string>('');
    const [categoryId, setCategoryId] = useState<string>('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [wholeDay, setWholeDay] = useState(true);
    const [repeat, setRepeat] = useState<string>('');
    const [note, setNote] = useState<string>('');
    const [place, setPlace] = useState<string>('');

    const [reminders, setReminders] = useState<number[]>([]);
    const [reminderInput, setReminderInput] = useState('');

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>('');

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();

        if (endTime < startTime) {
            setSubmitError('End time cannot be earlier than start time');
            return;
        }

        setIsSubmitting(true);
        setSubmitError(null);

        try {
            await apiClient.post('/calendar_events/', {
                name: name.trim() || null,
                category_id: categoryId ? Number(categoryId) : null,
                start_time: startTime,
                end_time: endTime,
                whole_day: wholeDay,
                repeat: repeat || null,
                note: note || null,
                place: place || null,
                calendarreminders: reminders.map( (min) => ( {minutes_before: min} ) ),
            });

            onEventAdded();

            setName('');
            setCategoryId('');
            setStartTime('');
            setEndTime('');
            setWholeDay(true);
            setRepeat('');
            setNote('');
            setPlace('');

            setReminders([]);
            setReminderInput('');

            setIsSubmitting(false);
            setSubmitError('');
   
        } catch {
            setSubmitError('Cant add event');
        } finally {
            setIsSubmitting(false);
        }
    }

    const handleAddReminder = () => {
        const minutes = Number(reminderInput);
        if (!reminderInput || isNaN(minutes) || minutes < 0) return;

        setReminders( (prev) => [...prev, minutes] );
        setReminderInput('');
    }

    const handleRemoveReminder = (indexToRemove: number) => {
        setReminders( (prev) => prev.filter( (_, index) => index !== indexToRemove));       
    }

    const handleStartTimeChange = (newStart: string) => {
        setStartTime(newStart);

        if(!endTime || endTime < newStart) {
            setEndTime(newStart);
        }
    }

    return (
        <form className="calendar-form" onSubmit={handleSubmit}>
            <h4 className="calendar-form-title">New Event</h4>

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
                    onChange={ (e) => handleStartTimeChange(e.target.value)}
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
                        {reminders.map( (min, index) => (
                            <li key={index} className="calendar-form-reminder-chip">
                                <span>{min} min before</span>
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
                disabled={isSubmitting}
                >
                    {isSubmitting ? 'Adding...' : 'Add Event'}
                </button>
            </div>

            {submitError && <p className="calendar-form-error">{submitError}</p>}
        </form>
    )
}

export default CalendarEventForm;