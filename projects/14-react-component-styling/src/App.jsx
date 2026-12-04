import { useEffect } from "react";
import { OverlayScrollbars } from "overlayscrollbars";
import "overlayscrollbars/overlayscrollbars.css";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WorkshopSchedule from "./components/projectSpecific/workshopSchedule";
import styles from "./App.module.css";

const App = () => {
    useEffect(() => {
        const scrollbars = OverlayScrollbars(document.body, {
            scrollbars: {
                theme: "os-theme-light",
                autoHide: "move",
                autoHideDelay: 700,
            },
        });

        return () => scrollbars.destroy();
    }, []);

    return (
        <div className={styles.page} id="top">
            <Header
                name="React Component Styling"
                shortName="RCS"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/14-react-component-styling"
            />
            <main className={styles.main}>
                <WorkshopSchedule />
            </main>
            <Footer
                name="React Component Styling"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
