import styles from "./styles.module.css";

const WelcomePanel = ({ children }) => {
    return (
        <section className={styles.panel} aria-label="Composed panel">
            <p className={styles.eyebrow}>Composed panel</p>
            <div className={styles.content}>{children}</div>
        </section>
    );
};

export default WelcomePanel;
