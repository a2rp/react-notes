import { useSearchParams } from "react-router";
import WorkshopCard from "../workshopCard";
import { workshopTopics, workshops } from "../workshops";
import styles from "./styles.module.css";

const SessionsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedTopic = searchParams.get("topic");
    const isKnownTopic = workshopTopics.some((topic) => topic.value === requestedTopic);
    const selectedTopic = isKnownTopic ? requestedTopic : "all";
    const visibleWorkshops = workshops.filter(
        (workshop) => selectedTopic === "all" || workshop.topic === selectedTopic,
    );

    const handleTopicChange = (event) => {
        const nextParams = new URLSearchParams(searchParams);
        const nextTopic = event.target.value;

        if (nextTopic === "all") {
            nextParams.delete("topic");
        } else {
            nextParams.set("topic", nextTopic);
        }

        setSearchParams(nextParams);
    };

    return (
        <section className={styles.page} aria-labelledby="sessions-title">
            <p className={styles.kicker}>THE WORKSHOP INDEX / 02</p>
            <div className={styles.headingRow}>
                <div>
                    <h2 id="sessions-title">A route for every question.</h2>
                    <p className={styles.lead}>
                        Each session focuses on one practical skill and ends with something you can
                        take into your own work.
                    </p>
                </div>
                <label className={styles.filter}>
                    <span>Filter by topic</span>
                    <select value={selectedTopic} onChange={handleTopicChange}>
                        {workshopTopics.map((topic) => (
                            <option key={topic.value} value={topic.value}>
                                {topic.label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {requestedTopic && !isKnownTopic && (
                <p className={styles.filterNotice} role="status">
                    That topic is not in the index. Showing all workshops.
                </p>
            )}

            <p className={styles.resultCount} aria-live="polite">
                Showing {visibleWorkshops.length} {visibleWorkshops.length === 1 ? "workshop" : "workshops"}
            </p>

            <div className={styles.workshopGrid}>
                {visibleWorkshops.map((workshop) => (
                    <WorkshopCard key={workshop.id} workshop={workshop} />
                ))}
            </div>
        </section>
    );
};

export default SessionsPage;
