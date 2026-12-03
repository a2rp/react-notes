import styles from "./styles.module.css";
import {
    FaCodepen,
    FaEnvelope,
    FaFacebookF,
    FaGithub,
    FaGlobe,
    FaHeart,
    FaLinkedinIn,
    FaYoutube,
} from "react-icons/fa";
import { SiBuymeacoffee, SiPatreon } from "react-icons/si";

const linkIcons = {
    website: FaGlobe,
    github: FaGithub,
    linkedin: FaLinkedinIn,
    facebook: FaFacebookF,
    youtube: FaYoutube,
    codepen: FaCodepen,
    email: FaEnvelope,
    support: FaHeart,
    coffee: SiBuymeacoffee,
    patreon: SiPatreon,
};

const IconLink = ({ label, detail, href, icon }) => {
    const Icon = linkIcons[icon];
    const isEmail = href.startsWith("mailto:");

    return (
        <a
            className={styles.socialLink}
            href={href}
            aria-label={`${label}${detail ? `, ${detail}` : ""}`}
            title={label}
            target={isEmail ? undefined : "_blank"}
            rel={isEmail ? undefined : "noreferrer"}
        >
            <Icon aria-hidden="true" focusable="false" />
        </a>
    );
};

const ProfileHero = ({ profile, profileLinks, supportLinks }) => {
    return (
        <section className={styles.scenePanel} aria-label="Developer profile">
            <div className={styles.sceneImage} aria-hidden="true" />
            <div className={styles.sceneVeil} aria-hidden="true" />

            <div className={styles.sceneTopline}>
                <span className={styles.heroLabel}>Ashish Ranjan</span>
                <span className={styles.profileIndex}>PROFILE / 01</span>
            </div>

            <div className={styles.emblemStage}>
                <span className={styles.emblemRing} aria-hidden="true" />
                <span className={styles.emblemRingInner} aria-hidden="true" />
                <div className={styles.emblemFrame}>
                    <img
                        className={styles.profileEmblem}
                        src="/profile.png"
                        alt="Profile emblem"
                        width="640"
                        height="360"
                    />
                </div>
                <span className={styles.emblemCaption}>DESIGN / DEVELOP / DELIVER</span>
            </div>

            <div className={styles.profileIdentity}>
                <p className={styles.profileEyebrow}>WEB SYSTEMS / FULL-STACK</p>
                <h1 className={styles.profileName} id="profile-name">
                    {profile.name}
                </h1>
                <p className={styles.profileRole}>{profile.title}</p>
                <p className={styles.profileLocation}>
                    <span className={styles.locationMark} aria-hidden="true" />
                    {profile.location}
                </p>
            </div>

            <div className={styles.linkGroups}>
                <section className={styles.linkGroup} aria-labelledby="profile-links-heading">
                    <h2 className={styles.linkGroupTitle} id="profile-links-heading">
                        Around the web
                    </h2>
                    <nav className={styles.socialLinks} aria-label="Profile and contact links">
                        {profileLinks.map((link) => (
                            <IconLink key={link.href} {...link} />
                        ))}
                    </nav>
                </section>

                <section className={styles.linkGroup} aria-labelledby="support-links-heading">
                    <h2 className={styles.linkGroupTitle} id="support-links-heading">
                        Support my work
                    </h2>
                    <nav className={styles.socialLinks} aria-label="Support links">
                        {supportLinks.map((link) => (
                            <IconLink key={link.href} {...link} />
                        ))}
                    </nav>
                </section>
            </div>
        </section>
    );
};

export default ProfileHero;
