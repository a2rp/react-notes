import styles from "./styles.module.css";

const WelcomePanel = () => {
    return (
        <section className={styles.panel} aria-labelledby="panel-title">
            <p className={styles.label}>Core idea</p>
            <h2 className={styles.title} id="panel-title">
                Two connected ideas
            </h2>
            <p className={styles.description}>
                An event handler runs when an event occurs. The <code>useState</code> Hook gives a
                component a value it can update.
            </p>
            <ul className={styles.concepts}>
                <li>A click calls a handler</li>
                <li>A state update changes the value</li>
                <li>React renders with the new value</li>
            </ul>
        </section>
    );
};

export default WelcomePanel;