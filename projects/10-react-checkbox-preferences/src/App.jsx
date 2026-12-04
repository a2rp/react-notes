import CheckboxPreferences from "./components/projectSpecific/checkboxPreferences";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React Checkbox Preferences"
                shortName="RCP"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/10-react-checkbox-preferences"
            />
            <main className={styles.main}>
                <section className={styles.intro} aria-labelledby="page-title">
                    <p className={styles.eyebrow}>React practice / 10</p>
                    <h1 className={styles.title} id="page-title">
                        Choose what you want to learn.
                    </h1>
                    <p className={styles.description}>
                        Pick the topics that interest you, accept the workshop terms, and review
                        your choices.
                    </p>
                </section>
                <CheckboxPreferences />
            </main>
            <Footer
                name="React Checkbox Preferences"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
