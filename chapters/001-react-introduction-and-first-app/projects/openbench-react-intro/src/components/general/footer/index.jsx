import {
    FaCodepen,
    FaCoffee,
    FaEnvelope,
    FaFacebook,
    FaFolderOpen,
    FaGithub,
    FaGlobe,
    FaHeart,
    FaLinkedin,
    FaPatreon,
    FaYoutube,
} from "react-icons/fa";
import styles from "./styles.module.css";

const profileLinks = [
    {
        label: "Portfolio",
        href: "https://www.ashishranjan.net/",
        Icon: FaGlobe,
        external: true,
    },
    {
        label: "GitHub",
        href: "https://github.com/a2rp",
        Icon: FaGithub,
        external: true,
    },
    {
        label: "Public repositories",
        href: "https://github.com/a2rp?tab=repositories",
        Icon: FaFolderOpen,
        external: true,
    },
    {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/aashishranjan",
        Icon: FaLinkedin,
        external: true,
    },
    {
        label: "Facebook",
        href: "https://www.facebook.com/theash.ashish/",
        Icon: FaFacebook,
        external: true,
    },
    {
        label: "YouTube",
        href: "https://www.youtube.com/@ashishranjan-ashz",
        Icon: FaYoutube,
        external: true,
    },
    {
        label: "CodePen",
        href: "https://codepen.io/ash1198",
        Icon: FaCodepen,
        external: true,
    },
    {
        label: "Email",
        href: "mailto:ash.ranjan09@gmail.com",
        Icon: FaEnvelope,
        external: false,
    },
];

const supportLinks = [
    {
        label: "Support page",
        href: "https://a2rp-donation-page.netlify.app/",
        Icon: FaHeart,
    },
    {
        label: "Buy Me a Coffee",
        href: "https://buymeacoffee.com/a2rp",
        Icon: FaCoffee,
    },
    {
        label: "Patreon",
        href: "https://www.patreon.com/a2rp",
        Icon: FaPatreon,
    },
];

const FooterLinkList = ({ links }) => (
    <ul className={styles.linkList}>
        {links.map(({ label, href, Icon, external = true }) => (
            <li className={styles.linkItem} key={label}>
                <a
                    className={styles.link}
                    href={href}
                    {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                    <Icon className={styles.linkIcon} aria-hidden="true" focusable="false" />
                    <span>{label}</span>
                </a>
            </li>
        ))}
    </ul>
);

const Footer = ({ name = "Your Name", developerName = name, websiteUrl }) => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer} id="contact">
            <div className={styles.inner}>
                <div className={styles.linkGroups}>
                    <section className={styles.linkSection} aria-labelledby="footer-profile-title">
                        <h2 className={styles.sectionTitle} id="footer-profile-title">
                            Find me online
                        </h2>
                        <FooterLinkList links={profileLinks} />
                    </section>
                    <section className={styles.linkSection} aria-labelledby="footer-support-title">
                        <h2 className={styles.sectionTitle} id="footer-support-title">
                            Support my work
                        </h2>
                        <FooterLinkList links={supportLinks} />
                    </section>
                </div>

                <div className={styles.footerBottom}>
                    <p className={styles.copyright}>
                        © {currentYear} {name}. All rights reserved.
                    </p>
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