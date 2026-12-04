import { useState } from "react";
import styles from "./styles.module.css";

const sessions = [
    {
        id: "visual-hierarchy",
        title: "Visual hierarchy",
        category: "Interface design",
        day: "Tuesday, 10:00 AM",
        seatsFilled: 14,
        capacity: 20,
        status: "Open",
    },
    {
        id: "responsive-layouts",
        title: "Responsive layouts",
        category: "Layout studio",
        day: "Thursday, 2:30 PM",
        seatsFilled: 18,
        capacity: 20,
        status: "Filling soon",
    },
];

const SessionCard = ({ session, isSelected, onSelect }) => {
    const percentFilled = Math.round((session.seatsFilled / session.capacity) * 100);
    const cardClassName = isSelected
        ? `${styles.card} ${styles.selected}`
        : styles.card;
    const statusClassName =
        session.status === "Open" ? styles.statusOpen : styles.statusFilling;

    return (
        <article className={cardClassName}>
            <div className={styles.cardTopline}>
                <p className={styles.category}>{session.category}</p>
                <span className={`${styles.status} ${statusClassName}`}>
                    {session.status}
                </span>
            </div>

            <h2 className={styles.cardTitle}>{session.title}</h2>
            <p className={styles.sessionDay}>{session.day}</p>

            <div
                className={styles.seatMeter}
                role="progressbar"
                aria-label={`${session.title} seats filled`}
                aria-valuemin={0}
                aria-valuemax={session.capacity}
                aria-valuenow={session.seatsFilled}
            >
                <span
                    className={styles.seatMeterFill}
                    style={{ width: `${percentFilled}%` }}
                />
            </div>
            <p className={styles.seatCount}>
                <span>Seats filled</span>
                <strong>
                    {session.seatsFilled} <span>/ {session.capacity}</span>
                </strong>
            </p>

            <button
                className={styles.selectButton}
                type="button"
                aria-pressed={isSelected}
                onClick={onSelect}
            >
                {isSelected ? "Selected" : "Choose session"}
            </button>
        </article>
    );
};

const WorkshopSchedule = () => {
    const [selectedId, setSelectedId] = useState(sessions[0].id);
    const selectedSession = sessions.find((session) => session.id === selectedId);

    return (
        <section className={styles.schedule} aria-labelledby="schedule-title">
            <div className={styles.heading}>
                <p className={styles.eyebrow}>React practice / 14</p>
                <h1 className={styles.title} id="schedule-title">
                    Style is part of the component.
                </h1>
                <p className={styles.description}>
                    Pick a workshop and watch its selected style change. Each seat meter
                    reads its width from the session data.
                </p>
            </div>

            <div className={styles.sessionGrid} aria-label="Available workshops">
                {sessions.map((session) => (
                    <SessionCard
                        key={session.id}
                        session={session}
                        isSelected={selectedId === session.id}
                        onSelect={() => setSelectedId(session.id)}
                    />
                ))}
            </div>

            <p className={styles.selectionNote} role="status">
                Selected workshop: <strong>{selectedSession.title}</strong>
            </p>
        </section>
    );
};

export default WorkshopSchedule;
