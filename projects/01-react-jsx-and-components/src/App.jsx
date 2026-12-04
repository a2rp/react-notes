import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WelcomePanel from "./components/projectSpecific/welcomePanel";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React JSX and Components"
                shortName="RJC"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/01-react-jsx-and-components"
            />

            <main className={styles.main} aria-labelledby="page-title">
                <header className={styles.intro}>
                    <h1 className={styles.title} id="page-title">
                        Build your first React screen
                    </h1>
                    <p className={styles.introduction}>
                        Explore JSX and components through a simple workshop page.
                    </p>
                </header>

                <WelcomePanel />

                <section className={styles.nextSteps} id="next-steps">
                    <h2 className={styles.sectionTitle}>Your first step</h2>
                    <p className={styles.sectionText}>
                        Read the page as a component tree: the page contains a heading and a
                        workshop panel.
                    </p>
                </section>
            </main>

            <Footer
                name="React JSX and Components"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
