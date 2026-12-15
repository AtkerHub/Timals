import Timer from "../../components/Timer/Timer"; 
import "./TimerPage.css";

function TimerPage() {
    return (
        <div className="timer-page">
            <header className="timer-page-header">
                <h1 className="timer-page-title">Timer</h1>
                <p className="timer-page-subtitle">
                    Manage presets and run your focus sessions
                </p>
            </header>

            <section className="timer-page-card">
                <Timer/>
            </section>
        </div>
    );
}

export default TimerPage;