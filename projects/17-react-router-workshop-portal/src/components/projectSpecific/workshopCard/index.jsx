import { FiArrowUpRight, FiClock } from "react-icons/fi";
import { Link } from "react-router";
import styles from "./styles.module.css";

const WorkshopCard = ({ workshop, compact = false }) => {
    return (
        <Link
            className={`${styles.card} ${compact ? styles.cardCompact : ""}`}
            to={`/sessions/${workshop.id}`}
        >
            <div className={styles.cardTop}>
                <span className={styles.topic}>{workshop.topicLabel}</span>
                <FiArrowUpRight className={styles.arrow} aria-hidden="true" />
            </div>
            <h3>{workshop.title}</h3>
            <p className={styles.description}>{workshop.description}</p>
            <div className={styles.cardMeta}>
                <span><FiClock aria-hidden="true" /> {workshop.duration}</span>
                <span>{workshop.level}</span>
            </div>
        </Link>
    );
};

export default WorkshopCard;
