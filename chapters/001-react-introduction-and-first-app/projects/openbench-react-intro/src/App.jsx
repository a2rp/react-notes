import { useEffect } from "react";
import { useOverlayScrollbars } from "overlayscrollbars-react";
import "overlayscrollbars/overlayscrollbars.css";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import NextSteps from "./components/projectSpecific/nextSteps";
import PageHeading from "./components/projectSpecific/pageHeading";
import WelcomePanel from "./components/projectSpecific/welcomePanel";
import styles from "./App.module.css";

const App = () => {
    const [initializeOverlayScrollbars] = useOverlayScrollbars({
        options: {
            scrollbars: {
                autoHide: "move",
                theme: "os-theme-light",
            },
        },
    });

    useEffect(() => {
        initializeOverlayScrollbars(document.body);
    }, [initializeOverlayScrollbars]);

    return (
        <div className={styles.page}>
            <Header
                name="OpenBench React Intro"
                shortName="ORI"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/chapters/001-react-introduction-and-first-app/projects/openbench-react-intro"
                showMenuButton={false}
            />
            <main className={styles.main}>
                <PageHeading />
                <WelcomePanel />
                <NextSteps />
            </main>
            <Footer
                name="OpenBench React Intro"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
