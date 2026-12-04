import styles from "./styles.module.css";

const WelcomePanel = () => (
    <section className={styles.panel} aria-labelledby="workshop-title">
        <p className={styles.eyebrow}>Featured workshop</p>
        <h2 className={styles.title} id="workshop-title">
            Build your first useful interface
        </h2>
        <p className={styles.description}>
            A beginner workshop for turning a simple idea into a clear web page.
        </p>
        <a className={styles.link} href="#next-steps">
            See what comes next <span aria-hidden="true">-&gt;</span>
        </a>
    </section>
);

export default WelcomePanel;
