import { useState } from "react";
import styles from "./styles.module.css";

const emptyRequest = {
    name: "",
    email: "",
};

const RequestForm = () => {
    const [request, setRequest] = useState(emptyRequest);
    const [error, setError] = useState("");
    const [submittedName, setSubmittedName] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.currentTarget;

        setRequest((currentRequest) => ({
            ...currentRequest,
            [name]: value,
        }));
        setError("");
        setSubmittedName("");
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const name = request.name.trim();

        if (!name) {
            setError("Please enter a name.");
            setSubmittedName("");
            return;
        }

        setError("");
        setSubmittedName(name);
        setRequest(emptyRequest);
    };

    return (
        <section className={styles.panel} aria-labelledby="request-form-title">
            <p className={styles.eyebrow}>Local demo</p>
            <h2 className={styles.title} id="request-form-title">
                Send a request
            </h2>
            <p className={styles.description}>
                Enter your name and email. This demo handles the form in the browser only.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label htmlFor="request-name">Your name</label>
                    <input
                        id="request-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={request.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="request-email">Email address</label>
                    <input
                        id="request-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={request.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}

                <button className={styles.submitButton} type="submit">
                    Send request
                </button>
            </form>

            {submittedName && (
                <p className={styles.success} role="status">
                    Thanks, {submittedName}. Your request was handled locally. No message was sent.
                </p>
            )}
        </section>
    );
};

export default RequestForm;