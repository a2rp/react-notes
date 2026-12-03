import { useState } from "react";
import styles from "./styled.module.css";
import { FaGithub } from "react-icons/fa";
import { FiMenu, FiX } from "react-icons/fi";

const Header = ({ name = "Personal Profile", logoSrc, repositoryUrl }) => {
    const brandMark = name.trim().charAt(0).toUpperCase() || "P";
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const closeMenu = () => setIsMenuOpen(false);

    return (
        <header className={styles.header} id="top">
            <div className={styles.inner}>
                <a className={styles.brand} href="#top" aria-label={`${name} home`}>
                    {logoSrc ? (
                        <img
                            className={styles.logo}
                            src={logoSrc}
                            alt=""
                            width="40"
                            height="40"
                        />
                    ) : (
                        <span className={styles.mark} aria-hidden="true">
                            {brandMark}
                        </span>
                    )}
                    <span className={styles.brandName}>{name}</span>
                </a>

                {repositoryUrl && (
                    <nav
                        className={styles.navigation}
                        aria-label="Project links"
                        onKeyDown={(event) => {
                            if (event.key === "Escape") closeMenu();
                        }}
                    >
                        <a
                            className={styles.navLink}
                            href={repositoryUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="View project code on GitHub"
                        >
                            <FaGithub className={styles.githubIcon} aria-hidden="true" />
                            <span>Code</span>
                        </a>
                        <div className={styles.menuWrapper}>
                            <button
                                className={styles.menuButton}
                                type="button"
                                aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                                aria-expanded={isMenuOpen}
                                aria-controls="site-navigation-menu"
                                onClick={() => setIsMenuOpen((open) => !open)}
                            >
                                {isMenuOpen ? (
                                    <FiX aria-hidden="true" />
                                ) : (
                                    <FiMenu aria-hidden="true" />
                                )}
                            </button>
                            {isMenuOpen && (
                                <div className={styles.menuPanel} id="site-navigation-menu">
                                    <p className={styles.menuEyebrow}>NAVIGATE</p>
                                    <a href="#about" onClick={closeMenu}>About</a>
                                    <a href="#skills" onClick={closeMenu}>Skills</a>
                                    <a href="#connections-title" onClick={closeMenu}>Find me online</a>
                                </div>
                            )}
                        </div>
                    </nav>
                )}
            </div>
        </header>
    );
};

export default Header;
