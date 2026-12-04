import styles from "./styles.module.css";
import { FaGithub } from "react-icons/fa";
import { FiMenu, FiX } from "react-icons/fi";

const Header = ({
    name = "Personal Profile",
    shortName,
    logoSrc,
    repositoryUrl,
    isMenuOpen = false,
    menuButtonRef,
    onMenuToggle,
    showMenuButton = true,
}) => {
    const brandMark = name.trim().charAt(0).toUpperCase() || "P";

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
                    <span className={styles.brandName}>
                        {shortName ? (
                            <>
                                <span className={styles.brandNameFull}>{name}</span>
                                <span className={styles.brandNameShort}>{shortName}</span>
                            </>
                        ) : (
                            name
                        )}
                    </span>
                </a>

                {(repositoryUrl || showMenuButton) && (
                    <nav className={styles.navigation} aria-label="Project actions">
                        {repositoryUrl && (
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
                        )}
                        {showMenuButton && (
                            <button
                                ref={menuButtonRef}
                                className={styles.menuButton}
                                type="button"
                                aria-label={isMenuOpen ? "Close profile menu" : "Open profile menu"}
                                aria-expanded={isMenuOpen}
                                aria-controls="profile-menu-drawer"
                                onClick={onMenuToggle}
                            >
                                {isMenuOpen ? (
                                    <FiX aria-hidden="true" />
                                ) : (
                                    <FiMenu aria-hidden="true" />
                                )}
                            </button>
                        )}
                    </nav>
                )}
            </div>
        </header>
    );
};

export default Header;
