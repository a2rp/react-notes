import {
    FaCodepen,
    FaEnvelope,
    FaFacebook,
    FaFolderOpen,
    FaGithub,
    FaGlobe,
    FaHeart,
    FaLinkedin,
    FaYoutube,
} from "react-icons/fa";
import { SiBuymeacoffee, SiPatreon } from "react-icons/si";
import styles from "./styles.module.css";

const profileLinks = [
    { label: "Portfolio", href: "https://www.ashishranjan.net/", Icon: FaGlobe },
    { label: "GitHub", href: "https://github.com/a2rp", Icon: FaGithub },
    {
        label: "Public repositories",
        href: "https://github.com/a2rp?tab=repositories",
        Icon: FaFolderOpen,
    },
    {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/aashishranjan",
        Icon: FaLinkedin,
    },
    {
        label: "Facebook",
        href: "https://www.facebook.com/theash.ashish/",
        Icon: FaFacebook,
    },
    {
        label: "YouTube",
        href: "https://www.youtube.com/@ashishranjan-ashz",
        Icon: FaYoutube,
    },
    { label: "CodePen", href: "https://codepen.io/ash1198", Icon: FaCodepen },
    { label: "Email", href: "mailto:ash.ranjan09@gmail.com", Icon: FaEnvelope },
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
        Icon: SiBuymeacoffee,
    },
    { label: "Patreon", href: "https://www.patreon.com/a2rp", Icon: SiPatreon },
];

const FooterSection = ({ id, title, links }) => {
    return (
        <section className={styles.section} aria-labelledby={id}>
            <h2 className={styles.sectionTitle} id={id}>
                {title}
            </h2>
            <ul className={styles.links}>
                {links.map(({ label, href, Icon }) => (
                    <li key={label}>
                        <a
                            className={styles.link}
                            href={href}
                            target={href.startsWith("mailto:") ? undefined : "_blank"}
                            rel={href.startsWith("mailto:") ? undefined : "noreferrer"}
                        >
                            <Icon className={styles.icon} aria-hidden="true" />
                            <span>{label}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
};

const Footer = ({ name, developerName, websiteUrl }) => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={styles.inner}>
                <div className={styles.sections}>
                    <FooterSection id="profile-links" title="Find me online" links={profileLinks} />
                    <FooterSection id="support-links" title="Support my work" links={supportLinks} />
                </div>

                <div className={styles.bottom}>
                    <p>
                        &copy; {currentYear} {name}. All rights reserved.
                    </p>
                    <p>
                        Developed by{" "}
                        <a href={websiteUrl} target="_blank" rel="noreferrer">
                            {developerName}
                        </a>
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
