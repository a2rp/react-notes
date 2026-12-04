import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WelcomePanel from "./components/projectSpecific/welcomePanel";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="Events and State"
                shortName="ES"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/04-events-and-state"
            />

            <main className={styles.main} aria-labelledby="page-title">
                <header className={styles.intro}>
                    <h1 className={styles.title} id="page-title">
                        How React responds to actions
                    </h1>
                    <p className={styles.introduction}>
                        Events let an interface respond to a person&apos;s actions. State stores
                        values that can change while the page is open.
                    </p>
                </header>

                <WelcomePanel />

                <section className={styles.nextSteps} aria-labelledby="next-steps-title">
                    <h2 className={styles.sectionTitle} id="next-steps-title">
                        What to notice
                    </h2>
                    <p className={styles.sectionText}>
                        This page introduces the concepts. In a later example, a button will update
                        state and change the screen.
                    </p>
                </section>
            </main>

            <Footer
                name="Events and State"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;