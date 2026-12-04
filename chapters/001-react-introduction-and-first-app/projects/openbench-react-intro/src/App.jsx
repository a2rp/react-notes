import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WelcomePanel from "./components/projectSpecific/welcomePanel";
import styles from "./App.module.css";

const App = () => (
    <div className={styles.page}>
        <Header
            name="OpenBench React Intro"
            shortName="ORI"
            logoSrc="/logo.png"
            repositoryUrl="https://github.com/a2rp/reactjs/tree/main/chapters/001-react-introduction-and-first-app/projects/openbench-react-intro"
        />

        <main className={styles.main}>
            <header className={styles.intro}>
                <p className={styles.eyebrow}>OpenBench</p>
                <h1>Learn React by building a real screen</h1>
                <p className={styles.introText}>
                    Start with one page, understand its pieces, and make it more useful as you learn.
                </p>
            </header>

            <WelcomePanel />

            <section className={styles.nextStep} id="next-steps">
                <h2>Your first step</h2>
                <p>
                    Read the page as a component tree: the page contains a heading and a workshop panel.
                </p>
            </section>
        </main>

        <Footer
            name="OpenBench React Intro"
            developerName="Ashish Ranjan"
            websiteUrl="https://www.ashishranjan.net"
        />
    </div>
);

export default App;
