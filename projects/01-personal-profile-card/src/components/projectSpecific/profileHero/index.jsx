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

const ProfileHero = ({ player, links }) => {
    return (
        <section className={styles.scenePanel} aria-label="Developer profile">
            <div className={styles.sceneImage} aria-hidden="true" />
            <div className={styles.sceneVeil} aria-hidden="true" />

            <div className={styles.sceneTopline}>
                <span className={styles.fileLabel}>Ashish Ranjan</span>
                <span className={styles.fileNumber}>NO. 001</span>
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
                <span className={styles.emblemCaption}>CRAFT / BUILD / REPEAT</span>
            </div>

            <div className={styles.playerIdentity}>
                <p className={styles.playerClass}>WEB SYSTEMS / FULL-STACK</p>
                <h1 className={styles.playerName} id="player-name">
                    {player.name}
                </h1>
                <p className={styles.playerTitle}>{player.title}</p>
                <p className={styles.playerLocation}>
                    <span className={styles.locationMark} aria-hidden="true" />
                    {player.location}
                </p>
            </div>

            <nav className={styles.socialLinks} aria-label="Profile and support links">
                {links.map(({ label, detail, href, icon }) => {
                    const Icon = linkIcons[icon];
                    const isEmail = href.startsWith("mailto:");

                    return (
                        <a
                            className={styles.socialLink}
                            href={href}
                            key={href}
                            aria-label={`${label}${detail ? `, ${detail}` : ""}`}
                            title={label}
                            target={isEmail ? undefined : "_blank"}
                            rel={isEmail ? undefined : "noreferrer"}
                        >
                            <Icon aria-hidden="true" focusable="false" />
                        </a>
                    );
                })}
            </nav>
        </section>
    );
};

export default ProfileHero;
