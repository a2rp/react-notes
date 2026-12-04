import Footer from "./components/general/footer";
import Header from "./components/general/header";
import styles from "./App.module.css";

const App = () => {
    return (
        <div id="top" className={styles.page}>
            <Header name="React Router Workshop Portal" shortName="RRWP" logoSrc="/logo.png" repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/17-react-router-workshop-portal" showMenuButton={false} />
            <main className={styles.main} />
            <Footer name="React Router Workshop Portal" developerName="Ashish Ranjan" websiteUrl="https://www.ashishranjan.net/" />
        </div>
    );
};

export default App;