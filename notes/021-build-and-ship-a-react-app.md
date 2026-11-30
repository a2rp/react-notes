# 021 - Build and Ship a React App

> **Level:** Beginner to intermediate - **Section:** Organize and ship an application - **Prerequisites:** Chapters 001-020
>
> **Goal:** Use the React skills from this course to plan, build, test, and release a small task tracker without adding complexity the app does not need.

## What you will build

A small client-rendered task tracker that lets a person:

- Add a task, mark it complete, and delete it.
- Show all, active, or completed tasks.
- Keep tasks after a browser refresh using local storage.
- Use the app with a keyboard and on a small screen.

This is a learning project, so it uses a Vite React app and browser storage. It has no accounts, shared data, or backend. Use a framework and server-side storage when the app's requirements need server rendering, authentication, or shared data. Chapter 018 covers that choice, and chapter 020 covers production builds and hosting.

---

## 1. Write down the behavior before writing components

Turn the idea into small requirements you can verify:

1. A person can enter a non-empty task and submit with a button or the Enter key.
2. New tasks start as incomplete and appear in the list.
3. A checkbox changes a task between active and completed.
4. A delete button removes only its task.
5. Filters show the matching tasks and the counts match the task list.
6. An empty list and an empty filter result both have a helpful message.
7. Tasks remain after a refresh in the same browser.
8. Controls have visible labels, keyboard focus, and clear feedback.

These requirements define the first release. Features such as due dates, accounts, drag-and-drop, themes, and a backend can wait until the basic workflow works. A short scope prevents a small practice app from turning into an unfinished platform.

---

## 2. Create the project and confirm the starter works

For this client-rendered learning app, create a Vite React project:

~~~bash
npm create vite@latest task-tracker -- --template react
cd task-tracker
npm install
npm run dev
~~~

Follow the current Node.js requirements printed by Vite. Open the local address shown in the terminal and confirm the starter page renders. Keep the package manager and lockfile that the project uses. If you are working in an existing repository, inspect its scripts and structure first; do not run a scaffold command over existing project files.

Before adding features, identify the files you will edit. A small app can start with `src/App.jsx` and `src/App.css`. Split a component into another file when it has a clear responsibility or is useful elsewhere, not just because it has a few lines of JSX.

---

## 3. Plan the data and component tree

Each task needs a stable identifier, a title, and a completion value:

~~~js
{
  id: "stable-unique-id",
  title: "Read the React notes",
  completed: false
}
~~~

Plan the interface around the work each part does:

~~~text
App
|- TaskForm
|- TaskFilters
|- TaskList
   |- TaskItem
~~~

Keep the source of truth for the task list in `App`, because adding, filtering, completing, and deleting all affect the same list. `TaskForm` owns its temporary input text. `TaskFilters` receives the current filter and a callback. `TaskList` receives the visible tasks and the callbacks needed by each item. Data flows down through props, and user actions flow up through callbacks.

Choose only the state the app must remember:

| Value | State? | Reason |
| --- | --- | --- |
| `tasks` | Yes | The person can add, complete, and delete tasks |
| `filter` | Yes | The person can change which tasks are visible |
| `draft` | Yes, inside `TaskForm` | It changes while the person types |
| `visibleTasks` | No | It can be calculated from `tasks` and `filter` |
| `completedCount` | No | It can be calculated from `tasks` |

Do not store a filtered copy or a separate task count in state. Duplicated state can get out of sync with the original list.

---

## 4. Build a working version in small steps

Start with a page that renders the heading, an empty message, and a form. Then add one feature at a time: create tasks, complete them, delete them, filter them, and finally persist them. Run the app after each step. This makes it easier to connect a bug to the change that introduced it.

The following example shows the main pieces in one file. It keeps the data and actions in `App`, and uses small child components for the form, filters, and task row.

~~~jsx
import { useEffect, useState } from "react";
import "./App.css";

const STORAGE_KEY = "task-tracker:v1";

function isTask(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    value.title.trim().length > 0 &&
    typeof value.completed === "boolean"
  );
}

function loadTasks() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return [];
  }
}

function TaskForm({ onAdd }) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const title = draft.trim();

    if (!title) {
      setError("Enter a task before adding it.");
      return;
    }

    onAdd(title);
    setDraft("");
    setError("");
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label htmlFor="new-task">New task</label>
      <div className="task-form__controls">
        <input
          id="new-task"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-describedby={error ? "task-form-error" : undefined}
        />
        <button type="submit">Add task</button>
      </div>
      {error && <p id="task-form-error" role="alert">{error}</p>}
    </form>
  );
}

