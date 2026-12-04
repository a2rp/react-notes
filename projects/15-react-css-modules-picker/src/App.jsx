import { useEffect } from "react";
import { OverlayScrollbars } from "overlayscrollbars";
import "overlayscrollbars/overlayscrollbars.css";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import SessionPicker from "./components/projectSpecific/sessionPicker";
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
                name="React CSS Modules Picker"
                shortName="RCMP"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/15-react-css-modules-picker"
            />
            <main className={styles.main}>
                <SessionPicker />
            </main>
            <Footer
                name="React CSS Modules Picker"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
