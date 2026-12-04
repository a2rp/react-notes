import { useEffect } from "react";
import { OverlayScrollbars } from "overlayscrollbars";
import "overlayscrollbars/overlayscrollbars.css";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WorkspaceMoodPicker from "./components/projectSpecific/workspaceMoodPicker";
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
                name="React Styled Components Picker"
                shortName="RSCP"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/16-react-styled-components-picker"
            />
            <main className={styles.main}>
                <WorkspaceMoodPicker />
            </main>
            <Footer
                name="React Styled Components Picker"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
