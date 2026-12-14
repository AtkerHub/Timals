import { act, useEffect, useState, type SyntheticEvent } from "react";
import type { ActivityLog } from "../types/models";
import apiClient from "../api/axios";

interface ActivityLogsProps {
    activityId: number,
    onStreakChange: (activityId: number, streak: number) => void;
}

type RangeFilter = '30days' | 'year' | 'all';

function ActivityLogs( {activityId, onStreakChange}: ActivityLogsProps) {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    
    const [rangeFilter, setRangeFilter] = useState<RangeFilter>('30days');
    const [daysToGenerate, setDaysToGenerate] = useState('7');

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isGenerating, setIsGenerating] = useState(false);
    const [togglingId, setTogglingId] = useState<number | null>(null);

    const fetchLogs = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await apiClient.get<ActivityLog[]>(`/activities/${activityId}/logs`, {
                params: { range_filter: rangeFilter},
            });
            
            setLogs(response.data);
        } catch {
            setError('Cant fetch activity logs');
        } finally {
            setIsLoading(false);
        }
        
    };

    useEffect( () => {
        fetchLogs();
    }, [activityId, rangeFilter])


    const handleGenerateLogs= async (e: SyntheticEvent) => {
        e.preventDefault();

        if(!activityId) {
            return;
        } else {
            setIsGenerating(true);
            setError(null);
        }

        try {
            const response = await apiClient.post<ActivityLog[]>(
                `/activities/${activityId}/generate_logs`,
                null,
                { params: { for_days: Number(daysToGenerate) } }
            );

            setLogs( (prev) => [...prev, ...response.data])
        } catch {
            setError('Cant generat activity logs');
        } finally {
            setIsGenerating(false);
        }
    };


    const handleToggleLog = async (log: ActivityLog) => {
        setTogglingId(log.id);
        setError(null);

        try {
            const response = await apiClient.patch<ActivityLog>(
                `/activity_logs/${log.id}`,
                { finished: !log.finished }
            );

            setLogs( (prev) => 
            prev.map( (activitylog) => (activitylog.id === log.id ? response.data : activitylog) ) );
        } catch {
            setError('Cant toggle activity log');
        } finally {
            setTogglingId(null);
        }
        
    }

    const calculateLongestStreak = (logsList: ActivityLog[]) => {
        let currentStreak = 0;
        let maxStreak = 0;

        for (const log of logsList) {
            if (log.finished) {
                currentStreak += 1;
                if(currentStreak > maxStreak) {
                    maxStreak = currentStreak;
                }
            } else {
                currentStreak = 0;
            }
        }
        return maxStreak;
    }

    useEffect( () => {
        const streak = calculateLongestStreak(logs);
        onStreakChange(activityId, streak);
    }, [logs, activityId, onStreakChange] )

    return (
        <>
        <select 
        value={rangeFilter}
        onChange={ (e) => setRangeFilter(e.target.value as RangeFilter)}
        >
            <option value="30days">30 days</option>
            <option value="year">This year</option>
            <option value="all">All time</option>
        </select>

        <input type="number"
        value={daysToGenerate}
        min={1}
        onChange={ (e) => setDaysToGenerate(e.target.value)}
        required
        />

        <button type="button"
        disabled={isGenerating}
        onClick={handleGenerateLogs}
        >
            Generate days
        </button>

        {error && <p>{error}</p>}

        {isLoading ? (
            <p>Loading logs...</p>
        ) : logs.length > 0 ? (
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', maxWidth: '100%'}}>
                {logs.map( (log) => (
                    <label key={log.id} title={log.date} style={ { flexShrink: 0 } }>
                        <input type="checkbox"
                        checked={log.finished}
                        disabled={togglingId === log.id}
                        onChange={ () => handleToggleLog(log)}/>
                    </label>
                ))}
            </div>
        ) : (
            <p>No logs yet</p>
        )}
        </>
        
    );
}

export default ActivityLogs;