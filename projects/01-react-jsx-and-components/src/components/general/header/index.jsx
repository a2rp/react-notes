import { FaGithub } from "react-icons/fa";
import styles from "./styles.module.css";

const Header = ({ name, shortName, logoSrc, repositoryUrl }) => {
    return (
        <header className={styles.header}>
            <div className={styles.inner}>
                <a className={styles.brand} href="#top" aria-label={`${name} home`}>
                    <img className={styles.logo} src={logoSrc} alt="" width="40" height="40" />
                    <span className={styles.brandName}>
                        <span className={styles.fullName}>{name}</span>
                        <span className={styles.shortName} aria-hidden="true">
                            {shortName}
                        </span>
                    </span>
                </a>

                <a
                    className={styles.codeLink}
                    href={repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`View ${name} source code on GitHub`}
                >
                    <FaGithub className={styles.githubIcon} aria-hidden="true" />
                    <span>Code</span>
                </a>
            </div>
        </header>
    );
};

export default Header;
