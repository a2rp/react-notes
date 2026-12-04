import styles from "./styles.module.css";

const Footer = ({ name = "Your Name", developerName = name, websiteUrl }) => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer} id="contact">
            <div className={styles.inner}>
                <p className={styles.copyright}>
                    © {currentYear} {name}. All rights reserved.
                </p>
                <div className={styles.footerActions}>
                    {websiteUrl && (
                        <p className={styles.credit}>
                            Developed by{" "}
                            <a
                                className={styles.creditLink}
                                href={websiteUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {developerName}
                            </a>
                        </p>
                    )}
                </div>
            </div>
        </footer>
    );
};

export default Footer;
