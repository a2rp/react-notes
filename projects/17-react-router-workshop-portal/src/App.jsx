import { useEffect } from "react";
import { BrowserRouter } from "react-router";
import { useOverlayScrollbars } from "overlayscrollbars-react";
import "overlayscrollbars/overlayscrollbars.css";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import WorkshopPortal from "./components/projectSpecific/workshopPortal";
import styles from "./App.module.css";

const App = () => {
    const [initializeScrollbars] = useOverlayScrollbars({
        options: {
            scrollbars: {
                theme: "os-theme-light",
                autoHide: "move",
                autoHideDelay: 700,
            },
        },
    });

    useEffect(() => {
        initializeScrollbars(document.body);
    }, [initializeScrollbars]);

    return (
        <BrowserRouter>
            <div id="top" className={styles.page}>
                <Header
                    name="React Router Workshop Portal"
                    shortName="RRWP"
                    logoSrc="/logo.png"
                    repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/17-react-router-workshop-portal"
                    showMenuButton={false}
                />
                <main className={styles.main}>
                    <WorkshopPortal />
                </main>
                <Footer
                    name="React Router Workshop Portal"
                    developerName="Ashish Ranjan"
                    websiteUrl="https://www.ashishranjan.net/"
                />
            </div>
        </BrowserRouter>
    );
};

export default App;