import styles from "./App.module.css";
import Footer from "./components/footer/index.jsx";
import Header from "./components/header/index.jsx";

const profile = {
    name: "Ashish Ranjan",
    role: "Full-stack Developer",
    location: "Bengaluru, India",
    bio: "I build practical web experiences with React and create secure APIs with Node.js, Express, and MongoDB.",
};

const skills = ["React", "JavaScript", "Node.js", "Express", "MongoDB"];

const links = [
    {
        label: "Visit my website",
        href: "https://www.ashishranjan.net/",
        primary: true,
    },
    {
        label: "GitHub profile",
        href: "https://github.com/a2rp",
        primary: false,
    },
];

const App = () => {
    return (
        <div className={styles.page}>
            <Header name={profile.name} />

            <main className={styles.main}>
                <section
                    className={styles.profileSection}
                    id="about"
                    aria-labelledby="page-title"
                >
                    <div className={styles.introduction}>
                        <p className={styles.eyebrow}>Personal profile</p>
                        <h1 className={styles.pageTitle} id="page-title">
                            Building useful things for the web.
                        </h1>
                        <p className={styles.subtitle}>
                            A quick introduction to what I do and the tools I enjoy working with.
                        </p>
                    </div>

                    <article className={styles.card} aria-labelledby="profile-name">
                        <div className={styles.cardHeading}>
                            <span className={styles.cardLabel}>PROFILE CARD</span>
                            <span className={styles.location}>
                                <span className={styles.locationDot} aria-hidden="true" />
                                {profile.location}
                            </span>
                        </div>

                        <div className={styles.identity}>
                            <div
                                className={styles.avatar}
                                role="img"
                                aria-label="Initials A R for Ashish Ranjan"
                            >
                                AR
                            </div>
                            <div className={styles.identityText}>
                                <p className={styles.role}>{profile.role}</p>
                                <h2 className={styles.name} id="profile-name">
                                    {profile.name}
                                </h2>
                            </div>
                        </div>

                        <p className={styles.bio}>{profile.bio}</p>

                        <section className={styles.skillsSection} id="skills" aria-labelledby="skills-title">
                            <h3 className={styles.sectionTitle} id="skills-title">
                                Technologies I work with
                            </h3>
                            <ul className={styles.skillList}>
                                {skills.map((skill) => (
                                    <li className={styles.skill} key={skill}>
                                        {skill}
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <div className={styles.links}>
                            {links.map(({ label, href, primary }) => (
                                <a
                                    className={primary ? styles.primaryLink : styles.secondaryLink}
                                    href={href}
                                    key={href}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {label}
                                    <span aria-hidden="true">↗</span>
                                </a>
                            ))}
                        </div>
                    </article>
                </section>
            </main>

            <Footer name={profile.name} />
        </div>
    );
};

export default App;
