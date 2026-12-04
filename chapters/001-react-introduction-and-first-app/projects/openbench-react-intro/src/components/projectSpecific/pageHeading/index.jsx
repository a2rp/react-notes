import styles from "./styles.module.css";

const PageHeading = () => (
    <section className={styles.heading} aria-labelledby="page-title">
        <p className={styles.eyebrow}>OpenBench</p>
        <h1 className={styles.title} id="page-title">
            Learn React by building a real screen
        </h1>
        <p className={styles.description}>
            Start with one page, understand its pieces, and make it more useful as you learn.
        </p>
    </section>
);

export default PageHeading;
