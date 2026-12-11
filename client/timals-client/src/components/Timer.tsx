import { useEffect, useState } from "react";
import type { TimerPreset } from "../types/models";
import apiClient from "../api/axios";
import TimerPresetForm from "./TimerPresetForm";

type TimerPhase = 'work' | 'break' | 'rest';

function Timer() {
    const [presets, setPresets] = useState<TimerPreset[]>([]);
    const [selectedPreset, setSelectedPreset] = useState<TimerPreset | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [phase, setPhase] = useState<TimerPhase>('work');
    const [secondsLeft, setSecondsLeft] = useState(0);
    const [currentCycle, setCurrentCycle] = useState(1);
    const [isRunning, setIsRunning] = useState(false);

    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>('');

    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);

    useEffect( () => {
        const fetchTimers = async () => {
        try {
            const response = await apiClient.get<TimerPreset[]>('/timer_presets/');
            setPresets(response.data);

            if (response.data.length > 0) {
                setSelectedPreset(response.data[0])
                setSecondsLeft(response.data[0].worktime * 60)
            }
        } catch {
            setError('Cant fetch TimerPresets');
        } finally {
            setIsLoading(false);
        }
    }

    fetchTimers();
    }, [])

    // Timer countdown
    useEffect( () => {
        if (!isRunning) return;

        const intervalId = setInterval( () => {
            setSecondsLeft( (prev) => 
                (prev > 0 ? prev - 1 : 0)
            );
        }, 1000);

        return () => clearInterval(intervalId);
    }, [isRunning]);

    // Phase change
    useEffect( () => {
        if (!isRunning || secondsLeft > 0 || !selectedPreset) return;

        if (phase === 'work') {
            if (currentCycle < selectedPreset.cycle) {
                setPhase('break');
                setSecondsLeft(selectedPreset.breaktime * 60);
            } else {
                setPhase('rest');
                setSecondsLeft(selectedPreset.resttime * 60);
            }
        } else if (phase === 'break') {
            setCurrentCycle( (prev) => prev + 1);
            setPhase('work');
            setSecondsLeft(selectedPreset.worktime * 60);
        } else if (phase === 'rest') {
            setIsRunning(false);
            setPhase('work');
            setCurrentCycle(1);
            setSecondsLeft(selectedPreset.worktime * 60);
        }
    }, [isRunning, secondsLeft, phase, currentCycle, selectedPreset])

    const formatTime = (totalSeconds: number) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    const handlePresetChange = (presetId: string) => {
        const found = presets.find( (preset) => preset.id === Number(presetId));
        if (!found) return; //If there is found preset, confirm that is not undefined (throws error otherwise)

        setIsRunning(false);
        setSelectedPreset(found);
        setPhase('work');
        setCurrentCycle(1);
        setSecondsLeft(found.worktime * 60);        
    }

    const handleReset = () => {
        if (!selectedPreset) return;

        setIsRunning(false);
        setPhase('work');
        setCurrentCycle(1);
        setSecondsLeft(selectedPreset.worktime * 60);    
    }
    
    const handlePresetAdded = (newPreset: TimerPreset) => {
        setPresets( (prev) => [...prev, newPreset])

        if (!selectedPreset) {
            setSelectedPreset(newPreset);
            setSecondsLeft(newPreset.worktime * 60);
        }
    }


    const handlePresetDelete = async () => {
        if (!selectedPreset) return;
        setIsDeleting(true);
        setDeleteError(null);

        try {
            await apiClient.delete(`/timer_presets/${selectedPreset.id}`);
            const remainingPresets = presets.filter( (preset) => preset.id !== selectedPreset.id);
            setPresets(remainingPresets);

            setIsRunning(false);
            setPhase('work');
            setCurrentCycle(1);

            if (remainingPresets.length > 0) {
                setSelectedPreset(remainingPresets[0]);
                setSecondsLeft(remainingPresets[0].worktime * 60);
            } else {
                setSelectedPreset(null);
                setSecondsLeft(0);
            }
        } catch {
            setDeleteError('Cant delete data');
        } finally {
            setIsDeleting(false);
        }
    }

    if (isLoading) return <p>Loading timer...</p>;
    if (error) return <p>{error}</p>;

    return (
        <>
        <h2>Timer</h2>

        <TimerPresetForm onPresetAdded={handlePresetAdded}/>



        {presets.length > 0 ? (
            <>
            <select
            value={selectedPreset?.id ?? ''}
            onChange={ (e) => handlePresetChange(e.target.value)}
            >
                {presets.map( (preset) => (
                    <option key={preset.id} value={preset.id}>
                        {preset.name} ({preset.worktime} / {preset.breaktime} / {preset.resttime} min) Cycles: {preset.cycle}
                    </option>
                ))}
            </select>

            <button onClick={handlePresetDelete} disabled={isDeleting}>
                Delete
            </button>
            {deleteError && <p>{deleteError}</p>}

            <p>Phase: {phase}</p>
            <p>Cycle: {currentCycle} / {selectedPreset?.cycle}</p>
            <h3>{formatTime(secondsLeft)}</h3>

            <button onClick={ () => setIsRunning( (prev) => !prev)}>
                {isRunning ? 'Pause' : 'Start'}
            </button>
            <button onClick={handleReset}>Reset</button>
            </>
        ) : (
            <p>No timer presets</p>
        )}
        </>
    )
}

export default Timer;