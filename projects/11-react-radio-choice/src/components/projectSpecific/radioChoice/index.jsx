import { useState } from "react";
import styles from "./styles.module.css";

const sessions = [
    { id: "morning", label: "Morning session", time: "9:30 AM" },
    { id: "afternoon", label: "Afternoon session", time: "1:30 PM" },
    { id: "evening", label: "Evening session", time: "5:30 PM" },
];

const RadioChoice = () => {
    const [selectedSessionId, setSelectedSessionId] = useState("");
    const [savedSessionId, setSavedSessionId] = useState("");

    const selectedSession = sessions.find((session) => session.id === selectedSessionId);
    const savedSession = sessions.find((session) => session.id === savedSessionId);

    const handleSessionChange = (event) => {
        setSelectedSessionId(event.target.value);
        setSavedSessionId("");
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const sessionId = formData.get("session");
        setSavedSessionId(sessionId);
    };

    const handleReset = () => {
        setSelectedSessionId("");
        setSavedSessionId("");
    };

    return (
        <section className={styles.choiceSection} aria-labelledby="session-title">
            <div className={styles.card}>
                <div className={styles.cardHeader}>
                    <div>
                        <p className={styles.eyebrow}>Choose one session</p>
                        <h2 className={styles.title} id="session-title">
                            Available sessions
                        </h2>
                    </div>
                    <p className={styles.description}>
                        Each time has a different place in the day. Pick the one that suits you.
                    </p>
                </div>

                <div className={styles.content}>
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <fieldset className={styles.sessionGroup}>
                            <legend>Workshop times</legend>
                            <div className={styles.sessionList}>
                                {sessions.map((session, index) => {
                                    const inputId = `session-${session.id}`;

                                    return (
                                        <label className={styles.sessionOption} htmlFor={inputId} key={session.id}>
                                            <input
                                                id={inputId}
                                                type="radio"
                                                name="session"
                                                value={session.id}
                                                checked={selectedSessionId === session.id}
                                                onChange={handleSessionChange}
                                                required={index === 0}
                                            />
                                            <span className={styles.optionText}>
                                                <span className={styles.optionLabel}>{session.label}</span>
                                                <span className={styles.optionTime}>{session.time}</span>
                                            </span>
                                            <span className={styles.optionMark} aria-hidden="true">
                                                {selectedSessionId === session.id ? "Selected" : "Choose"}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <div className={styles.actions}>
                            <button className={styles.saveButton} type="submit">
                                Save session
                            </button>
                            <button className={styles.resetButton} type="button" onClick={handleReset}>
                                Reset choice
                            </button>
                        </div>
                    </form>

                    <section
                        className={styles.summary}
                        aria-labelledby="summary-title"
                        aria-live="polite"
                    >
                        <div className={styles.summaryHeader}>
                            <p className={styles.eyebrow}>Selected time</p>
                            <h3 id="summary-title">Your selection</h3>
                        </div>

                        {selectedSession ? (
                            <div className={styles.selectedSession}>
                                <span className={styles.sessionTime}>{selectedSession.time}</span>
                                <span className={styles.sessionLabel}>{selectedSession.label}</span>
                            </div>
                        ) : (
                            <p className={styles.emptySummary}>No session selected yet.</p>
                        )}

                        <p className={styles.status} role="status">
                            {savedSession
                                ? `Your choice of ${savedSession.label.toLowerCase()} was saved in this page.`
                                : "Choose a time and save it to keep a local confirmation."}
                        </p>
                    </section>
                </div>
            </div>
            <p className={styles.localNote}>
                This is a local demonstration. It does not create a workshop booking.
            </p>
        </section>
    );
};

export default RadioChoice;
