import Footer from "./components/general/footer";
import Header from "./components/general/header";
import ProfileCard from "./components/project-specific/profile/profile-card";
import { player, projectRepository, websiteUrl } from "./data/profile";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page}>
            <Header
                name="Personal Profile Card"
                logoSrc="/logo.png"
                repositoryUrl={projectRepository}
            />
            <main className={styles.main}>
                <ProfileCard />
            </main>
            <Footer name={player.name} websiteUrl={websiteUrl} />
        </div>
    );
};

export default App;
