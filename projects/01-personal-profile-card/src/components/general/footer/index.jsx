import styles from "./styled.module.css";

const Footer = ({ name = "Your Name" }) => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer} id="contact">
            <div className={styles.inner}>
                <p className={styles.copyright}>
                    © {currentYear} {name}. All rights reserved.
                </p>
                <a className={styles.backToTop} href="#top">
                    Back to top <span aria-hidden="true">↑</span>
                </a>
            </div>
        </footer>
    );
};

export default Footer;
