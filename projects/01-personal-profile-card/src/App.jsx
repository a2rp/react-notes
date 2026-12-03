import Footer from "./components/general/footer";
import Header from "./components/general/header";
import ProfileCard from "./components/profile/ProfileCard";
import { player, projectRepository } from "./data/profile";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page}>
            <Header
                name={player.name}
                logoSrc="/logo.png"
                repositoryUrl={projectRepository}
            />
            <main className={styles.main}>
                <ProfileCard />
            </main>
            <Footer name={player.name} />
        </div>
    );
};

export default App;
