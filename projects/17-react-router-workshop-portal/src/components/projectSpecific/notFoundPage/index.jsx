import { FiMap } from "react-icons/fi";
import { Link } from "react-router";
import styles from "./styles.module.css";

const NotFoundPage = () => {
    return (
        <section className={styles.page} aria-labelledby="not-found-title">
            <FiMap className={styles.mapIcon} aria-hidden="true" />
            <p className={styles.kicker}>404 / ROUTE NOT FOUND</p>
            <h1 id="not-found-title">This path is off the map.</h1>
            <p>
                We could not match that address to a workshop page. Return to the overview and take
                another route.
            </p>
            <Link className={styles.homeLink} to="/">Back to the overview</Link>
        </section>
    );
};

export default NotFoundPage;
