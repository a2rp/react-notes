# 006 - Model and Update UI State

**Level:** Beginner<br>
**Course section:** Core foundations<br>
**Prerequisites:** Basic JavaScript functions, objects, arrays, JSX, and HTML<br>
**Core idea:** State is the smallest changing information React needs to describe the current screen. Model that information clearly, replace it through a state setter, and derive everything else from it.

This chapter is self-contained. It introduces state from the beginning and builds a small workshop task board. You will learn how a state update creates a new render, why a handler still sees its render's old values, how to update objects and arrays without mutation, how to avoid storing values you can calculate, and when React preserves or resets state.

The examples use JavaScript and function components. They do not use TypeScript or a state management library.

---

## What you will learn

By the end of this chapter, you should be able to:

- Explain what `useState` remembers and what its setter does.
- Read a state value as a snapshot for one render.
- Choose between passing a value and passing an updater function.
- Model related state without duplicate or contradictory values.
- Update objects and arrays immutably.
- Calculate visible rows and counts from the source state.
- Understand why component position and `key` affect state preservation.
- Reset a component's state intentionally.

---

## Start a standalone practice app

If you already have a React app, use it. Otherwise, create one with Vite:

```bash
npm create vite@latest openbench-task-board -- --template react
cd openbench-task-board
npm install
npm run dev
```

Open the local address printed by Vite. Replace `src/App.jsx` and `src/index.css` with the examples later in this chapter. The Vite template already provides `src/main.jsx`, which mounts the app.

This app uses a text field and form because adding a task is a practical interaction. If forms are new to you, the short explanation in this chapter is enough to follow the example.

---

## State is React's memory for a component

A normal local variable is created again each time a component function runs:

```jsx
function Counter() {
  let count = 0;

  function handleClick() {
    count += 1;
    console.log(count);
  }

  return <button onClick={handleClick}>Count: {count}</button>;
}
```

The click changes the local variable, but it does not ask React to render again. When React does render the component later, `count` starts at `0` again. A normal variable is not a place to store information that should survive between renders.

`useState` gives a component a value that React remembers:

```jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

`useState(0)` returns two things:

1. `count`, the state value for this render.
2. `setCount`, a function that asks React to use a new state value and render again.

The first value, `0` here, is the initial state. React uses it when this component instance is first created. On later renders, React gives the component its latest stored value.

State belongs to a component instance in the rendered UI tree. It is not a global variable, and two instances of the same component have independent state.

Call Hooks such as `useState` at the top level of a component. Do not put them inside conditions, loops, or event handlers:

```jsx
// Correct
function Panel() {
  const [isOpen, setIsOpen] = useState(false);
  // ...
}

