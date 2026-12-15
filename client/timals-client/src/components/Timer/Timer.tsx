import { useState } from "react";
import TimerPresetForm from "./TimerPresetForm";
import { useTimer } from "../../context/TimerContext";
import TimerPresetEditForm from "./TimerPresetEditForm";
import "./Timer.css";

interface TimerProps {
    allowManage?: boolean,
}

function Timer( {allowManage = true}: TimerProps) {
    const {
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
    } = useTimer();

    const [isEditing, setIsEditing] = useState(false);

    if (isLoading) return <p className="timer-status">Loading timer...</p>;
    if (error) return <p className="timer-error">{error}</p>;

    return (
        <div className="timer">
            <h2 className="timer-title">Timer</h2>

            {allowManage && (<TimerPresetForm onPresetAdded={handlePresetAdded}/>)}

            {presets.length > 0 ? (
                <>
                <div className="timer-preset-bar">
                    <select
                    className="timer-select"
                    value={selectedPreset?.id ?? ''}
                    onChange={ (e) => {
                        handlePresetChange(e.target.value);
                        setIsEditing(false);
                    }}
                    >
                        {presets.map( (preset) => (
                            <option key={preset.id} value={preset.id}>
                                {preset.name} ({preset.worktime} / {preset.breaktime} / {preset.resttime} min) Cycles: {preset.cycle}
                            </option>
                        ))}
                    </select>

                    {allowManage && (
                        <div className="timer-manage-actions">
                            <button
                            type="button"
                            className="timer-btn"
                            onClick={ () => setIsEditing(true)}
                            >
                                Edit
                            </button>
                            
                            <button 
                            type="button"
                            className="timer-btn-danger"
                            onClick={handlePresetDelete} 
                            disabled={isDeleting}
                            >
                                Delete
                            </button>
                        </div>
                )}
                </div>
                
                {allowManage && isEditing && selectedPreset && (
                    <TimerPresetEditForm
                    preset={selectedPreset}
                    onPresetUpdated={(updated) => {
                        handlePresetUpdated(updated);
                        setIsEditing(false);
                    }}
                    onCancel={() => setIsEditing(false)}
                    />
                )}

                {deleteError && <p className="timer-error">{deleteError}</p>}

                <div className="timer-display">
                    <div className="timer-meta">
                        <span className="timer-badge timer-badge-phase">
                            {phase}
                        </span>
                        <span className="timer-badge timer-badge-cycle">
                            Cycle: {currentCycle} / {selectedPreset?.cycle}
                        </span>
                    </div>
                

                <div className="timer-clock">{formatTime(secondsLeft)}</div>

                <div className="timer-controls">
                    <button 
                    type="button"
                    className="timer-btn-primary"
                    onClick={toggleRunning}
                    >
                        {isRunning ? 'Pause' : 'Start'}
                    </button>
                    
                    <button
                    type="button"
                    className="timer-btn" 
                    onClick={handleReset}
                    >
                        Reset
                    </button>
                </div>
                </div>
                </>
            ) : (
                <p className="timer-empty">No timer presets</p>
            )}
        </div>
    )
}

export default Timer;