import { useEffect, useState } from "react";
import type { TimerPreset } from "../types/models";
import apiClient from "../api/axios";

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
    

    if (isLoading) return <p>Loading timer...</p>;
    if (error) return <p>{error}</p>;
    if (presets.length === 0) return <p>No timer presets</p>;

    return (
        <>
        <h2>Timer</h2>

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

        <p>Phase: {phase}</p>
        <p>Cycle: {currentCycle} / {selectedPreset?.cycle}</p>
        <h3>{formatTime(secondsLeft)}</h3>

        <button onClick={ () => setIsRunning( (prev) => !prev)}>
            {isRunning ? 'Pause' : 'Start'}
        </button>
        <button onClick={handleReset}>Reset</button>
        </>
    )
}

export default Timer;