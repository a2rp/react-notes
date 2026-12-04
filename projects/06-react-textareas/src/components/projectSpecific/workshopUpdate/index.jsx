import { useState } from "react";
import styles from "./styles.module.css";

const maximumLength = 300;

const WorkshopUpdate = () => {
    const [message, setMessage] = useState("");
    const [savedMessage, setSavedMessage] = useState("");
    const [error, setError] = useState("");

    const remainingCharacters = maximumLength - message.length;

    const handleSubmit = (event) => {
        event.preventDefault();

        const cleanedMessage = message.trim();

        if (!cleanedMessage) {
            setError("Write a message before saving your update.");
            setSavedMessage("");
            return;
        }

        setError("");
        setMessage(cleanedMessage);
        setSavedMessage(cleanedMessage);
    };

    const handleClear = () => {
        setMessage("");
        setSavedMessage("");
        setError("");
    };

    return (
        <section className={styles.panel} aria-labelledby="workshop-update-title">
            <p className={styles.eyebrow}>Workshop notes</p>
            <h2 className={styles.title} id="workshop-update-title">
                Write an update
            </h2>
            <p className={styles.description}>
                Add a short message for the people attending your workshop.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
                <label className={styles.label} htmlFor="workshop-update">
                    Your update
                </label>
                <textarea
                    className={styles.textarea}
                    id="workshop-update"
                    name="update"
                    rows={6}
                    maxLength={maximumLength}
                    required
                    value={message}
                    onChange={(event) => {
                        setMessage(event.target.value);
                        setError("");
                    }}
                    aria-describedby="update-help update-count"
                    placeholder="Share what people should know..."
                />
                <div className={styles.fieldMeta}>
                    <p id="update-help">Keep the update under {maximumLength} characters.</p>
                    <p id="update-count" aria-live="polite">
                        {remainingCharacters} characters remaining
                    </p>
                </div>

                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}

                <div className={styles.actions}>
                    <button className={styles.saveButton} type="submit">
                        Save update
                    </button>
                    <button className={styles.clearButton} type="button" onClick={handleClear}>
                        Clear
                    </button>
                </div>
            </form>

            <section className={styles.preview} aria-live="polite" aria-labelledby="preview-title">
                <h3 className={styles.previewTitle} id="preview-title">
                    Saved update
                </h3>
                {savedMessage ? (
                    <p className={styles.previewMessage}>{savedMessage}</p>
                ) : (
                    <p className={styles.emptyPreview}>Your saved update will appear here.</p>
                )}
            </section>
        </section>
    );
};

export default WorkshopUpdate;