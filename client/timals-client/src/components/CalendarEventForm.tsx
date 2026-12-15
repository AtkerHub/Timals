import { useState, type SyntheticEvent } from "react";
import { type Category } from "../types/models";
import apiClient from "../api/axios";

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

    const handleEndTimeChange = (newStart: string) => {
        setStartTime(newStart);

        if(!endTime) {
            setEndTime(newStart);
        }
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
            onChange={ (e) => handleEndTimeChange(e.target.value)}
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
            />

            <input type="text" 
            placeholder="Enter place"
            value={place}
            onChange={ (e) => setPlace(e.target.value)}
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
                        {reminders.map((min, index) => (
                            <li key={index}>
                                {min} min before
                                <button type="button" onClick={() => handleRemoveReminder(index)}>
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <button type="submit" disabled={isSubmitting}>
                Add Event
            </button>

            {submitError && <p>{submitError}</p>}
        </form>
    )
}

export default CalendarEventForm;