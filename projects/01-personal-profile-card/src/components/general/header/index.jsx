import styles from "./styled.module.css";

const navigationLinks = [
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Contact", href: "#contact" },
];

const Header = ({ name = "Personal Profile", logoSrc }) => {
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

                <nav className={styles.navigation} aria-label="Main navigation">
                    {navigationLinks.map(({ label, href }) => (
                        <a className={styles.navLink} href={href} key={href}>
                            {label}
                        </a>
                    ))}
                </nav>
            </div>
        </header>
    );
};

export default Header;