const filters = ["all", "active", "completed"];

function TaskFilters({ value, onChange }) {
  return (
    <div className="task-filters" role="group" aria-label="Filter tasks">
      {filters.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={value === filter}
          onClick={() => onChange(filter)}
        >
          {filter[0].toUpperCase() + filter.slice(1)}
        </button>
      ))}
    </div>
  );
}

function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className="task-row">
      <label className="task-row__title">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span className={task.completed ? "is-complete" : ""}>
          {task.title}
        </span>
      </label>
      <button
        type="button"
        aria-label={`Delete ${task.title}`}
        onClick={() => onDelete(task.id)}
      >
        Delete
      </button>
    </li>
  );
}

function TaskList({ tasks, filter, onToggle, onDelete }) {
  if (tasks.length === 0) {
    const message = filter === "all"
      ? "No tasks yet. Add one above to get started."
      : `No ${filter} tasks.`;

    return <p className="empty-state" aria-live="polite">{message}</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [filter, setFilter] = useState("all");
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [tasks]);

  function addTask(title) {
    setTasks((currentTasks) => [
      ...currentTasks,
      { id: crypto.randomUUID(), title, completed: false },
    ]);
  }

  function toggleTask(id) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function deleteTask(id) {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== id)
    );
  }

  const visibleTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <main className="app">
      <header className="app__header">
        <p className="eyebrow">A small, useful list</p>
        <h1>Task tracker</h1>
        <p>{tasks.length - completedCount} active · {completedCount} completed</p>
      </header>

      <TaskForm onAdd={addTask} />
      <TaskFilters value={filter} onChange={setFilter} />

      {storageError && (
        <p role="status">This browser could not save your latest changes.</p>
      )}

      <TaskList
        tasks={visibleTasks}
        filter={filter}
        onToggle={toggleTask}
        onDelete={deleteTask}
      />
    </main>
  );
}
~~~

This example is intentionally a single small app. If it grows, move `TaskForm`, `TaskFilters`, and `TaskItem` into separate files and keep the task model and actions in a sensible feature folder. Do not create an abstraction for only one use unless it makes the code easier to understand.

---

## 5. Understand the important React decisions

### Update arrays immutably

The handlers use functional state updates because each new task list is calculated from the previous list. `map` changes the matching task by creating a new object, and `filter` creates a new list without the deleted task. Do not mutate the existing array or task object in place.

### Use stable keys

`key={task.id}` helps React match each item with the same task between renders. Do not use the array index as a key for a list that can be filtered, deleted, or reordered. An index can make React attach an old input state or DOM element to the wrong task.

### Derive display values during render

`visibleTasks` and `completedCount` are calculated from `tasks` and `filter`. They do not need their own state or an Effect. If the source changes, React renders with the updated derived values.

### Use Effects only for synchronization

Saving to `localStorage` synchronizes React state with a browser storage system, so an Effect is appropriate. Filtering is just a calculation, so it stays in render. A click that adds a task is handled by its event callback, not by an Effect.

### Keep stored data small and validate it

Local storage can contain stale, malformed, or manually edited values. `loadTasks` catches invalid JSON and keeps only entries with the expected shape. It is not a database, and it is not suitable for passwords, session secrets, or data that must sync across devices. The security chapter explains why data from browser storage still needs validation.

---

## 6. Make the interface usable

The example uses real form controls and buttons instead of clickable `div` elements. Keep the same care in the stylesheet:

- Give the app a readable maximum width and enough spacing on narrow screens.
- Let form controls wrap or stack when the screen is too small.
- Preserve a visible `:focus-visible` outline for keyboard users.
- Make text, borders, and button states readable against their backgrounds.
- Use a visual completion style that does not rely on color alone.
- Keep the delete button's accessible name specific to its task.
- Show useful empty states for both an empty list and a filter with no matches.

Use CSS Grid or Flexbox for layout, and test with a narrow viewport rather than assuming the desktop layout will shrink correctly. The detailed accessible-name, keyboard, and contrast checks are in chapter 013.

For example, these small rules give the app a readable width, a flexible form, clear focus, and a layout that stacks on narrow screens:

~~~css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  font-family: system-ui, sans-serif;
  background: #0b1220;
  color: #eef4ff;
}

button,
input {
  font: inherit;
}

.app {
  width: min(100% - 2rem, 42rem);
  margin: 4rem auto;
}

.task-form__controls,
.task-filters,
.task-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.task-form__controls input {
  min-width: 0;
  flex: 1;
}

.task-list {
  display: grid;
  gap: 0.75rem;
  padding: 0;
  list-style: none;
}

