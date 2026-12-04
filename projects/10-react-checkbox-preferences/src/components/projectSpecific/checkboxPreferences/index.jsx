import { useState } from "react";
import styles from "./styles.module.css";

const topics = [
    {
        id: "components",
        label: "Reusable components",
        description: "Build a page from small, understandable interface pieces.",
    },
    {
        id: "forms",
        label: "Accessible forms",
        description: "Give inputs clear labels and helpful structure.",
    },
    {
        id: "state",
        label: "State and user interactions",
        description: "Keep the screen in sync when a person makes a choice.",
    },
];

const CheckboxPreferences = () => {
    const [selectedTopics, setSelectedTopics] = useState([]);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [savedPreferences, setSavedPreferences] = useState(null);

    const handleTopicChange = (event) => {
        const { checked, value } = event.target;

        setSelectedTopics((currentTopics) => {
            if (checked) {
                return [...currentTopics, value];
            }

            return currentTopics.filter((topicId) => topicId !== value);
        });
        setSavedPreferences(null);
    };

    const handleConsentChange = (event) => {
        setAcceptedTerms(event.target.checked);
        setSavedPreferences(null);
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const submittedTopics = formData.getAll("topics");
        const consentWasSubmitted = formData.get("acceptedTerms") === "yes";

        setSavedPreferences({
            topics: submittedTopics,
            acceptedTerms: consentWasSubmitted,
        });
    };

    const handleReset = () => {
        setSelectedTopics([]);
        setAcceptedTerms(false);
        setSavedPreferences(null);
    };

    const selectedLabels = topics
        .filter((topic) => selectedTopics.includes(topic.id))
        .map((topic) => topic.label);

    return (
        <section className={styles.preferences} aria-labelledby="preferences-title">
            <div className={styles.card}>
                <div className={styles.cardHeader}>
                    <div>
                        <p className={styles.eyebrow}>OpenBench workshop preferences</p>
                        <h2 className={styles.title} id="preferences-title">
                            Make this workshop yours.
                        </h2>
                    </div>
                    <p className={styles.description}>
                        Choose the sessions you are interested in.
                    </p>
                </div>

                <div className={styles.content}>
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <fieldset className={styles.topicGroup}>
                            <legend>Workshop topics</legend>
                            <div className={styles.topicList}>
                                {topics.map((topic) => (
                                    <label className={styles.topicCard} key={topic.id}>
                                        <input
                                            type="checkbox"
                                            name="topics"
                                            value={topic.id}
                                            checked={selectedTopics.includes(topic.id)}
                                            onChange={handleTopicChange}
                                        />
                                        <span className={styles.topicText}>
                                            <span className={styles.topicTitle}>{topic.label}</span>
                                            <span className={styles.topicDescription}>
                                                {topic.description}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <label className={styles.consent}>
                            <input
                                type="checkbox"
                                name="acceptedTerms"
                                value="yes"
                                checked={acceptedTerms}
                                onChange={handleConsentChange}
                                required
                            />
                            <span>I agree to the workshop participation terms.</span>
                        </label>

                        <div className={styles.actions}>
                            <button className={styles.saveButton} type="submit">
                                Save preferences
                            </button>
                            <button className={styles.resetButton} type="button" onClick={handleReset}>
                                Reset choices
                            </button>
                        </div>
                    </form>

                    <section
                        className={styles.summary}
                        aria-labelledby="summary-title"
                        aria-live="polite"
                    >
                        <div className={styles.summaryHeader}>
                            <p className={styles.eyebrow}>Your selection</p>
                            <h3 id="summary-title">Your current choices</h3>
                        </div>

                        {selectedLabels.length > 0 ? (
                            <ul className={styles.selectedTopics}>
                                {selectedLabels.map((label) => (
                                    <li key={label}>{label}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className={styles.emptySummary}>No workshop topics selected yet.</p>
                        )}

                        <p className={styles.consentStatus}>
                            Terms accepted: <strong>{acceptedTerms ? "Yes" : "No"}</strong>
                        </p>

                        {savedPreferences && (
                            <p className={styles.savedStatus} role="status">
                                Preferences saved in this page. Submitted topic IDs:{" "}
                                {savedPreferences.topics.length > 0
                                    ? savedPreferences.topics.join(", ")
                                    : "none"}
                                . Consent: {savedPreferences.acceptedTerms ? "yes" : "no"}.
                            </p>
                        )}
                    </section>
                </div>
            </div>
            <p className={styles.localNote}>
                Your choices stay in this page. No information is sent to a server.
            </p>
        </section>
    );
};

export default CheckboxPreferences;
