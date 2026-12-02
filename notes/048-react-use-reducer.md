# 048 - Manage Related State with useReducer

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, props, state, events, and rendering lists. See [React components](020-react-components.md), [Render lists with map() in React](010-rendering-lists-with-map-in-react.md), [Handling events in React](025-handling-events-in-react.md), and [Manage component state with useState](044-react-use-state.md).<br>
**Core idea:** `useReducer` stores a state value and a `dispatch` function. Event handlers dispatch actions describing what happened, and a reducer returns the next state from the current state and action.

<hr>

<a href="047-react-use-ref.md"><img align="left" src="nav/previous-react-use-reducer.svg" alt="&#8592; Previous: Store DOM references and values with useRef"></a>
<a href="049-react-use-callback.md"><img align="right" src="nav/next-react-use-callback.svg" alt="Next: Keep callback props stable with useCallback &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

When a feature has several related ways to change the same state, update logic can spread across many event handlers. A reducer brings those state transitions into one place. In this chapter, you will build a workshop task list with actions to add, complete, delete, and clear tasks.

---

## What you will learn

- Explain the roles of a reducer, an action, and `dispatch`.
- Set up `useReducer` with an initial state and a reducer function.
- Return updated arrays and objects without mutating the existing state.
- Keep related state transitions together while leaving simple local state in `useState`.
- Derive counts from the current state instead of storing duplicate values.
- Recognize reducer mistakes such as missing return values, mutation, and side effects.

---

## When a reducer helps

With `useState`, each event handler contains the logic for the state change it performs. That is clear when a component has a small number of independent values. If many handlers update the same related state, it can become harder to see all the rules or keep them consistent.

For example, a task list might need to add a task, toggle its completion, delete it, and clear all completed tasks. Those actions all change the same task collection. A reducer keeps the rules for those changes in one function.

The parts fit together like this:

1. The component holds the current state with `useReducer`.
2. An event handler calls `dispatch` with an action describing what happened.
3. React calls the reducer with the current state and that action.
4. The reducer returns the next state, and React renders with it.

An **action** is usually a plain JavaScript object with a `type` field and any data needed for the update. The **reducer** is a regular function that receives the current state and action and returns the next state. **Dispatching** means sending an action to React through the `dispatch` function.

---

## Set up `useReducer`

Import the Hook and pass it a reducer function and an initial state:

```jsx
const [state, dispatch] = useReducer(reducer, initialState);
```

- `state` is the current value for this render.
- `dispatch` sends an action to the reducer.
- `reducer` decides what next state to return.
- `initialState` is the starting value used by the first render.

The reducer receives `(state, action)`. It should return a complete next state value. When the state is an object, return a new object containing all the fields the component needs. When it contains an array, create a new array for changes rather than modifying the existing one.

---

## Build a workshop task list

Replace the contents of `src/App.jsx` in your React practice app with this complete example:

**`src/App.jsx`**