.task-row {
  justify-content: space-between;
  padding: 0.9rem;
  border: 1px solid #334155;
  border-radius: 0.75rem;
}

.task-row__title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  overflow-wrap: anywhere;
}

.is-complete {
  text-decoration: line-through;
  opacity: 0.7;
}

button:focus-visible,
input:focus-visible {
  outline: 3px solid #7db7ff;
  outline-offset: 3px;
}

@media (max-width: 32rem) {
  .app {
    margin: 2rem auto;
  }

  .task-form__controls {
    align-items: stretch;
    flex-direction: column;
  }
}
~~~

---

## 7. Test the behavior before release

Use the testing approach from chapter 015. Start with user-observable behavior rather than testing implementation details such as a particular state variable name.

Check these flows manually while developing, then automate the important ones in the project's test setup:

1. Submit an empty or whitespace-only value. No task should be added, and the form should explain what is needed.
2. Add a task with the button, then add another with Enter.
3. Complete a task and confirm the active and completed counts update.
4. Switch each filter and confirm only matching tasks appear.
5. Delete one task and confirm the others remain unchanged.
6. Reload the page and confirm saved tasks return.
7. Check both empty-list and no-filter-results messages.
8. Navigate the form, filters, checkbox, and delete button using only a keyboard.
9. Test at a narrow screen width and inspect the browser console for errors.

For the persistence behavior, test in an isolated browser profile or clear the app's local storage between runs. Avoid relying on your personal browser data as the test fixture.

---

## 8. Prepare and ship the app

Use the project's scripts and follow the production guidance in chapter 020. For the Vite starter, a typical release check is:

~~~bash
npm run build
npm run preview
~~~

Preview the built version and repeat the important flows. Then deploy the generated static output to a host that supports client-side routes if you add a router. Confirm the deployed site uses the correct base path and that refreshes work on nested routes. If you later add a backend, configure its URL as public client configuration and keep private credentials on the server.

Before sharing the release, verify:

- The build and required tests pass.
- The app loads directly from its deployed URL.
- Add, complete, delete, filter, and refresh persistence work in the deployed app.
- The page works with keyboard input and at mobile widths.
- Browser console and server logs do not show unexpected errors.
- You know how to revert to the previous working deployment.

---

## 9. Common mistakes to avoid

| Mistake | Better approach |
| --- | --- |
| Starting with many features before the first workflow works | Finish the small acceptance criteria first, then add one feature at a time |
| Keeping a second state copy of filtered tasks or counts | Calculate them from the task list and active filter |
| Mutating a task array directly | Use a functional state update and return a new array or object |
| Using array indexes as task keys | Give each task a stable ID |
| Adding Effects for filtering or button clicks | Calculate derived values during render and handle actions in event callbacks |
| Assuming local storage is secure, shared, or always available | Treat it as browser-local storage, validate its data, and show a save warning if unavailable |
| Testing only while the dev server is running | Build, preview, and smoke test the deployed version |
| Adding login without a trusted backend | Authentication and authorization must be enforced by a server |

---

## Quick check

1. Which app values should be state, and which should be derived?
2. Why does each task need a stable key?
3. Where should the add button's logic run?
4. Why is an Effect useful for saving to local storage but unnecessary for filtering?
5. Does saving tasks in local storage let multiple users share the same list?
6. What should you test after a production build?

**Answers:** Keep the task list, selected filter, and current form draft as state; calculate visible tasks and counts from them. Stable keys let React preserve the right item identity when a list changes. Run the add logic in the form's submit handler. Local storage is an external browser system, while filtering is a calculation from existing state. No, browser storage is local to that browser and profile. Preview and smoke test the built app, including the main interactions, persistence, routes if present, responsive layout, and error output.

---

## Key points

- Define a small set of user-visible requirements before coding.
- Build a static interface first, then add one interaction at a time.
- Keep state minimal, update it immutably, and derive display values during render.
- Split components by responsibility and pass data down and callbacks up.
- Use accessible native controls, stable list keys, and helpful empty and error states.
- Validate data loaded from local storage and do not treat browser storage as a backend.
- Test real user flows, then build, preview, deploy, and verify the released app.

---

## Official references

- [Thinking in React](https://react.dev/learn/thinking-in-react)
- [Managing State](https://react.dev/learn/managing-state)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React component lists and keys](https://react.dev/learn/rendering-lists)
- [Vite Getting Started](https://vite.dev/guide/)
- [Vite building for production](https://vite.dev/guide/build)
- [Vite static deployment](https://vite.dev/guide/static-deploy)
