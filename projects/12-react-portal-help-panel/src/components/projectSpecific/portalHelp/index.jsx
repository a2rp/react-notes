import { useState } from "react";
import { createPortal } from "react-dom";
import styles from "./styles.module.css";

const PortalHelp = () => {
    const [helpIsOpen, setHelpIsOpen] = useState(false);
    const [cardClickCount, setCardClickCount] = useState(0);

    const handleCardClick = () => {
        setCardClickCount((currentCount) => currentCount + 1);
    };

    return (
        <section className={styles.demoCard} onClick={handleCardClick}>
            <div className={styles.cardLabel}>
                <span className={styles.statusLight} aria-hidden="true" />
                OpenBench schedule
            </div>
            <h2 className={styles.cardTitle}>OpenBench workshop schedule</h2>
            <p className={styles.cardDescription}>
                This card clips its contents. Open the help panel to see how a portal can render
                outside this boundary.
            </p>

            <button
                className={styles.toggleButton}
                type="button"
                onClick={() => setHelpIsOpen((isOpen) => !isOpen)}
                aria-expanded={helpIsOpen}
                aria-controls="portal-help-panel"
            >
                {helpIsOpen ? "Hide help panel" : "Show help panel"}
            </button>

            <p className={styles.clickCount}>
                Clicks handled by the card: <strong>{cardClickCount}</strong>
            </p>
            <p className={styles.eventHint}>
                The help panel is outside this card in the DOM. Its clicks still reach this React
                click handler.
            </p>

            {helpIsOpen &&
                createPortal(
                    <aside
                        id="portal-help-panel"
                        className={styles.portalHelp}
                        aria-label="Workshop help"
                    >
                        <div className={styles.panelHeader}>
                            <span className={styles.panelIcon} aria-hidden="true">
                                ?
                            </span>
                            <div>
                                <p className={styles.panelEyebrow}>OpenBench support</p>
                                <h3>Workshop help</h3>
                            </div>
                        </div>
                        <p className={styles.panelText}>
                            Pick a session from the schedule, then use the registration form to
                            reserve your place.
                        </p>
                        <button
                            className={styles.closeButton}
                            type="button"
                            onClick={() => setHelpIsOpen(false)}
                        >
                            Close help panel
                        </button>
                    </aside>,
                    document.body,
                )}
        </section>
    );
};

export default PortalHelp;
