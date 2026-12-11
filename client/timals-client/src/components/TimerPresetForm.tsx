import { useState, type SyntheticEvent } from "react";
import type { TimerPreset } from "../types/models";
import apiClient from "../api/axios";

interface TimerPresetFormProps {
    onPresetAdded: (newPreset: TimerPreset) => void;
}

function TimerPresetForm( {onPresetAdded}: TimerPresetFormProps) {
    const [name, setName] = useState('');
    const [worktime, setWorktime] = useState('10');
    const [breaktime, setBreaktime] = useState('2');
    const [resttime, setResttime] = useState('15');
    const [cycle, setCycle] = useState('1');

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        } else {
            setIsSubmitting(true);
            setSubmitError(null);
        }

        try {
            const response = await apiClient.post('/timer_presets/', {
                name: name,
                worktime: Number(worktime),
                breaktime: Number(breaktime),
                resttime: Number(resttime),
                cycle: Number(cycle),
            })

            onPresetAdded(response.data);

            setName('')
            setWorktime('10');
            setBreaktime('2');
            setResttime('15');
            setCycle('1');
        } catch {
            setSubmitError('Error during submit');
        } finally {
            setIsSubmitting(false);
        }
    }   

    return (
        <form onSubmit={handleSubmit}>
            <input type="text" 
            placeholder="Enter Timer name"
            value={name}
            onChange={ (e) => setName(e.target.value)}
            required
            />

            <label>
                <input type="number"
                min={1}
                value={worktime}
                onChange={ (e) => setWorktime(e.target.value)}
                required
                />
                Set time for work
            </label>
            

            <label>
                <input type="number"
                min={1}
                value={breaktime}
                onChange={ (e) => setBreaktime(e.target.value)}
                required
                />
                Set time for break
            </label>
            

            <label>
                <input type="number"
                min={1}
                value={resttime}
                onChange={ (e) => setResttime(e.target.value)}
                required
                />
                Set time for rest
            </label>
            

            <label>
                <input type="number"
                min={1}
                value={cycle}
                onChange={ (e) => setCycle(e.target.value)}
                required
                />
                Set how many work cycles
            </label>
            
            <button type="submit" disabled={isSubmitting}>
                Add Timer
            </button>
            {submitError && <p>{submitError}</p>}
        </form>
    );
}

export default TimerPresetForm;