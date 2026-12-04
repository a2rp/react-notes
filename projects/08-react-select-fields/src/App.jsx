import Footer from "./components/general/footer";
import Header from "./components/general/header";
import SessionPicker from "./components/projectSpecific/sessionPicker";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React Select Fields"
                shortName="WSP"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/08-react-select-fields"
            />
            <main className={styles.main}>
                <section className={styles.intro} aria-labelledby="page-title">
                    <p className={styles.eyebrow}>React practice / 08</p>
                    <h1 className={styles.title} id="page-title">
                        Choose a workshop session.
                    </h1>
                    <p className={styles.description}>
                        Pick a session to see when it meets and how many places are open.
                    </p>
                </section>

                <SessionPicker />

                <section className={styles.learning} aria-labelledby="learning-title">
                    <div className={styles.learningIntro}>
                        <p className={styles.eyebrow}>What you can learn</p>
                        <h2 className={styles.learningTitle} id="learning-title">
                            One choice keeps the page in sync.
                        </h2>
                    </div>
                    <div className={styles.learningCards}>
                        <article className={styles.learningCard}>
                            <span className={styles.cardNumber}>01</span>
                            <div>
                                <h3>Control the value</h3>
                                <p>React state keeps the selected option and the menu aligned.</p>
                            </div>
                        </article>
                        <article className={styles.learningCard}>
                            <span className={styles.cardNumber}>02</span>
                            <div>
                                <h3>Give options meaning</h3>
                                <p>A short session ID connects each menu option to its details.</p>
                            </div>
                        </article>
                        <article className={styles.learningCard}>
                            <span className={styles.cardNumber}>03</span>
                            <div>
                                <h3>Respond to a choice</h3>
                                <p>Selection changes update the details and clear an old request.</p>
                            </div>
                        </article>
                    </div>
                </section>
            </main>
            <Footer
                name="React Select Fields"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
