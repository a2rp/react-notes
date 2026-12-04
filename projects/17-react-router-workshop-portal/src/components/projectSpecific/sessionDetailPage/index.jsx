import { FiArrowLeft, FiCheck } from "react-icons/fi";
import { Link, useParams } from "react-router";
import { workshops } from "../workshops";
import styles from "./styles.module.css";

const SessionDetailPage = () => {
    const { sessionId } = useParams();
    const workshop = workshops.find((item) => item.id === sessionId);

    if (!workshop) {
        return (
            <section className={styles.page} aria-labelledby="missing-session-title">
                <p className={styles.kicker}>SESSION LOOKUP / NO MATCH</p>
                <h2 id="missing-session-title">This session is off the map.</h2>
                <p className={styles.lead}>
                    The address includes an ID that does not match a workshop in this directory.
                </p>
                <Link className={styles.backLink} to="/sessions">
                    <FiArrowLeft aria-hidden="true" /> Return to all workshops
                </Link>
            </section>
        );
    }

    return (
        <article className={styles.page} aria-labelledby="session-title">
            <Link className={styles.backLink} to={`/sessions?topic=${workshop.topic}`}>
                <FiArrowLeft aria-hidden="true" /> Back to {workshop.topicLabel.toLowerCase()} workshops
            </Link>
            <p className={styles.kicker}>SESSION DETAIL / {workshop.topicLabel}</p>
            <h2 id="session-title">{workshop.title}</h2>
            <p className={styles.lead}>{workshop.description}</p>

            <div className={styles.sessionMeta}>
                <span>{workshop.duration}</span>
                <span>{workshop.level}</span>
                <span>Guided session</span>
            </div>

            <section className={styles.takeaway} aria-labelledby="takeaway-title">
                <p className={styles.kicker}>WHAT YOU WILL MAKE</p>
                <h3 id="takeaway-title">A practical takeaway</h3>
                <p>{workshop.takeaway}</p>
            </section>

            <section className={styles.agenda} aria-labelledby="agenda-title">
                <p className={styles.kicker}>SESSION PLAN</p>
                <h3 id="agenda-title">Three focused steps</h3>
                <ol>
                    {workshop.agenda.map((step) => (
                        <li key={step}>
                            <FiCheck aria-hidden="true" />
                            <span>{step}</span>
                        </li>
                    ))}
                </ol>
            </section>
        </article>
    );
};

export default SessionDetailPage;
