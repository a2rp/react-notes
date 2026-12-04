import Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const App = () => {
    return (
        <div id="top" className={styles.page}>
            <Header name="React Router Workshop Portal" logoSrc="/logo.png" showMenuButton={false} />
            <main className={styles.main} />
            <Footer name="React Router Workshop Portal" />
        </div>
    );
};

export default App;