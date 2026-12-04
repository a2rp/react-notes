import { lazy, Suspense, useState } from "react";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const WorkshopReport = lazy(() =>
    import("./components/projectSpecific/workshopReport/index.jsx"),
);

const App = () => {
    const [showReport, setShowReport] = useState(false);

    const toggleReport = () => {
        setShowReport((isVisible) => !isVisible);
    };

    return (
        <div className={styles.page} id="top">
            <Header
                name="React Suspense Report"
                shortName="RSR"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/13-react-suspense-report"
            />
            <main className={styles.main}>
                <section className={styles.intro} aria-labelledby="page-title">
                    <p className={styles.eyebrow}>React practice / 13</p>
                    <h1 className={styles.title} id="page-title">
                        Load details only when you need them.
                    </h1>
                    <p className={styles.description}>
                        The page remains ready while React loads the workshop report on demand.
                    </p>
                    <button
                        className={styles.reportButton}
                        type="button"
                        onClick={toggleReport}
                        aria-expanded={showReport}
                    >
                        {showReport ? "Hide report" : "Open report"}
                    </button>
                </section>

                {showReport && (
                    <Suspense
                        fallback={
                            <p className={styles.loading} role="status">
                                Loading the workshop report...
                            </p>
                        }
                    >
                        <WorkshopReport />
                    </Suspense>
                )}
            </main>
            <Footer
                name="React Suspense Report"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
