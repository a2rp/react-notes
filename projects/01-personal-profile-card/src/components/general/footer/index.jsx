import styles from "./styled.module.css";

const Footer = ({ name = "Your Name", websiteUrl }) => {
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
                                {name}
                            </a>
                        </p>
                    )}
                    <a className={styles.backToTop} href="#top">
                        Back to top <span aria-hidden="true">{"\u2191"}</span>
                    </a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