```jsx
import { useReducer, useState } from "react";
import "./App.css";

const initialState = {
  tasks: [
    { id: 1, text: "Test the microphone", completed: false },
    { id: 2, text: "Print the workshop guide", completed: true },
  ],
  nextId: 3,
  notice: "Choose a task or add one for the workshop.",
};

function taskReducer(state, action) {
  switch (action.type) {
    case "taskAdded": {
      const text = action.text.trim();

      if (!text) {
        return { ...state, notice: "Enter a task name before adding it." };
      }

      const newTask = {
        id: state.nextId,
        text,
        completed: false,
      };

      return {
        ...state,
        tasks: [...state.tasks, newTask],
        nextId: state.nextId + 1,
        notice: `Added "${text}".`,
      };
    }

    case "taskToggled": {
      const task = state.tasks.find((item) => item.id === action.id);

      if (!task) {
        return state;
      }

      const completed = !task.completed;

      return {
        ...state,
        tasks: state.tasks.map((item) =>
          item.id === action.id ? { ...item, completed } : item
        ),
        notice: completed ? "Task marked complete." : "Task reopened.",
      };
    }

    case "taskDeleted": {
      const task = state.tasks.find((item) => item.id === action.id);

      if (!task) {
        return state;
      }

      return {
        ...state,
        tasks: state.tasks.filter((item) => item.id !== action.id),
        notice: `Removed "${task.text}".`,
      };
    }

    case "completedCleared": {
      const tasks = state.tasks.filter((task) => !task.completed);
      const removedCount = state.tasks.length - tasks.length;

      if (removedCount === 0) {
        return { ...state, notice: "There are no completed tasks to clear." };
      }

      return {
        ...state,
        tasks,
        notice: `Cleared ${removedCount} completed ${removedCount === 1 ? "task" : "tasks"}.`,
      };
    }

    default:
      throw new Error(`Unknown task action: ${action.type}`);
  }
}

export default function App() {
  const [state, dispatch] = useReducer(taskReducer, initialState);
  const [draft, setDraft] = useState("");

  const completedCount = state.tasks.filter((task) => task.completed).length;
  const openCount = state.tasks.length - completedCount;

  function handleAddTask(event) {
    event.preventDefault();

    const text = draft.trim();
    dispatch({ type: "taskAdded", text });

    if (text) {
      setDraft("");
    }
  }

  return (
    <main className="task-app">
      <h1>Workshop task list</h1>
      <p>Keep track of the small jobs that help the next session run well.</p>

      <form className="task-form" onSubmit={handleAddTask}>
        <label htmlFor="new-task">New task</label>
        <div className="task-form__controls">
          <input
            id="new-task"
            name="task"
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="For example, arrange the chairs"
            required
          />
          <button type="submit">Add task</button>
        </div>
      </form>

      <p className="task-summary">
        {openCount} open, {completedCount} completed
      </p>

      {state.tasks.length > 0 ? (
        <ul className="task-list">
          {state.tasks.map((task) => (
            <li className="task-row" key={task.id}>
              <label className="task-row__label">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => dispatch({ type: "taskToggled", id: task.id })}
                />
                <span className={task.completed ? "task-row__text--done" : ""}>
                  {task.text}
                </span>
              </label>
              <button
                type="button"
                className="task-row__delete"
                aria-label={`Delete ${task.text}`}
                onClick={() => dispatch({ type: "taskDeleted", id: task.id })}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No tasks yet. Add one above to get started.</p>
      )}

      <button
        type="button"
        onClick={() => dispatch({ type: "completedCleared" })}
        disabled={completedCount === 0}
      >
        Clear completed tasks
      </button>

      <p className="task-notice" role="status">
        {state.notice}
      </p>
    </main>
  );
}
```

Add a few styles so the form and task rows are easy to read:

**`src/App.css`**

```css
#root {
  box-sizing: border-box;
  max-width: none;
  min-height: 100vh;
  margin: 0;
  padding: 0;
  text-align: left;
  width: 100%;
}

body {
  display: block;
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1d2939;
  background: #f4f6fa;
}

button,
input {
  font: inherit;
}

button {
  padding: 0.55rem 0.8rem;
  border: 1px solid #61738e;
  border-radius: 0.4rem;
  color: #1d2939;
  background: #fff;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

button:focus-visible,
input:focus-visible {
  outline: 3px solid #3478d4;
  outline-offset: 2px;
}

.task-app {
  width: min(100% - 2rem, 44rem);
  margin: 2.5rem auto;
}

.task-form {
  display: grid;
  gap: 0.5rem;
}

.task-form__controls {
  display: flex;
  gap: 0.5rem;
}

.task-form__controls input {
  min-width: 0;
  flex: 1;
  padding: 0.6rem;
  border: 1px solid #98a6b8;
  border-radius: 0.4rem;
}

.task-summary {
  margin: 1.5rem 0 0.5rem;
  font-weight: 600;
}

.task-list {
  display: grid;
  gap: 0.6rem;
  padding: 0;
  list-style: none;
}

.task-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem;
  border: 1px solid #d0d7e2;
  border-radius: 0.5rem;
  background: #fff;
}

.task-row__label {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.task-row__text--done {
  color: #667085;
  text-decoration: line-through;
}

.task-row__delete {
  flex: 0 0 auto;
}

.task-notice {
  min-height: 1.5em;
  color: #344c6b;
}

@media (max-width: 28rem) {
  .task-form__controls {
    align-items: stretch;
    flex-direction: column;
  }
}
```

If the development server is not running, start it from the project folder:

```bash
npm run dev
```

Open the local address shown in the terminal. Toggle a task, add a new task, delete one, and clear completed tasks. The open and completed counts should always match the visible task list. A truly empty field is blocked by the browser's required check. Try submitting whitespace-only input and confirm the reducer trims it and explains what to fix.

---

## Follow one action through the reducer

When the add form is submitted, `handleAddTask` dispatches an object such as `{ type: "taskAdded", text: "Arrange the chairs" }`. The handler describes the event. It does not decide how to edit the task collection.

React calls `taskReducer(state, action)`. The `taskAdded` case trims the text, creates a task with the next ID, returns a new task array, increments `nextId`, and updates the notice. React stores that returned object as the next state and renders the app again.

