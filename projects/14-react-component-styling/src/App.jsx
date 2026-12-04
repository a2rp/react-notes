import Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React Component Styling"
                shortName="RCS"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/14-react-component-styling"
            />
            <main className={styles.main} />
            <Footer
                name="React Component Styling"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
