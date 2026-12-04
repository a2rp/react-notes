import Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header name="React Styled Components Picker" logoSrc="/logo.png" />
            <main className={styles.main} />
            <Footer name="React Styled Components Picker" />
        </div>
    );
};

export default App;

