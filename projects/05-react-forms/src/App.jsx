import Footer from "./components/general/footer";
import Header from "./components/general/header";
import RequestForm from "./components/projectSpecific/requestForm";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React Forms"
                shortName="RF"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/05-react-forms"
            />

            <main className={styles.main} aria-labelledby="page-title">
                <header className={styles.intro}>
                    <h1 className={styles.title} id="page-title">
                        Workshop support request
                    </h1>
                    <p className={styles.introduction}>
                        Tell us who you are and where we can reply.
                    </p>
                </header>

                <RequestForm />

                <section className={styles.nextSteps} aria-labelledby="next-steps-title">
                    <h2 className={styles.sectionTitle} id="next-steps-title">
                        What to notice
                    </h2>
                    <p className={styles.sectionText}>
                        Each input reads from React state. Typing updates that state, and form
                        submission displays a local confirmation without reloading the page.
                    </p>
                </section>
            </main>

            <Footer
                name="React Forms"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;