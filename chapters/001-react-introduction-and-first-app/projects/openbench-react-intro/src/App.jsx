import Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page}>
            <Header
                name="OpenBench React Intro"
                shortName="OpenBench"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/chapters/001-react-introduction-and-first-app/projects/openbench-react-intro"
                showMenuButton={false}
            />
            <main className={styles.main} />
            <Footer
                name="OpenBench React Intro"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