// Incorrect: the number and order of Hooks could change
function Panel({ showDetails }) {
  if (showDetails) {
    const [isOpen, setIsOpen] = useState(false);
  }
  // ...
}
```

---

## A state update requests a new render

Calling a setter does not edit the value already used by the current render. It asks React to render again with a new value:

```jsx
function handleClick() {
  setCount(count + 1);
}
```

The usual sequence is:

1. React calls the component and gives it the current state.
2. The component returns JSX and event handlers that use that state.
3. A person triggers one of those handlers.
4. The handler calls a state setter.
5. React renders the component again using the next state.
6. React updates the screen to match the new JSX.

You describe what the screen should look like for a given state. React handles updating the DOM when the state changes.

This is why changing a local variable or editing a state object directly is not the same as updating React state. React needs a setter call with the next value.

---

## State is a snapshot for each render

Imagine each render hands your component a snapshot of its state. The component's variables and event handlers use that snapshot. Calling a setter requests another snapshot, but does not rewrite the one the current handler already has.

```jsx
function handleClick() {
  console.log(count); // For example, 0
  setCount(count + 1);
  console.log(count); // Still 0 in this handler
}
```

The next render will receive `count` as `1`. The two reads inside the existing handler still use `0`.

If you need to use the next value in the current handler, calculate it yourself:

```jsx
function handleClick() {
  const nextCount = count + 1;
  setCount(nextCount);
  console.log(nextCount);
}
```

Do not expect a setter to behave like synchronous assignment:

```jsx
// This does not make the second line log the new count.
setCount(count + 1);
console.log(count);
```

This snapshot model also explains why an asynchronous callback can still see the values from the render that created it. If a callback needs the latest pending value of the same state, use an updater function when calling the setter.

---

## Choose the right state update form

There are two common forms of a state setter.

### Pass the next value when you already know it

When the next value does not depend on the previous value, pass it directly:

```jsx
setFilter('completed');
setName('Asha');
setIsOpen(false);
```

This means: replace the state with the value you passed.

### Pass an updater when the next value depends on the previous one

When you calculate the next value from the previous state, pass a function:

```jsx
setCount((currentCount) => currentCount + 1);
```

React gives the updater the latest pending state and uses the value it returns. This is especially useful when more than one update to the same state is requested before the next render:

```jsx
function addThree() {
  setCount((current) => current + 1);
  setCount((current) => current + 1);
  setCount((current) => current + 1);
}
```

If `count` was `0`, the three updater functions are applied in order and the next value is `3`.

Compare that with:

```jsx
function addThree() {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1);
}
```

All three expressions read the same `count` snapshot. If it was `0`, each passes `1`, so the final value is `1`, not `3`.

React batches state updates from an event so it can render after the handler finishes instead of updating the screen after every setter call. Batching does not change the snapshot used by that handler.

Updater functions must be pure: for the same input, return the same result without changing existing data or performing side effects. Do not make a network request, generate a random ID, or call another state setter inside an updater.

```jsx
// Prepare values and perform side effects in the event handler.
const newTask = {
  id: crypto.randomUUID(),
  title: draft.trim(),
  done: false,
};

// Keep the updater itself a simple state calculation.
setTasks((currentTasks) => [newTask, ...currentTasks]);
```

In development Strict Mode, React may call an initializer or updater more than once to expose code that is not pure. A pure updater remains safe because the extra calculation does not change external data.

---

## Design state around the information that changes

Before adding a state variable, ask:

1. Can this value change while the component is on screen?
2. Does the component need to remember it between renders?
3. Can it be calculated from props or other state instead?

If a value is fixed, keep it as a regular constant or data file. If a value can be calculated from existing state during rendering, calculate it instead of storing a second copy.

### Group values that belong together

If several values always change together and describe one thing, it can be clearer to store them together:

```jsx
const [position, setPosition] = useState({ x: 0, y: 0 });

function movePointer(event) {
  setPosition({
    x: event.clientX,
    y: event.clientY,
  });
}
```

If unrelated values change independently, separate state variables are often easier to understand:

```jsx
const [searchText, setSearchText] = useState('');
const [isHelpOpen, setIsHelpOpen] = useState(false);
```

There is no rule that an entire component must have only one state variable or one object. Choose the shape that makes each update easy to understand.

### Avoid contradictory state

Two booleans can accidentally describe an impossible situation:

```jsx
const [isLoading, setIsLoading] = useState(false);
const [hasLoaded, setHasLoaded] = useState(false);
```

If both can become `true`, what does the screen mean? If the UI has exclusive phases, a single status value can be clearer:

```jsx
const [status, setStatus] = useState('idle');
// Possible values: 'idle', 'loading', 'success', 'error'
```

Keep this as a plain string for a small example. In a larger app, you can centralize allowed transitions with a reducer, which the next chapter explores.

### Avoid duplicate state

Do not store the same information in more than one place if you can derive it:

```jsx
// Avoid storing all three values.
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');
const [fullName, setFullName] = useState('');
```

Every change would need to update `fullName` correctly. Instead, calculate it from the source values:

```jsx
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');

