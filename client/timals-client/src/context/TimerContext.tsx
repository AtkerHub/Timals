import { useEffect, useState, type ReactNode, createContext, useContext } from "react";
import type { TimerPreset } from "../types/models";
import apiClient from "../api/axios";

export interface TimerContextProps {
    presets: TimerPreset[],
    selectedPreset: TimerPreset | null,
    phase: TimerPhase,
    secondsLeft: number,
    currentCycle: number,
    isRunning: boolean,
    isLoading: boolean,
    error: string | null,
    isDeleting: boolean,
    deleteError: string | null,

    toggleRunning: () => void;
    handleReset: () => void;
    handlePresetChange: (presetId: string) => void;
    handlePresetAdded: (newPreset: TimerPreset) => void;
    handlePresetUpdated: (updatedPreset: TimerPreset) => void;
    handlePresetDelete: () => Promise<void>;
    formatTime: (totalSeconds: number) => string;
}

type TimerPhase = 'work' | 'break' | 'rest';

const TimerContext = createContext<TimerContextProps | undefined>(undefined);

export function TimerProvider( {children}: {children: ReactNode} ) {
    const [presets, setPresets] = useState<TimerPreset[]>([]);
        const [selectedPreset, setSelectedPreset] = useState<TimerPreset | null>(null);
    
        const [isLoading, setIsLoading] = useState(true);
        const [error, setError] = useState<string | null>(null);
    
        const [phase, setPhase] = useState<TimerPhase>('work');
        const [secondsLeft, setSecondsLeft] = useState(0);
        const [currentCycle, setCurrentCycle] = useState(1);
        const [isRunning, setIsRunning] = useState(false);
    
        const [isDeleting, setIsDeleting] = useState(false);
        const [deleteError, setDeleteError] = useState<string | null>(null);
    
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

        const handlePresetUpdated = (updatedPreset: TimerPreset) => {
            setPresets( (prev) => 
            prev.map( (preset) => 
            preset.id === updatedPreset.id ? updatedPreset : preset) );

            if (selectedPreset?.id === updatedPreset.id) {
                setSelectedPreset(updatedPreset);
                setIsRunning(false);
                setPhase('work');
                setCurrentCycle(1);
                setSecondsLeft(updatedPreset.worktime * 60);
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
        };

        const toggleRunning = () => {
            setIsRunning( (prev) => !prev);
        };

        return (
            <TimerContext.Provider
            value={{
                presets,
                selectedPreset,
                phase,
                secondsLeft,
                currentCycle,
                isRunning,
                isLoading,
                error,
                isDeleting,
                deleteError,
                toggleRunning,
                handleReset,
                handlePresetChange,
                handlePresetAdded,
                handlePresetUpdated,
                handlePresetDelete,
                formatTime,
            }}
            >
                {children}
            </TimerContext.Provider>
        )
}

export function useTimer() {
    const context = useContext(TimerContext);
    if (!context) {
        throw new Error('useTimer must be used within a TimerProvider')
    }
    return context;
}