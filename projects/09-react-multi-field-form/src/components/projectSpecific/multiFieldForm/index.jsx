import { useState } from "react";
import styles from "./styles.module.css";

const emptyForm = {
    fullName: "",
    email: "",
    topic: "",
    message: "",
};

const topicLabels = {
    schedule: "Workshop schedule",
    materials: "Materials to bring",
    accessibility: "Accessibility",
};

const MultiFieldForm = () => {
    const [formValues, setFormValues] = useState(emptyForm);
    const [submittedValues, setSubmittedValues] = useState(null);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormValues((currentValues) => ({
            ...currentValues,
            [name]: value,
        }));
        setSubmittedValues(null);
        setError("");
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const fullName = formValues.fullName.trim();
        const message = formValues.message.trim();

        if (!fullName || !formValues.topic || !message) {
            setError("Complete each required field before reviewing your request.");
            return;
        }

        setError("");
        setSubmittedValues({
            ...formValues,
            fullName,
            email: formValues.email.trim(),
            message,
        });
    };

    const handleReset = () => {
        setFormValues(emptyForm);
        setSubmittedValues(null);
        setError("");
    };

    return (
        <section className={styles.formSection} aria-labelledby="request-title">
            <div className={styles.card}>
                <div className={styles.cardHeader}>
                    <div>
                        <p className={styles.eyebrow}>Send a question</p>
                        <h2 className={styles.title} id="request-title">
                            Contact the workshop team
                        </h2>
                    </div>
                    <p className={styles.description}>
                        Share a question about an upcoming workshop.
                    </p>
                </div>

                <div className={styles.content}>
                    <form className={styles.form} onSubmit={handleSubmit} onReset={handleReset}>
                        <div className={styles.fields}>
                            <div className={styles.field}>
                                <label htmlFor="contact-name">Full name</label>
                                <input
                                    autoComplete="name"
                                    id="contact-name"
                                    name="fullName"
                                    type="text"
                                    value={formValues.fullName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="contact-email">Email address</label>
                                <input
                                    autoComplete="email"
                                    id="contact-email"
                                    name="email"
                                    type="email"
                                    value={formValues.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="request-topic">What is your question about?</label>
                                <select
                                    id="request-topic"
                                    name="topic"
                                    value={formValues.topic}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="" disabled>
                                        Choose a topic
                                    </option>
                                    <option value="schedule">Workshop schedule</option>
                                    <option value="materials">Materials to bring</option>
                                    <option value="accessibility">Accessibility</option>
                                </select>
                            </div>

                            <div className={`${styles.field} ${styles.messageField}`}>
                                <label htmlFor="request-message">Message</label>
                                <textarea
                                    id="request-message"
                                    name="message"
                                    rows={5}
                                    value={formValues.message}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <p className={styles.error} role="alert">
                                {error}
                            </p>
                        )}

                        <div className={styles.actions}>
                            <button className={styles.submitButton} type="submit">
                                Review request
                            </button>
                            <button className={styles.resetButton} type="reset">
                                Reset form
                            </button>
                        </div>
                    </form>

                    <section
                        className={styles.preview}
                        aria-labelledby="preview-title"
                        aria-live="polite"
                    >
                        <div className={styles.previewHeading}>
                            <p className={styles.eyebrow}>Your details</p>
                            <h3 id="preview-title">Request preview</h3>
                        </div>

                        {submittedValues ? (
                            <dl className={styles.previewList}>
                                <div>
                                    <dt>Name</dt>
                                    <dd>{submittedValues.fullName}</dd>
                                </div>
                                <div>
                                    <dt>Email</dt>
                                    <dd>{submittedValues.email}</dd>
                                </div>
                                <div>
                                    <dt>Topic</dt>
                                    <dd>{topicLabels[submittedValues.topic]}</dd>
                                </div>
                                <div>
                                    <dt>Message</dt>
                                    <dd>{submittedValues.message}</dd>
                                </div>
                            </dl>
                        ) : (
                            <p className={styles.emptyPreview}>
                                Your completed request will appear here after you review it.
                            </p>
                        )}

                        <p className={styles.localNote} role="status">
                            {submittedValues
                                ? "Request reviewed in this page."
                                : "This preview stays in your browser. No email or API request is sent."}
                        </p>
                    </section>
                </div>
            </div>
        </section>
    );
};

export default MultiFieldForm;
