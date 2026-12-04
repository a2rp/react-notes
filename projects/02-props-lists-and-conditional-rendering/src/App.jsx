import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WelcomePanel from "./components/projectSpecific/welcomePanel";
import styles from "./App.module.css";

const workshops = [
    {
        id: "props",
        title: "Pass details as props",
        description: "Give a reusable component a title, description, and topic list.",
        topics: ["Props", "Reusable components"],
        spotsAvailable: true,
    },
    {
        id: "lists",
        title: "Render items from a list",
        description: "Use an array of workshop details to render each card.",
        topics: ["Arrays", "map()"],
        spotsAvailable: true,
    },
    {
        id: "conditions",
        title: "Show content conditionally",
        description: "Display an availability message only for workshops that have spaces.",
        topics: ["Conditions", "JSX"],
        spotsAvailable: false,
    },
];

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="Props, Lists and Conditional Rendering"
                shortName="PLCR"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/02-props-lists-and-conditional-rendering"
            />

            <main className={styles.main} aria-labelledby="page-title">
                <header className={styles.intro}>
                    <h1 className={styles.title} id="page-title">
                        Learn with a simple workshop list
                    </h1>
                    <p className={styles.introduction}>
                        Each workshop card receives its details as props, appears from a list,
                        and shows availability only when it applies.
                    </p>
                </header>

                <section className={styles.workshops} aria-label="Workshop list">
                    {workshops.map((workshop) => (
                        <WelcomePanel
                            key={workshop.id}
                            title={workshop.title}
                            description={workshop.description}
                            topics={workshop.topics}
                            spotsAvailable={workshop.spotsAvailable}
                        />
                    ))}
                </section>

                <section className={styles.nextSteps} aria-labelledby="next-steps-title">
                    <h2 className={styles.sectionTitle} id="next-steps-title">
                        What to notice
                    </h2>
                    <p className={styles.sectionText}>
                        The same component receives different props for each workshop, and the
                        list is rendered from an array.
                    </p>
                </section>
            </main>

            <Footer
                name="Props, Lists and Conditional Rendering"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;