Other handlers dispatch `taskToggled`, `taskDeleted`, or `completedCleared`. Each case applies one state transition. This makes the behavior easier to find and keeps the event handlers short.

The `draft` field still uses `useState`. It is a small, local input value and does not need to join the task reducer. A component can use `useState` and `useReducer` together when their state has different responsibilities.

---

## Keep the reducer pure and immutable

A reducer should be a **pure function**: for the same state and action, it returns the same next state and does not perform outside work. Do not make network requests, write to the DOM, start timers, or change variables outside the reducer. Handle those tasks in an event handler or an Effect when appropriate.

Treat the current state as read-only. The example uses `map` to replace one task, `filter` to remove tasks, and spread syntax to create new objects and arrays. It never changes the existing task array with `push`, `splice`, or direct property assignment.

Each reducer case returns a complete next state. Returning only `{ tasks: ... }` would drop `nextId` and `notice`. The `...state` expression copies the other fields before the case replaces the ones that changed.

The default branch throws for an unknown action. This makes a misspelled action type visible during development instead of silently returning an incomplete or incorrect value.

---

## Calculate values from state

The open and completed counts are calculated from `state.tasks` during rendering:

```jsx
const completedCount = state.tasks.filter((task) => task.completed).length;
const openCount = state.tasks.length - completedCount;
```

These counts are derived from the task list, so they do not need separate state fields or reducer actions. Storing the same information twice can let values disagree. Keep the source data in state and calculate simple summaries from it.

---

## `useState` or `useReducer`?

Choose `useState` when a component has a few straightforward values or independent updates. Choose `useReducer` when several related actions update one state structure and the rules are easier to understand together.

`useReducer` does not make state updates automatically faster and is not required for every component. Forcing a simple boolean or input value into a reducer can add ceremony. Choose based on how clearly the update logic reads.

---

## Common mistakes

### Mutating the current state

Calling `state.tasks.push(newTask)` changes the existing array. React expects a new state value for a meaningful update. Return a new array with spread syntax, `map`, or `filter`, as the example does.

### Forgetting to return the next state

Every handled action must return the complete next state. If a reducer falls through without a return, the next state becomes `undefined` and the component may fail when it reads state fields.

### Leaving out part of an object state

Returning `{ tasks: updatedTasks }` drops the other fields. Spread the previous state first, then replace the fields that changed: `{ ...state, tasks: updatedTasks }`.

### Dispatching while rendering

Call `dispatch` in response to an event or other intended update. Do not call it directly in the component body, or each render can request another render.

### Expecting the state variable to change immediately

`dispatch` requests the next state for a future render. The `state` variable in the current event handler remains the snapshot from the current render. If you need to show a result, return that result from the reducer and let React render it.

### Putting side effects in the reducer

Reducers must calculate state, not perform outside work. Keep a reducer deterministic and move a request, timer, or DOM operation into an event handler or an Effect.

---

## Practice

1. Add a `taskRenamed` action that receives an `id` and new `text`. Use `map` to return a new task object for the matching ID.
2. Add a button that dispatches an action to reopen every completed task. Return new task objects and leave already-open tasks unchanged.
3. Add a filter for all, open, and completed tasks. Keep the selected filter in `useState`, and derive the visible list from the reducer's task array.

Check each change in the browser. Rename one task, reopen completed tasks, and switch filters. The displayed counts should continue to be calculated from the full task collection, not just the filtered list.

---

## Quick questions

**What should an action contain?**

Usually a `type` that says what happened and only the extra data needed to handle that event, such as a task ID or text.

**Does the reducer change the old state?**

No. It returns the next state. For objects and arrays, create the changed parts immutably and preserve the fields that did not change.

**Can I keep one input in `useState` and the list in `useReducer`?**

Yes. Use the simplest state tool that fits each value. The example keeps the temporary form draft in `useState` and related task updates in `useReducer`.

**Can I read the new state immediately after `dispatch`?**

No. The current render still has its current state snapshot. React uses the reducer result for a later render.

---

## Summary

- `useReducer` returns the current state and a `dispatch` function.
- Dispatch actions that describe what happened; let the reducer decide the next state.
- Keep the reducer pure and return complete state values without mutating the previous state.
- Use `useReducer` when several related updates belong together. Keep simple independent values in `useState`.
- Derive simple counts from the current state instead of storing duplicate values.

<hr>

<a href="047-react-use-ref.md"><img align="left" src="nav/previous-react-use-reducer.svg" alt="&#8592; Previous: Store DOM references and values with useRef"></a>
<a href="049-react-use-callback.md"><img align="right" src="nav/next-react-use-callback.svg" alt="Next: Keep callback props stable with useCallback &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
