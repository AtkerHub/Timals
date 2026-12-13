import { useState } from "react";
import TimerPresetForm from "./TimerPresetForm";
import { useTimer } from "../context/TimerContext";
import TimerPresetEditForm from "./TimerPresetEditForm";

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

    if (isLoading) return <p>Loading timer...</p>;
    if (error) return <p>{error}</p>;

    return (
        <>
        <h2>Timer</h2>

        {allowManage && (<TimerPresetForm onPresetAdded={handlePresetAdded}/>)}

        {presets.length > 0 ? (
            <>
            <select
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
                <>
                <button onClick={ () => setIsEditing(true)}>
                    Edit
                </button>
                <button onClick={handlePresetDelete} disabled={isDeleting}>
                    Delete
                </button>
                </>
            )}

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

            {deleteError && <p>{deleteError}</p>}

            <p>Phase: {phase}</p>
            <p>Cycle: {currentCycle} / {selectedPreset?.cycle}</p>
            <h3>{formatTime(secondsLeft)}</h3>

            <button onClick={toggleRunning}>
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