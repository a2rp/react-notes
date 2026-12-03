import styles from "./styled.module.css";
import { FaGithub } from "react-icons/fa";

const Header = ({ name = "Personal Profile", logoSrc, repositoryUrl }) => {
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
                    <span className={styles.brandName}>{name}</span>
                </a>

                {repositoryUrl && (
                    <nav className={styles.navigation} aria-label="Project links">
                        <a
                            className={styles.navLink}
                            href={repositoryUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="View project code on GitHub"
                        >
                            <FaGithub className={styles.githubIcon} aria-hidden="true" />
                            <span>Code</span>
                            <span className={styles.externalIcon} aria-hidden="true">
                                {"\u2197"}
                            </span>
                        </a>
                    </nav>
                )}
            </div>
        </header>
    );
};

export default Header;