const fullName = `${firstName} ${lastName}`.trim();
```

The same principle applies to filtered lists, totals, and completion counts. Keep the original data as state and calculate the current view from it.

### Store an identity when an item is selected

If a list already contains the selected object, storing a second object copy can leave two versions out of sync. Store its ID and look up the object:

```jsx
const [selectedTaskId, setSelectedTaskId] = useState(null);

const selectedTask =
  tasks.find((task) => task.id === selectedTaskId) ?? null;
```

If the selected task is removed, the lookup returns `null`. Clear `selectedTaskId` when that behavior makes sense for the interface.

### Keep state reasonably flat

Deep nesting makes it harder to update only the intended part. Prefer a simple shape such as a list of records:

```jsx
const tasks = [
  { id: 'welcome', title: 'Prepare welcome slides', done: false },
  { id: 'room', title: 'Check the room', done: true },
];
```

Nested objects are fine when they match the data, but every object along the path to an updated field must be copied. See the object examples below.

---

## Build a workshop task board

The board will let a person:

- Add a task.
- Mark a task complete or open.
- Filter the list.
- Remove a task or clear completed tasks.
- See a count calculated from the task list.

The stored state is only the task list, the draft text, and the active filter. The visible tasks and counts are derived during rendering.

### Complete `src/App.jsx`

```jsx
import { useState } from 'react';

const sampleTasks = [
  { id: 'welcome', title: 'Prepare welcome slides', done: false },
  { id: 'room', title: 'Check the projector and room', done: true },
  { id: 'attendees', title: 'Print the attendee list', done: false },
];

const filters = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'done', label: 'Completed' },
];

function createSampleTasks() {
  // Copy each object so the state starts with its own task records.
  return sampleTasks.map((task) => ({ ...task }));
}

