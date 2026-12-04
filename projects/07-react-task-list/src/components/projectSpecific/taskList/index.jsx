import { useState } from "react";
import { FaPlus } from "react-icons/fa";
import styles from "./styles.module.css";

const initialTasks = [
    { id: "room", title: "Confirm the room booking", completed: true },
    { id: "slides", title: "Prepare the session slides", completed: false },
    { id: "projector", title: "Test the projector", completed: false },
    { id: "notes", title: "Print attendee notes", completed: false },
    { id: "welcome", title: "Arrange the welcome table", completed: false },
];

const filterOptions = [
    { id: "all", label: "All tasks" },
    { id: "todo", label: "To do" },
    { id: "completed", label: "Completed" },
];

const TaskList = () => {
    const [tasks, setTasks] = useState(initialTasks);
    const [draft, setDraft] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [error, setError] = useState("");

    const completedCount = tasks.filter((task) => task.completed).length;
    const remainingCount = tasks.length - completedCount;
    const visibleTasks = tasks.filter((task) => {
        if (activeFilter === "todo") {
            return !task.completed;
        }

        if (activeFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    const getFilterCount = (filterId) => {
        if (filterId === "todo") {
            return remainingCount;
        }

        if (filterId === "completed") {
            return completedCount;
        }

        return tasks.length;
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const title = draft.trim();

        if (!title) {
            setError("Enter a task before adding it.");
            return;
        }

        setTasks((currentTasks) => [
            { id: crypto.randomUUID(), title, completed: false },
            ...currentTasks,
        ]);
        setDraft("");
        setError("");
    };

    const toggleTask = (taskId) => {
        setTasks((currentTasks) =>
            currentTasks.map((task) =>
                task.id === taskId ? { ...task, completed: !task.completed } : task,
            ),
        );
    };

    const removeTask = (taskId) => {
        setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
    };

    return (
        <section className={styles.taskList} aria-labelledby="task-list-title">
            <div className={styles.card}>
                <div className={styles.cardIntro}>
                    <div>
                        <p className={styles.eyebrow}>Workshop plan</p>
                        <h2 className={styles.title} id="task-list-title">
                            Keep each next step clear.
                        </h2>
                    </div>
                    <p className={styles.introText}>
                        A short list makes it easier to see what is ready and what still needs a hand.
                    </p>
                </div>

                <div className={styles.progress}>
                    <div className={styles.progressText}>
                        <span>{tasks.length} tasks</span>
                        <strong>
                            {completedCount} of {tasks.length} complete
                        </strong>
                    </div>
                    <div
                        className={styles.progressTrack}
                        role="progressbar"
                        aria-label="Workshop tasks completed"
                        aria-valuemin="0"
                        aria-valuemax={Math.max(tasks.length, 1)}
                        aria-valuenow={completedCount}
                        aria-valuetext={`${completedCount} of ${tasks.length} tasks complete`}
                    >
                        <span
                            className={styles.progressFill}
                            style={{ width: tasks.length ? `${(completedCount / tasks.length) * 100}%` : "0%" }}
                        />
                    </div>
                </div>

                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <label className={styles.label} htmlFor="new-task">
                        Add a task
                    </label>
                    <div className={styles.inputRow}>
                        <input
                            className={styles.input}
                            id="new-task"
                            name="task"
                            type="text"
                            value={draft}
                            onChange={(event) => {
                                setDraft(event.target.value);
                                setError("");
                            }}
                            maxLength={80}
                            placeholder="Add a task to the workshop plan"
                            aria-describedby={error ? "task-help task-error" : "task-help"}
                            aria-invalid={Boolean(error)}
                        />
                        <button className={styles.addButton} type="submit">
                            <FaPlus aria-hidden="true" />
                            <span>Add task</span>
                        </button>
                    </div>
                    <div className={styles.formNotes}>
                        <p id="task-help">Keep it short, up to 80 characters.</p>
                        {error && (
                            <p className={styles.error} id="task-error" role="alert">
                                {error}
                            </p>
                        )}
                    </div>
                </form>

                <div className={styles.listHeader}>
                    <h3 className={styles.listTitle}>Tasks</h3>
                    <div className={styles.filters} role="group" aria-label="Filter tasks">
                        {filterOptions.map((filter) => (
                            <button
                                className={`${styles.filterButton} ${activeFilter === filter.id ? styles.filterButtonActive : ""}`}
                                key={filter.id}
                                type="button"
                                aria-pressed={activeFilter === filter.id}
                                onClick={() => setActiveFilter(filter.id)}
                            >
                                <span>{filter.label}</span>
                                <span className={styles.filterCount}>{getFilterCount(filter.id)}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {visibleTasks.length > 0 ? (
                    <ul className={styles.tasks}>
                        {visibleTasks.map((task) => (
                            <li className={styles.task} key={task.id}>
                                <label className={styles.taskLabel}>
                                    <input
                                        className={styles.checkbox}
                                        type="checkbox"
                                        checked={task.completed}
                                        onChange={() => toggleTask(task.id)}
                                        aria-label={`Mark ${task.title} ${task.completed ? "incomplete" : "complete"}`}
                                    />
                                    <span className={styles.taskTitle}>{task.title}</span>
                                </label>
                                <button
                                    className={styles.removeButton}
                                    type="button"
                                    onClick={() => removeTask(task.id)}
                                    aria-label={`Remove ${task.title}`}
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className={styles.emptyState} role="status">
                        No tasks in this view yet.
                    </p>
                )}
            </div>

            <p className={styles.note}>
                This task list lives in React state, so its changes reset when the page reloads.
            </p>
        </section>
    );
};

export default TaskList;

