import { useState } from "react";
import styles from "./styles.module.css";

const sessions = [
    { id: "intro", title: "React foundations", attendees: 18 },
    { id: "forms", title: "Forms in practice", attendees: 12 },
    { id: "testing", title: "Testing components", attendees: 9 },
];

const WorkshopReport = () => {
    const [showDetails, setShowDetails] = useState(false);

    return (
        <section className={styles.report} aria-labelledby="report-title">
            <p className={styles.eyebrow}>Workshop data</p>
            <h2 className={styles.title} id="report-title">
                Workshop report
            </h2>
            <p className={styles.summary}>{sessions.length} sessions are available.</p>

            <button
                className={styles.toggleButton}
                type="button"
                aria-expanded={showDetails}
                aria-controls="session-list"
                onClick={() => setShowDetails((isVisible) => !isVisible)}
            >
                {showDetails ? "Hide sessions" : "Show sessions"}
            </button>

            <ul className={styles.sessionList} id="session-list" hidden={!showDetails}>
                {sessions.map((session) => (
                    <li className={styles.session} key={session.id}>
                        <span>{session.title}</span>
                        <strong>{session.attendees} attendees</strong>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default WorkshopReport;