export default function App() {
  const [tasks, setTasks] = useState(createSampleTasks);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState('all');

  const openCount = tasks.filter((task) => !task.done).length;
  const completedCount = tasks.length - openCount;

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'open') {
      return !task.done;
    }

    if (filter === 'done') {
      return task.done;
    }

    return true;
  });

  function handleAddTask(event) {
    event.preventDefault();

    const title = draft.trim();
    if (!title) {
      return;
    }

    const newTask = {
      id: crypto.randomUUID(),
      title,
      done: false,
    };

    setTasks((currentTasks) => [newTask, ...currentTasks]);
    setDraft('');
    setFilter('all');
  }

  function handleToggleTask(taskId) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? { ...task, done: !task.done }
          : task,
      ),
    );
  }

  function handleDeleteTask(taskId) {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId),
    );
  }

  function handleClearCompleted() {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => !task.done),
    );
  }

  function handleReset() {
    setTasks(createSampleTasks());
    setDraft('');
    setFilter('all');
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <p className="eyebrow">OpenBench / Workshop setup</p>
        <h1>Task board</h1>
        <p className="intro">
          Keep the small jobs visible so the workshop can run smoothly.
        </p>
      </header>

      <section className="board" aria-labelledby="board-title">
        <div className="board-heading">
          <div>
            <h2 id="board-title">Preparation tasks</h2>
            <p className="count" aria-live="polite">
              {openCount} open of {tasks.length} total
            </p>
          </div>
          <button className="quiet-button" type="button" onClick={handleReset}>
            Reset sample
          </button>
        </div>

        <form className="add-form" onSubmit={handleAddTask}>
          <label htmlFor="new-task">Add a task</label>
          <div className="add-row">
            <input
              id="new-task"
              name="title"
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="For example, test the microphone"
              maxLength={90}
              required
            />
            <button type="submit" disabled={!draft.trim()}>
              Add task
            </button>
          </div>
        </form>

        <div className="toolbar">
          <div className="filter-group" role="group" aria-label="Filter tasks">
            {filters.map((option) => (
              <button
                key={option.id}
                className={
                  filter === option.id
                    ? 'filter-button is-active'
                    : 'filter-button'
                }
                type="button"
                aria-pressed={filter === option.id}
                onClick={() => setFilter(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button
            className="quiet-button"
            type="button"
            onClick={handleClearCompleted}
            disabled={completedCount === 0}
          >
            Clear completed
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks yet</h3>
            <p>Add a task above or restore the sample tasks.</p>
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="empty-state">
            <h3>No {filter === 'open' ? 'open' : 'completed'} tasks</h3>
            <p>Choose another filter or change a task's status.</p>
          </div>
        ) : (
          <ul className="task-list">
            {visibleTasks.map((task) => (
              <li
                className={task.done ? 'task-row is-done' : 'task-row'}
                key={task.id}
              >
                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => handleToggleTask(task.id)}
                  />
                  <span>{task.title}</span>
                </label>

                <button
                  className="delete-button"
                  type="button"
                  aria-label={`Delete ${task.title}`}
                  onClick={() => handleDeleteTask(task.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}

        <p className="board-footer">
          {completedCount} completed
        </p>
      </section>
    </main>
  );
}
```

The `createSampleTasks` function is passed to `useState` without calling it. React calls it to create the initial state instead of rebuilding that initial list on every render. It is pure, so it only returns new data and does not change anything outside itself.

The `crypto.randomUUID()` call happens in the submit handler, before the state updater. Current browsers support it on secure pages, including `localhost`. This creates an ID once for the new task. The updater itself only combines the new task with the current list. For saved app data, a server or database should provide persistent IDs.

### Complete `src/index.css`

```css
:root {
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  color: #edf3ff;
  background: #09111f;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
  background:
    radial-gradient(ellipse at 12% 0%, #1b3154 0, transparent 42%),
    #09111f;
}

button,
input {
  font: inherit;
}

button {
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

button:focus-visible,
input:focus-visible {
  outline: 3px solid #8dbdff;
  outline-offset: 3px;
}

.app-shell {
  width: min(100% - 2rem, 48rem);
  margin-inline: auto;
  padding-block: clamp(3rem, 8vw, 6rem);
}

.page-header {
  margin-block-end: 2rem;
}

.eyebrow {
  margin: 0;
  color: #9bc4ff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0.8rem 0 0.75rem;
  font-size: clamp(2.5rem, 7vw, 4rem);
  line-height: 1;
  letter-spacing: -0.05em;
}

.intro {
  max-width: 54ch;
  margin: 0;
  color: #b8c8e3;
  line-height: 1.7;
}

.board {
  padding: clamp(1rem, 4vw, 2rem);
  border: 1px solid #293950;
  border-radius: 1.25rem;
  background: rgb(17 27 44 / 92%);
  box-shadow: 0 1.5rem 4rem rgb(0 0 0 / 22%);
}

.board-heading,
.toolbar,
.add-row,
.task-row,
.task-label {
  display: flex;
  align-items: center;
}

.board-heading,
.toolbar,
.task-row {
  justify-content: space-between;
  gap: 1rem;
}

.board-heading {
  margin-block-end: 1.5rem;
}

.board-heading h2 {
  margin: 0;
  font-size: 1.35rem;
}

.count,
.board-footer {
  margin: 0.4rem 0 0;
  color: #a8bad6;
  font-size: 0.9rem;
}

.add-form label {
  display: block;
  margin-block-end: 0.5rem;
  font-weight: 650;
}

.add-row {
  gap: 0.65rem;
}

.add-row input {
  min-width: 0;
  flex: 1;
  padding: 0.8rem 0.9rem;
  border: 1px solid #3a4b64;
  border-radius: 0.7rem;
  color: #edf3ff;
  background: #0b1423;
}

.add-row input::placeholder {
  color: #8192ad;
}

.add-row button,
.filter-button,
.quiet-button,
.delete-button {
  min-height: 2.6rem;
  border: 1px solid #3b4d67;
  border-radius: 0.7rem;
  color: #eaf2ff;
  background: #1b2a41;
}

.add-row button {
  padding-inline: 1rem;
  border-color: #5d9eea;
  color: #07111f;
  font-weight: 700;
  background: #8dbdff;
}

.toolbar {
  margin-block: 1.5rem 1rem;
}

.filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.filter-button,
.quiet-button,
.delete-button {
  padding-inline: 0.8rem;
  font-size: 0.88rem;
}

.filter-button.is-active {
  border-color: #8dbdff;
  color: #07111f;
  background: #8dbdff;
}

.quiet-button {
  flex: 0 0 auto;
}

.task-list {
  display: grid;
  gap: 0.65rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.task-row {
  min-height: 4rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid #2c3b52;
  border-radius: 0.8rem;
  background: #0d1727;
}

.task-label {
  min-width: 0;
  gap: 0.75rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.task-label input {
  width: 1.1rem;
  height: 1.1rem;
  flex: 0 0 auto;
  accent-color: #8dbdff;
}

.task-row.is-done .task-label span {
  color: #93a2b9;
  text-decoration: line-through;
}

.delete-button {
  flex: 0 0 auto;
  color: #ffc4c4;
  background: #311f2a;
}

.empty-state {
  padding: 2rem 1rem;
  border: 1px dashed #3a4b64;
  border-radius: 0.8rem;
  text-align: center;
}

.empty-state h3,
.empty-state p {
  margin: 0;
}

.empty-state p {
  margin-block-start: 0.45rem;
  color: #a8bad6;
  line-height: 1.6;
}

.board-footer {
  padding-block-start: 1rem;
  border-top: 1px solid #293950;
}

@media (max-width: 34rem) {
  .board-heading,
  .toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .add-row {
    align-items: stretch;
    flex-direction: column;
  }

  .add-row button {
    min-height: 2.9rem;
  }

  .task-row {
    align-items: flex-start;
  }
}
```

Try the board before continuing. Add a task, mark one complete, switch filters, delete a row, and clear completed tasks. Notice that each action updates `tasks` or `filter`, then React renders the list and counts from those values.

---

## Update objects without mutation

Objects in state should be treated as read-only. Do not change an existing object and pass the same object back:

```jsx
// Incorrect
profile.city = 'Bengaluru';
setProfile(profile);
```

This changes an object from an earlier render. It also passes React the same object identity, so React may treat the next value as unchanged. Other code holding the old object can unexpectedly see the changed data too.

Create a new object with the updated field:

```jsx
setProfile((currentProfile) => ({
  ...currentProfile,
  city: 'Bengaluru',
}));
```

The spread copies the existing top-level fields. The later `city` property replaces that field in the new object.

### Spread only copies one level

Suppose the state looks like this:

```jsx
const [profile, setProfile] = useState({
  name: 'Asha',
  contact: {
    email: 'asha@example.com',
    city: 'Pune',
  },
});
```

To change `contact.city`, create a new `contact` object and a new top-level object:

```jsx
setProfile((currentProfile) => ({
  ...currentProfile,
  contact: {
    ...currentProfile.contact,
    city: 'Bengaluru',
  },
}));
```

The outer spread alone would not copy the nested `contact` object. Spread syntax is shallow, so copy every level along the path you change.

When an object has many nested levels, repeated copies become difficult to read. Consider whether the state can be modeled more simply or stored in a flatter structure. A library such as Immer can reduce the copy syntax in a larger app, but direct immutable updates are a useful default to understand first.

---

## Update arrays with new arrays

Treat arrays in state as read-only too. Use methods that return a new array:

| Goal | Common approach |
| --- | --- |
| Add an item | `[...currentItems, newItem]` |
| Add at the beginning | `[newItem, ...currentItems]` |
| Remove matching items | `currentItems.filter(...)` |
| Update a matching item | `currentItems.map(...)` |
| Sort without changing state | `[...currentItems].sort(...)` |

For example, add a task without changing the existing array:

```jsx
setTasks((currentTasks) => [
  ...currentTasks,
  newTask,
]);
```

Remove one item by returning a filtered array:

```jsx
setTasks((currentTasks) =>
  currentTasks.filter((task) => task.id !== taskId),
);
```

Replace one item while preserving the rest:

```jsx
setTasks((currentTasks) =>
  currentTasks.map((task) =>
    task.id === taskId
      ? { ...task, done: !task.done }
      : task,
  ),
);
```

Do not use mutating array methods directly on state, such as `push`, `pop`, `splice`, `sort`, or `reverse`. If sorting, copy first:

```jsx
const sortedTasks = [...tasks].sort((first, second) =>
  first.title.localeCompare(second.title),
);
```

`map` and `filter` are useful because they return new arrays and do not alter the original array.

---

## Derive the screen from state

The task board stores the complete list and the selected filter. It calculates `openCount`, `completedCount`, and `visibleTasks` during rendering:

```jsx
const openCount = tasks.filter((task) => !task.done).length;
const completedCount = tasks.length - openCount;

const visibleTasks = tasks.filter((task) => {
  if (filter === 'open') return !task.done;
  if (filter === 'done') return task.done;
  return true;
});
```

These values do not need their own state. Storing them would mean updating them after every add, delete, toggle, clear, and reset. Missing one update could make the count disagree with the list.

A useful rule:

- **State** is information that changes and cannot be calculated from current props or other state.
- **Derived values** are calculations from current props and state. Compute them while rendering.
- **Constants** are fixed configuration or sample data. Keep them outside state.

Do not add `useMemo` just to calculate a short filter or count. First write the direct calculation. If profiling later shows that an expensive calculation is causing a real slowdown, performance tools and memoization are covered in a later chapter.

---

## Component identity preserves or resets state

React associates state with a component's type and position in the rendered tree. If the same component stays at the same position, React normally preserves its state. If the component is removed, React discards that state.

For example, changing the selected contact while rendering the same `Chat` component can preserve its draft. If each contact should have a separate draft field that resets when switching, give the component a key based on that contact:

```jsx
<Chat key={contact.id} contact={contact} />
```

When `contact.id` changes, React treats it as a different `Chat` instance and initializes its state again. A changed key resets state for that component and its children.

Use this deliberately. A key that changes on every render, such as `key={Math.random()}`, makes React throw away and recreate the subtree on every render. That can lose text, focus, and other UI state.

Stable keys on list items also help React match each item with the correct component when rows are added, removed, or reordered. Use the item's stable ID rather than its array index when the list can change. A list key identifies an item among its siblings; it is not passed to the component as a normal prop.

If a selected record changes but a form draft should remain, preserve the component and handle the draft explicitly. If the form should start fresh for a different record, a key based on the record ID is often simpler than manually resetting many fields.

---

## Initial state and resetting

The argument to `useState` is used only for the initial render of that component instance:

```jsx
const [tasks, setTasks] = useState(sampleTasks);
```

If you need to initialize from a calculation, pass an initializer function:

```jsx
function createTasks() {
  return [
    { id: 'room', title: 'Check the room', done: false },
    { id: 'slides', title: 'Prepare welcome slides', done: false },
  ];
}

const [tasks, setTasks] = useState(createTasks);
```

This form passes the function itself. React calls it during initialization. By contrast, `useState(createTasks())` calls `createTasks` on every render before `useState` ignores the later result.

Changing a prop passed to a component does not automatically replace its state. For example, `useState(initialName)` uses `initialName` only when that component instance is created. If the component must follow the latest prop, render the prop directly. If a changed identity should start a fresh component, use a key intentionally.

To reset a state variable from an event handler, call its setter with the desired initial value:

```jsx
function handleReset() {
  setTasks(createSampleTasks());
  setDraft('');
  setFilter('all');
}
```

For uncontrolled HTML form fields, resetting the DOM form is a separate operation. This board uses a controlled text field, so `setDraft('')` clears the input.

---

## Common state mistakes

### Mutating state and returning the same object or array

```jsx
// Wrong
tasks.push(newTask);
setTasks(tasks);
```

Create and pass a new array instead:

```jsx
setTasks((currentTasks) => [...currentTasks, newTask]);
```

### Expecting a setter to change the current variable

```jsx
setFilter('done');
console.log(filter); // The current handler still sees the old filter.
```

The next render receives `'done'`. Do not use the old variable as proof that the update failed.

### Using a stale value for repeated increments

```jsx
setCount(count + 1);
setCount(count + 1);
```

If both updates depend on the previous count, use updater functions:

```jsx
setCount((current) => current + 1);
setCount((current) => current + 1);
```

### Keeping a second copy of the same information

If `completedCount` is stored separately from `tasks`, every update path must keep them in sync. Calculate the count from `tasks` instead.

### Updating only part of an object and losing the rest

```jsx
// This replaces the object and drops every other property.
setProfile({ city: 'Bengaluru' });
```

Copy the existing properties when they should remain:

```jsx
setProfile((current) => ({
  ...current,
  city: 'Bengaluru',
}));
```

### Sorting an array that belongs to state

`tasks.sort(...)` changes the array in place. Copy it first:

```jsx
const sorted = [...tasks].sort(compareTasks);
```

### Using array positions as keys for a changing list

After a delete or reorder, an index may refer to a different task. Use a stable item ID as the key so React keeps each row's identity with the right task.

### Storing a prop in state without a reset plan

`useState(someProp)` reads the prop only for the initial state. Later prop changes do not replace that state. Decide whether the UI should always follow the prop, keep an editable draft, or reset when the item's identity changes.

---

## Practice

Make these changes to the task board:

1. Add a button that marks every task completed. Use one updater that maps over the current list.
2. Add a button that marks every task open.
3. Add a search field and derive the visible list from both the current status filter and the search text.
4. Show a message when the search has no matches, while keeping the task list intact.
5. Add a `priority` field to sample tasks and update that field immutably for one selected task.
6. Add an edit mode for one task. Keep the task list as the source of truth and avoid a second full copy of it.
7. Confirm that adding or removing a task changes the calculated counts without storing the counts in state.

Before adding each new state variable, write down what it represents and whether it can be calculated from the state already present.

---

## Quick questions

### Why did the screen not update after I changed an object?

You may have mutated an existing object and passed the same reference back to the setter. Create a new object and pass that new value to the setter.

### Does `setCount(count + 1)` update `count` immediately?

No. It requests a render with the next value. The current handler continues to read the snapshot it started with.

### When should I use an updater function?

Use one when the next value depends on the previous value, especially for multiple updates to that same state in one event. A direct value is fine when the next value is already known.

### Should every screen value be state?

No. Store only changing information the component needs to remember. Calculate totals, filtered items, labels, and other values from current props and state.

### Can I put an array or object in state?

Yes. Treat it as read-only. When it changes, create a new array or object and pass that new value to the setter.

### Why did an input clear when I switched records?

The component may have been removed, rendered as a different type, or given a different key. React then created a new component instance and initialized its state again.

---

## Summary

- `useState` stores a value between renders and its setter requests a render with a next value.
- Every render and its event handlers use a snapshot of state.
- Pass a direct value when it is already known; use an updater when the next value depends on the previous one.
- Keep updater functions pure and do not mutate existing state.
- Copy objects and arrays when changing them.
- Keep one source of truth and calculate filtered lists and counts during rendering.
- State is preserved according to component identity in the tree. Use stable keys and change a key only when a reset is intended.

When state transitions grow into many coordinated rules, a reducer can make them easier to organize. The next chapter covers choosing the right owner and sharing state without unnecessary complexity.

---

## Official references

- [State: A Component's Memory](https://react.dev/learn/state-a-components-memory)
- [State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [Updating Objects in State](https://react.dev/learn/updating-objects-in-state)
- [Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)
- [Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
- [`useState` reference](https://react.dev/reference/react/useState)
