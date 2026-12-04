import styles from "./styles.module.css";

const routingConcepts = [
    {
        number: "01",
        title: "Routes match the URL",
        description: "A route connects a path such as /sessions to the view for that page.",
    },
    {
        number: "02",
        title: "Nested views share a layout",
        description: "The workshop layout stays in place while an Outlet renders the selected page.",
    },
    {
        number: "03",
        title: "The URL can carry data",
        description: "Path parameters select a session, and a query parameter filters the list.",
    },
];

const AboutPage = () => {
    return (
        <section className={styles.page} aria-labelledby="about-title">
            <p className={styles.kicker}>ABOUT THIS ROUTE MAP / 03</p>
            <h2 id="about-title">A small app with a real address bar.</h2>
            <p className={styles.lead}>
                This directory keeps navigation visible so you can follow how each URL selects a
                view and how browser history remembers the journey.
            </p>

            <div className={styles.conceptList}>
                {routingConcepts.map((concept) => (
                    <article className={styles.concept} key={concept.number}>
                        <span>{concept.number}</span>
                        <div>
                            <h3>{concept.title}</h3>
                            <p>{concept.description}</p>
                        </div>
                    </article>
                ))}
            </div>

            <p className={styles.note}>
                Try opening a session, changing the topic filter, then use your browser's back
                button to revisit the previous URL.
            </p>
        </section>
    );
};

export default AboutPage;
