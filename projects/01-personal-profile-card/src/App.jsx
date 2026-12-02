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
        label: "Personal website",
        href: "https://www.ashishranjan.net/",
        variant: "primary",
    },
    {
        label: "GitHub profile",
        href: "https://github.com/a2rp",
        variant: "secondary",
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
                        <p className={styles.eyebrow}>A developer profile</p>
                        <h1 className={styles.pageTitle} id="page-title">
                            Designing and building for the web.
                        </h1>
                        <p className={styles.subtitle}>
                            A little about my work, the tools I use, and where to find me.
                        </p>
                    </div>

                    <article className={styles.card} aria-labelledby="profile-name">
                        <div className={styles.visualPanel}>
                            <div className={styles.visualPattern} aria-hidden="true" />
                            <div className={styles.visualHeader}>
                                <span>PERSONAL PROFILE</span>
                                <span className={styles.cardNumber}>01 / 01</span>
                            </div>

                            <div className={styles.brandArt}>
                                <span className={styles.orbit} aria-hidden="true" />
                                <img
                                    className={styles.brandLogo}
                                    src="/logo.png"
                                    alt="A2RP brand logo"
                                    width="160"
                                    height="160"
                                />
                            </div>

                            <div className={styles.locationBlock}>
                                <span className={styles.locationLabel}>BASED IN</span>
                                <p className={styles.location}>
                                    <span className={styles.locationDot} aria-hidden="true" />
                                    {profile.location}
                                </p>
                            </div>
                        </div>

                        <div className={styles.contentPanel}>
                            <div className={styles.contentEyebrow}>
                                <p className={styles.eyebrow}>The developer</p>
                                <span className={styles.roleTag}>{profile.role}</span>
                            </div>

                            <h2 className={styles.name} id="profile-name">
                                {profile.name}
                            </h2>
                            <p className={styles.bio}>{profile.bio}</p>

                            <section
                                className={styles.skillsSection}
                                id="skills"
                                aria-labelledby="skills-title"
                            >
                                <div className={styles.skillsHeading}>
                                    <h3 className={styles.sectionTitle} id="skills-title">
                                        Tools I work with
                                    </h3>
                                    <span className={styles.skillsCount}>
                                        {String(skills.length).padStart(2, "0")}
                                    </span>
                                </div>
                                <ul className={styles.skillList}>
                                    {skills.map((skill) => (
                                        <li className={styles.skill} key={skill}>
                                            {skill}
                                        </li>
                                    ))}
                                </ul>
                            </section>

                            <nav className={styles.links} aria-label="Profile links">
                                {links.map(({ label, href, variant }) => (
                                    <a
                                        className={
                                            variant === "primary"
                                                ? styles.primaryLink
                                                : styles.secondaryLink
                                        }
                                        href={href}
                                        key={href}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {label}
                                        <span aria-hidden="true">↗</span>
                                    </a>
                                ))}
                            </nav>
                        </div>
                    </article>
                </section>
            </main>

            <Footer name={profile.name} />
        </div>
    );
};

export default App;
