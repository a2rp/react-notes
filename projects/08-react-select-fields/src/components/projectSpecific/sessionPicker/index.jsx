import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import styles from "./styles.module.css";

const sessions = [
    {
        id: "wood-basics",
        title: "Woodworking basics",
        time: "Tuesday at 10:00",
        openSeats: 4,
    },
    {
        id: "bike-repair",
        title: "Bicycle repair",
        time: "Wednesday at 14:00",
        openSeats: 2,
    },
    {
        id: "pottery-intro",
        title: "Introduction to pottery",
        time: "Saturday at 11:00",
        openSeats: 6,
    },
];

const SessionPicker = () => {
    const [selectedSessionId, setSelectedSessionId] = useState("");
    const [bookedSessionId, setBookedSessionId] = useState("");

    const selectedSession = sessions.find((session) => session.id === selectedSessionId);
    const bookedSession = sessions.find((session) => session.id === bookedSessionId);

    const handleChange = (event) => {
        setSelectedSessionId(event.target.value);
        setBookedSessionId("");
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!selectedSessionId) {
            return;
        }

        setBookedSessionId(selectedSessionId);
    };

    const handleClear = () => {
        setSelectedSessionId("");
        setBookedSessionId("");
    };

    return (
        <section className={styles.sessionPicker} aria-labelledby="session-picker-title">
            <div className={styles.card}>
                <div className={styles.cardHeading}>
                    <div>
                        <p className={styles.eyebrow}>Session booking</p>
                        <h2 className={styles.title} id="session-picker-title">
                            Find a time that works.
                        </h2>
                    </div>
                    <p className={styles.introText}>
                        Choose one session to see its details and request a place.
                    </p>
                </div>

                <div className={styles.content}>
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <label className={styles.label} htmlFor="session-choice">
                            Workshop session
                        </label>
                        <div className={styles.selectWrap}>
                            <select
                                className={styles.select}
                                id="session-choice"
                                name="session"
                                value={selectedSessionId}
                                onChange={handleChange}
                                required
                                aria-describedby="session-help"
                            >
                                <option value="" disabled>
                                    Choose a session
                                </option>
                                {sessions.map((session) => (
                                    <option key={session.id} value={session.id}>
                                        {session.title} - {session.time}
                                    </option>
                                ))}
                            </select>
                            <FaChevronDown className={styles.selectIcon} aria-hidden="true" />
                        </div>
                        <p className={styles.helpText} id="session-help">
                            Choose one session before making a request.
                        </p>
                        <div className={styles.actions}>
                            <button className={styles.submitButton} type="submit">
                                Request a place
                            </button>
                            <button className={styles.clearButton} type="button" onClick={handleClear}>
                                Clear selection
                            </button>
                        </div>
                    </form>

                    <section
                        className={styles.details}
                        aria-labelledby="session-details-title"
                        aria-live="polite"
                    >
                        <p className={styles.eyebrow}>Your choice</p>
                        <h3 className={styles.detailsTitle} id="session-details-title">
                            Session details
                        </h3>
                        {selectedSession ? (
                            <>
                                <p className={styles.sessionName}>{selectedSession.title}</p>
                                <dl className={styles.facts}>
                                    <div>
                                        <dt>When</dt>
                                        <dd>{selectedSession.time}</dd>
                                    </div>
                                    <div>
                                        <dt>Open seats</dt>
                                        <dd>{selectedSession.openSeats}</dd>
                                    </div>
                                </dl>
                            </>
                        ) : (
                            <p className={styles.emptyDetails}>
                                Choose a session to see its details.
                            </p>
                        )}
                    </section>
                </div>

                <p className={bookedSession ? styles.confirmation : styles.status} role="status">
                    {bookedSession
                        ? `Your request is saved for ${bookedSession.title}.`
                        : "No session request has been saved."}
                </p>
            </div>
            <p className={styles.note}>
                This demo saves a session request in the page only. It does not contact a booking service.
            </p>
        </section>
    );
};

export default SessionPicker;
