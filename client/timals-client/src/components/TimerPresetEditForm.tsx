import { useState, type SyntheticEvent } from "react";
import type { TimerPreset } from "../types/models";
import apiClient from "../api/axios";

interface TimerPresetEditFormProps {
    preset: TimerPreset,
    onPresetUpdated: (updatedPreset: TimerPreset) => void,
    onCancel: () => void;
}

function TimerPresetEditForm( {preset, onPresetUpdated, onCancel}: TimerPresetEditFormProps) {
    const [name, setName] = useState(preset.name);
    const [worktime, setWorktime] = useState(String(preset.worktime));
    const [breaktime, setBreaktime] = useState(String(preset.breaktime));
    const [resttime, setResttime] = useState(String(preset.resttime));
    const [cycle, setCycle] = useState(String(preset.cycle));

    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        } else {
            setIsUpdating(true);
            setUpdateError(null);
        }

        try {
            const response = await apiClient.patch<TimerPreset>(`/timer_presets/${preset.id}`, {
                name: name.trim(),
                worktime: Number(worktime),
                breaktime: Number(breaktime),
                resttime: Number(resttime),
                cycle: Number(cycle),
            })

            onPresetUpdated(response.data);
        } catch {
            setUpdateError('Error during submit');
        } finally {
            setIsUpdating(false);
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
            
            <button type="submit" disabled={isUpdating}>
                Save
            </button>
            <button type="button" onClick={onCancel}>
                Cancel
            </button>
            {updateError && <p>{updateError}</p>}
        </form>
    );
}

export default TimerPresetEditForm;