import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WorkshopUpdate from "./components/projectSpecific/workshopUpdate";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React Textareas"
                shortName="RT"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/06-react-textareas"
            />

            <main className={styles.main} aria-labelledby="page-title">
                <header className={styles.intro}>
                    <h1 className={styles.title} id="page-title">
                        Share a workshop update
                    </h1>
                    <p className={styles.introduction}>
                        Write a short update for the people attending your workshop.
                    </p>
                </header>

                <WorkshopUpdate />

                <section className={styles.nextSteps} aria-labelledby="next-steps-title">
                    <h2 className={styles.sectionTitle} id="next-steps-title">
                        What to notice
                    </h2>
                    <p className={styles.sectionText}>
                        The textarea value comes from React state. Typing updates the state and
                        character count. Saving trims the message and displays a preview.
                    </p>
                </section>
            </main>

            <Footer
                name="React Textareas"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;