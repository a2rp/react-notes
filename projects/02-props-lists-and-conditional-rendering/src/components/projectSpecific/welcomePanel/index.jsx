import styles from "./styles.module.css";

const WelcomePanel = ({ title, description, topics = [], spotsAvailable = false }) => {
    return (
        <article className={styles.card}>
            <div className={styles.cardHeader}>
                <p className={styles.label}>Workshop</p>
                {spotsAvailable && <span className={styles.availability}>Spaces available</span>}
            </div>

            <h3 className={styles.title}>{title}</h3>
            <p className={styles.description}>{description}</p>

            <ul className={styles.topics} aria-label={`${title} topics`}>
                {topics.map((topic) => (
                    <li className={styles.topic} key={topic}>
                        {topic}
                    </li>
                ))}
            </ul>
        </article>
    );
};

export default WelcomePanel;
