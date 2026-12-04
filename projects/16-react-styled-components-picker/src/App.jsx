import { useEffect } from "react";`r`nimport { OverlayScrollbars } from "overlayscrollbars";`r`nimport "overlayscrollbars/overlayscrollbars.css";`r`nimport Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const App = () => {`r`n    useEffect(() => {`r`n        const scrollbars = OverlayScrollbars(document.body, {`r`n            scrollbars: {`r`n                theme: "os-theme-light",`r`n                autoHide: "move",`r`n                autoHideDelay: 700,`r`n            },`r`n        });`r`n`r`n        return () => scrollbars.destroy();`r`n    }, []);
    return (
        <div className={styles.page} id="top">
            <Header name="React Styled Components Picker" shortName="RSCP" logoSrc="/logo.png" repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/16-react-styled-components-picker" />
            <main className={styles.main} />
            <Footer name="React Styled Components Picker" developerName="Ashish Ranjan" websiteUrl="https://www.ashishranjan.net" />
        </div>
    );
};

export default App;





