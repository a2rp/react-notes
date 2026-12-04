import { NavLink, Outlet } from "react-router";
import styles from "./styles.module.css";

const navigation = [
    { to: "/", label: "Overview", number: "01", end: true },
    { to: "/sessions", label: "Workshops", number: "02" },
    { to: "/about", label: "About the map", number: "03", end: true },
];

const WorkshopLayout = () => {
    return (
        <section className={styles.layout} aria-label="Workshop portal">
            <div className={styles.kickerRow}>
                <p className={styles.kicker}>OPENBENCH / WORKSHOP ROUTES</p>
                <span className={styles.liveStatus}>
                    <span className={styles.statusDot} aria-hidden="true" />
                    3 sessions open
                </span>
            </div>

            <div className={styles.intro}>
                <p className={styles.overline}>A PRACTICAL LEARNING SERIES</p>
                <h1>Make the next idea tangible.</h1>
                <p className={styles.introCopy}>
                    Short, focused workshops for building clearer interfaces and understanding how
                    each page fits together.
                </p>
            </div>

            <div className={styles.contentGrid}>
                <aside className={styles.sidebar}>
                    <p className={styles.sidebarLabel}>ROUTE MAP / 2026</p>
                    <nav className={styles.navigation} aria-label="Workshop navigation">
                        {navigation.map(({ to, label, number, end }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={end}
                                className={({ isActive }) =>
                                    isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
                                }
                            >
                                <span className={styles.navNumber}>{number}</span>
                                <span>{label}</span>
                                <span className={styles.navArrow} aria-hidden="true">↗</span>
                            </NavLink>
                        ))}
                    </nav>

                    <div className={styles.routeNote}>
                        <p className={styles.sidebarLabel}>NAVIGATION STATUS</p>
                        <p className={styles.routeNoteTitle}>Your route is ready.</p>
                        <p className={styles.routeNoteCopy}>
                            Move between pages and keep your place in the browser history.
                        </p>
                    </div>
                </aside>

                <div className={styles.outlet}>
                    <Outlet />
                </div>
            </div>
        </section>
    );
};

export default WorkshopLayout;
