import { useCallback, useRef, useState } from "react";
import Footer from "./components/general/footer";
import Header from "./components/general/header";
import ProfileCard from "./components/projectSpecific/profileCard";
import ProfileMenu from "./components/projectSpecific/profileMenu";
import {
    onlineLinks,
    profile,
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
                profile={profile}
                websiteUrl={websiteUrl}
                repositoryUrl={projectRepository}
                onlineLinks={onlineLinks}
                supportLinks={supportLinks}
            />
            <main className={styles.main}>
                <ProfileCard />
            </main>
            <Footer name={profile.name} websiteUrl={websiteUrl} />
        </div>
    );
};

export default App;
