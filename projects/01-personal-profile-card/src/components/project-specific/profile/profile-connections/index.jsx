import {
    FaCodepen,
    FaEnvelope,
    FaFacebookF,
    FaGithub,
    FaFolderOpen,
    FaHeart,
    FaLinkedinIn,
    FaYoutube,
} from "react-icons/fa";
import { SiBuymeacoffee, SiPatreon } from "react-icons/si";
import { onlineLinks, supportLinks } from "../../../../data/profile";
import styles from "./styles.module.css";

const icons = {
    github: FaGithub,
    repositories: FaFolderOpen,
    linkedin: FaLinkedinIn,
    facebook: FaFacebookF,
    youtube: FaYoutube,
    codepen: FaCodepen,
    email: FaEnvelope,
    support: FaHeart,
    coffee: SiBuymeacoffee,
    patreon: SiPatreon,
};

const ConnectionLink = ({ label, detail, href, icon }) => {
    const Icon = icons[icon];
    const isEmail = href.startsWith("mailto:");

    return (
        <a
            className={styles.link}
            href={href}
            target={isEmail ? undefined : "_blank"}
            rel={isEmail ? undefined : "noreferrer"}
        >
            <span className={styles.icon} aria-hidden="true">
                <Icon />
            </span>
            <span className={styles.linkCopy}>
                <span className={styles.linkLabel}>{label}</span>
                <span className={styles.linkDetail}>{detail}</span>
            </span>
            <span className={styles.arrow} aria-hidden="true">↗</span>
        </a>
    );
};

const ProfileConnections = () => (
    <section className={styles.section} aria-labelledby="connections-title">
        <div className={styles.heading}>
            <div>
                <p className={styles.kicker}>BEYOND THE PROFILE</p>
                <h2 className={styles.title} id="connections-title">Find me online</h2>
            </div>
            <p className={styles.intro}>Follow my work, get in touch, or support what I build.</p>
        </div>

        <div className={styles.groups}>
            <section className={styles.group} aria-labelledby="online-title">
                <div className={styles.groupHeading}>
                    <h3 id="online-title">Around the web</h3>
                    <span>07 LINKS</span>
                </div>
                <ul className={styles.linkGrid}>
                    {onlineLinks.map((link) => (
                        <li key={link.href}>
                            <ConnectionLink {...link} />
                        </li>
                    ))}
                </ul>
            </section>

            <section className={styles.group} aria-labelledby="support-title">
                <div className={styles.groupHeading}>
                    <h3 id="support-title">Support my work</h3>
                    <span>03 OPTIONS</span>
                </div>
                <ul className={styles.supportList}>
                    {supportLinks.map((link) => (
                        <li key={link.href}>
                            <ConnectionLink {...link} />
                        </li>
                    ))}
                </ul>
                <p className={styles.supportNote}>Every bit of encouragement helps me keep creating.</p>
            </section>
        </div>
    </section>
);

export default ProfileConnections;
