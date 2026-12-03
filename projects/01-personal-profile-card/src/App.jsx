import { useCallback, useRef, useState } from "react";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import ProfileCard from "./components/projectSpecific/profileCard";
import ProfileConnections from "./components/projectSpecific/profileConnections";
import ProfileMenu from "./components/projectSpecific/profileMenu";
import {
    onlineLinks,
    player,
    projectRepository,
    supportLinks,
    websiteUrl,
} from "./data/profile";
import styles from "./App.module.css";

const App = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuButtonRef = useRef(null);
    const closeMenu = useCallback(() => setIsMenuOpen(false), []);
    const toggleMenu = useCallback(() => setIsMenuOpen((open) => !open), []);

    return (
        <div className={styles.page}>
            <Header
                name="Personal Profile Card"
                logoSrc="/logo.png"
                repositoryUrl={projectRepository}
                isMenuOpen={isMenuOpen}
                menuButtonRef={menuButtonRef}
                onMenuToggle={toggleMenu}
            />
            <ProfileMenu
                isOpen={isMenuOpen}
                onClose={closeMenu}
                triggerRef={menuButtonRef}
                player={player}
                websiteUrl={websiteUrl}
                repositoryUrl={projectRepository}
                onlineLinks={onlineLinks}
                supportLinks={supportLinks}
            />
            <main className={styles.main}>
                <ProfileCard />
                <ProfileConnections />
            </main>
            <Footer name={player.name} websiteUrl={websiteUrl} />
        </div>
    );
};

export default App;
