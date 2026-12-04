import Footer from "./components/general/footer";
import Header from "./components/general/header";
import RadioChoice from "./components/projectSpecific/radioChoice";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React Radio Choice"
                shortName="RRC"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/11-react-radio-choice"
            />
            <main className={styles.main}>
                <section className={styles.intro} aria-labelledby="page-title">
                    <p className={styles.eyebrow}>React practice / 11</p>
                    <h1 className={styles.title} id="page-title">
                        Choose a workshop time
                    </h1>
                    <p className={styles.description}>
                        Select the session that works best for you.
                    </p>
                </section>
                <RadioChoice />
            </main>
            <Footer
                name="React Radio Choice"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
