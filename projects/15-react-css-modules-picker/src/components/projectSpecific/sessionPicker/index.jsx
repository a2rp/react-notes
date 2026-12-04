import { useState } from "react";
import styles from "./styles.module.css";

const sessions = [
    {
        id: "forms",
        title: "Accessible forms",
        day: "Tuesday",
        seatsLeft: 6,
    },
    {
        id: "testing",
        title: "Testing React interfaces",
        day: "Thursday",
        seatsLeft: 2,
    },
    {
        id: "routing",
        title: "Planning a page flow",
        day: "Saturday",
        seatsLeft: 0,
    },
];

const SessionPicker = () => {
    const [selectedId, setSelectedId] = useState(sessions[0].id);
    const selectedSession = sessions.find((session) => session.id === selectedId);

    return (
        <section className={styles.picker} aria-labelledby="picker-title">
            <header className={styles.heading}>
                <div className={styles.headingCopy}>
                    <p className={styles.eyebrow}>React practice / 15</p>
                    <h1 className={styles.title} id="picker-title">
                        Choose a session. Keep styles local.
                    </h1>
                    <p className={styles.introduction}>
                        Select an open workshop to see its component-local style. Each
                        card uses mapped classes from its own CSS Module.
                    </p>
                </div>
                <div className={styles.moduleMark} aria-label="CSS Modules">
                    <span className={styles.moduleMarkSymbol}>.m</span>
                    <span className={styles.moduleMarkLabel}>CSS Modules</span>
                </div>
            </header>

            <ul className={styles.sessionList} aria-label="Workshop sessions">
                {sessions.map((session, index) => {
                    const isSelected = selectedId === session.id;
                    const isFull = session.seatsLeft === 0;
                    const cardClassName = isSelected
                        ? `${styles.card} ${styles.cardSelected}`
                        : styles.card;
                    const availabilityClassName = isFull
                        ? styles.full
                        : session.seatsLeft <= 2
                          ? styles.limited
                          : styles.open;
                    const buttonClassName = isFull
                        ? `${styles.button} ${styles.buttonUnavailable}`
                        : styles.button;

                    return (
                        <li className={cardClassName} key={session.id}>
                            <div className={styles.cardTopline}>
                                <span className={styles.cardIndex}>
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <span
                                    className={`${styles.badge} ${availabilityClassName}`}
                                >
                                    {isFull
                                        ? "Full"
                                        : session.seatsLeft <= 2
                                          ? "Almost full"
                                          : "Seats open"}
                                </span>
                            </div>

                            <h2 className={styles.cardTitle}>{session.title}</h2>
                            <p className={styles.day}>{session.day}</p>
                            <p className={styles.seats}>
                                {isFull
                                    ? "No seats remaining"
                                    : `${session.seatsLeft} seats remaining`}
                            </p>

                            <button
                                className={buttonClassName}
                                type="button"
                                disabled={isFull}
                                aria-pressed={isSelected}
                                onClick={() => setSelectedId(session.id)}
                            >
                                {isFull
                                    ? "Unavailable"
                                    : isSelected
                                      ? "Selected"
                                      : "Choose session"}
                            </button>
                        </li>
                    );
                })}
            </ul>

            <p className={styles.selectionStatus} role="status">
                <span className={styles.selectionIndicator} aria-hidden="true" />
                Selected session: <strong>{selectedSession.title}</strong>
            </p>
        </section>
    );
};

export default SessionPicker;
