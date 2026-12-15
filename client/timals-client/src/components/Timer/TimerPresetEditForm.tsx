import { useState, type SyntheticEvent } from "react";
import type { TimerPreset } from "../../types/models";
import apiClient from "../../api/axios";
import "./TimerForms.css";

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
            setUpdateError('Error during update');
        } finally {
            setIsUpdating(false);
        }
    }   

    return (
        <form className="timer-form" onSubmit={handleSubmit}>
            <h4 className="timer-form-title">Edit Preset</h4>

            <div className="timer-form-grid">
                <div className="timer-form-field is-full">
                    <label className="timer-form-label">Preset name</label>
                    <input 
                    className="timer-form-input"
                    type="text" 
                    placeholder="Enter Timer name"
                    value={name}
                    onChange={ (e) => setName(e.target.value)}
                    required
                    />
                </div>

                <div className="timer-form-field">
                    <label className="timer-form-label">Work (min)</label>
                    <input 
                    className="timer-form-input"
                    type="number"
                    min={1}
                    value={worktime}
                    onChange={ (e) => setWorktime(e.target.value)}
                    required
                    />
                </div>

                <div className="timer-form-field">
                    <label className="timer-form-label">Break (min)</label>
                    <input 
                    className="timer-form-input"
                    type="number"
                    min={1}
                    value={breaktime}
                    onChange={ (e) => setBreaktime(e.target.value)}
                    required
                    />
                </div>

                <div className="timer-form-field">
                    <label className="timer-form-label">Rest (min)</label>
                    <input
                    className="timer-form-input"
                    type="number"
                    min={1}
                    value={resttime}
                    onChange={ (e) => setResttime(e.target.value)}
                    required
                    />
                </div>

                <div className="timer-form-field">
                    <label className="timer-form-label">Cycles (min)</label>
                    <input 
                    className="timer-form-input"
                    type="number"
                    min={1}
                    value={cycle}
                    onChange={ (e) => setCycle(e.target.value)}
                    required
                    />
                </div>
            </div>

            <div className="timer-form-actions">
                <button
                type="submit"
                className="timer-form-submit"
                disabled={isUpdating}
                >
                    {isUpdating ? 'Saving...' : 'Save'}
                </button>
                
                <button
                type="button"
                className="timer-form-cancel"
                onClick={onCancel}
                >
                    Cancel
                </button>
            </div>

        
            {updateError && <p className="timer-form-error">{updateError}</p>}
        </form>
    );
}

export default TimerPresetEditForm;