import styles from "./Profile.module.css";

const ProfileHero = ({ player, links }) => {
    return (
        <section className={styles.scenePanel} aria-label="Developer profile">
            <div className={styles.sceneImage} aria-hidden="true" />
            <div className={styles.sceneVeil} aria-hidden="true" />

            <div className={styles.sceneTopline}>
                <span className={styles.fileLabel}>A2RP / PLAYER FILE</span>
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

            <nav className={styles.profileLinks} aria-label="Profile links">
                {links.map(({ label, href, primary }) => (
                    <a
                        className={primary ? styles.primaryLink : styles.secondaryLink}
                        href={href}
                        key={href}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <span>{label}</span>
                        <span aria-hidden="true">{"\u2197"}</span>
                    </a>
                ))}
            </nav>
        </section>
    );
};

export default ProfileHero;
