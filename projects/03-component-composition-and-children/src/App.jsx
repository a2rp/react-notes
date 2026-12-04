import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WelcomePanel from "./components/projectSpecific/welcomePanel";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="Component Composition and Children"
                shortName="CC"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/03-component-composition-and-children"
            />

            <main className={styles.main} aria-labelledby="page-title">
                <header className={styles.intro}>
                    <h1 className={styles.title} id="page-title">
                        Build pages with nested content
                    </h1>
                    <p className={styles.introduction}>
                        React components can wrap and display the JSX placed between their
                        opening and closing tags.
                    </p>
                </header>

                <WelcomePanel>
                    <h2 className={styles.panelTitle}>React building blocks</h2>
                    <p className={styles.panelText}>
                        Nest JSX between WelcomePanel tags to pass it through the children prop.
                    </p>
                    <ul className={styles.panelList}>
                        <li>A reusable page section</li>
                        <li>The content it wraps</li>
                        <li>A clear component boundary</li>
                    </ul>
                </WelcomePanel>

                <section className={styles.nextSteps} aria-labelledby="next-steps-title">
                    <h2 className={styles.sectionTitle} id="next-steps-title">
                        What to notice
                    </h2>
                    <p className={styles.sectionText}>
                        The words between WelcomePanel&apos;s opening and closing tags become its
                        children prop.
                    </p>
                </section>
            </main>

            <Footer
                name="Component Composition and Children"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;