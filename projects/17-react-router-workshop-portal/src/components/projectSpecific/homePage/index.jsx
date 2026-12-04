import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router";
import WorkshopCard from "../workshopCard";
import { workshops } from "../workshops";
import styles from "./styles.module.css";

const HomePage = () => {
    return (
        <section className={styles.page} aria-labelledby="home-title">
            <p className={styles.kicker}>START HERE / FIELD GUIDE 01</p>
            <h2 id="home-title">Good interfaces start with good questions.</h2>
            <p className={styles.lead}>
                Pick a practical challenge, follow a focused session, and leave with a pattern you
                can use in your next React project.
            </p>
            <Link className={styles.primaryLink} to="/sessions">
                Browse all workshops <FiArrowRight aria-hidden="true" />
            </Link>

            <div className={styles.featuredHeader}>
                <div>
                    <p className={styles.kicker}>FEATURED ROUTES</p>
                    <h3>Choose a useful next step.</h3>
                </div>
                <span className={styles.count}>03 / SESSIONS</span>
            </div>

            <div className={styles.featuredGrid}>
                {workshops.slice(0, 2).map((workshop) => (
                    <WorkshopCard key={workshop.id} workshop={workshop} compact />
                ))}
            </div>
        </section>
    );
};

export default HomePage;
