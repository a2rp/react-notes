import Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page}>
            <Header name="OpenBench React Intro" logoSrc="/logo.png" showMenuButton={false} />
            <main className={styles.main} />
            <Footer name="OpenBench React Intro" />
        </div>
    );
};

export default App;
