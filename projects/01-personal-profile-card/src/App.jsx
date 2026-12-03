import styles from "./App.module.css";

const player = {
    name: "Ashish Ranjan",
    title: "Full-stack Developer",
    location: "Bengaluru, India",
    bio: "I build practical web experiences with React and create secure APIs with Node.js, Express, and MongoDB.",
};

const disciplines = [
    { number: "01", name: "Frontend", tools: ["React", "JavaScript"] },
    { number: "02", name: "Backend", tools: ["Node.js", "Express"] },
    { number: "03", name: "Data", tools: ["MongoDB"] },
];

const buildFocus = [
    {
        number: "I",
        title: "Web experiences",
        description: "Responsive React interfaces designed for real people and screens.",
    },
    {
        number: "II",
        title: "Reliable APIs",
        description: "Useful backend services with clear routes and secure data flows.",
    },
];

const profileLinks = [
    { label: "Explore my website", href: "https://www.ashishranjan.net/", primary: true },
    {
        label: "View source code",
        href: "https://github.com/a2rp/reactjs/tree/main/projects/01-personal-profile-card",
        primary: false,
    },
];

const App = () => {
    return (
        <div className={styles.page}>
            <main className={styles.main}>
                <article className={styles.playerCard} aria-labelledby="player-name">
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
                                    alt="A2RP emblem"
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
                            {profileLinks.map(({ label, href, primary }) => (
                                <a
                                    className={primary ? styles.primaryLink : styles.secondaryLink}
                                    href={href}
                                    key={href}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <span>{label}</span>
                                    <span aria-hidden="true">↗</span>
                                </a>
                            ))}
                        </nav>
                    </section>

                    <div className={styles.dossierPanel}>
                        <section className={styles.bioSection} aria-labelledby="bio-title">
                            <div className={styles.sectionHeading}>
                                <div>
                                    <p className={styles.sectionKicker}>01 / FIELD NOTES</p>
                                    <h2 className={styles.sectionTitle} id="bio-title">
                                        Player bio
                                    </h2>
                                </div>
                                <span className={styles.sectionSigil} aria-hidden="true">
                                    ✳
                                </span>
                            </div>
                            <p className={styles.bioText}>{player.bio}</p>
                        </section>

                        <section className={styles.disciplinesSection} aria-labelledby="disciplines-title">
                            <div className={styles.sectionHeading}>
                                <div>
                                    <p className={styles.sectionKicker}>02 / EQUIPPED SKILLS</p>
                                    <h2 className={styles.sectionTitle} id="disciplines-title">
                                        Developer disciplines
                                    </h2>
                                </div>
                            </div>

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
                            <div className={styles.sectionHeading}>
                                <div>
                                    <p className={styles.sectionKicker}>03 / ACTIVE QUESTS</p>
                                    <h2 className={styles.sectionTitle} id="focus-title">
                                        What I build
                                    </h2>
                                </div>
                            </div>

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
                </article>
            </main>
        </div>
    );
};

export default App;
