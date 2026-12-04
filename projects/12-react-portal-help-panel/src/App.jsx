import Footer from "./components/general/footer";
import Header from "./components/general/header";
import PortalHelp from "./components/projectSpecific/portalHelp";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React Portal Help Panel"
                shortName="RPH"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/12-react-portal-help-panel"
            />
            <main className={styles.main}>
                <section className={styles.intro} aria-labelledby="page-title">
                    <p className={styles.eyebrow}>React practice / 12</p>
                    <h1 className={styles.title} id="page-title">
                        Let help escape the card.
                    </h1>
                    <p className={styles.description}>
                        The schedule card clips its contents. Open the help panel to see a portal
                        render outside that boundary.
                    </p>
                </section>
                <PortalHelp />
            </main>
            <Footer
                name="React Portal Help Panel"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
