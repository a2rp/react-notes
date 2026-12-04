import styles from "./styles.module.css";

const NextSteps = () => (
    <section className={styles.section} id="next-steps" aria-labelledby="next-steps-title">
        <h2 className={styles.title} id="next-steps-title">
            Your first step
        </h2>
        <p className={styles.description}>
            Read the page as a component tree: the page contains a heading and a workshop panel.
        </p>
    </section>
);

export default NextSteps;
