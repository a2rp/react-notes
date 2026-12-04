import { FaGithub } from "react-icons/fa";
import styles from "./styles.module.css";

const Header = ({ name, shortName, logoSrc, repositoryUrl }) => (
    <header className={styles.header}>
        <a className={styles.brand} href="/" aria-label={name}>
            <img className={styles.logo} src={logoSrc} alt="" />
            <span className={styles.fullName}>{name}</span>
            <span className={styles.shortName}>{shortName}</span>
        </a>

        <a
            className={styles.codeLink}
            href={repositoryUrl}
            target="_blank"
            rel="noreferrer"
        >
            <FaGithub aria-hidden="true" />
            <span>Code</span>
        </a>
    </header>
);

export default Header;
