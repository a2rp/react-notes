import styles from "./Profile.module.css";

const SectionHeading = ({ number, label, title, titleId, sigil }) => (
    <div className={styles.sectionHeading}>
        <div>
            <p className={styles.sectionKicker}>{number} / {label}</p>
            <h2 className={styles.sectionTitle} id={titleId}>
                {title}
            </h2>
        </div>
        {sigil && (
            <span className={styles.sectionSigil} aria-hidden="true">
                {sigil}
            </span>
        )}
    </div>
);

const ProfileDetails = ({ player, disciplines, buildFocus }) => {
    return (
        <div className={styles.dossierPanel}>
            <section className={styles.bioSection} id="about" aria-labelledby="bio-title">
                <SectionHeading
                    number="01"
                    label="FIELD NOTES"
                    title="Player bio"
                    titleId="bio-title"
                    sigil={"\u2733"}
                />
                <p className={styles.bioText}>{player.bio}</p>
            </section>

            <section className={styles.disciplinesSection} id="skills" aria-labelledby="disciplines-title">
                <SectionHeading
                    number="02"
                    label="EQUIPPED SKILLS"
                    title="Developer disciplines"
                    titleId="disciplines-title"
                />

                <ul className={styles.disciplineList}>
                    {disciplines.map(({ number, name, tools }) => (
                        <li className={styles.disciplineRow} key={name}>
                            <span className={styles.disciplineNumber}>{number}</span>
                            <h3 className={styles.disciplineName}>{name}</h3>
                            <ul className={styles.toolList} aria-label={`${name} tools`}>
                                {tools.map((tool) => (
                                    <li className={styles.tool} key={tool}>
                                        {tool}
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={styles.focusSection} aria-labelledby="focus-title">
                <SectionHeading
                    number="03"
                    label="ACTIVE QUESTS"
                    title="What I build"
                    titleId="focus-title"
                />

                <ul className={styles.focusList}>
                    {buildFocus.map(({ number, title, description }) => (
                        <li className={styles.focusItem} key={number}>
                            <span className={styles.focusNumber}>{number}</span>
                            <div>
                                <h3 className={styles.focusTitle}>{title}</h3>
                                <p className={styles.focusDescription}>{description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
};

export default ProfileDetails;
