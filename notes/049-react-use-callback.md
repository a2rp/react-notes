# 049 - Keep Callback Props Stable with useCallback

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, props, state, and rendering lists. See [React components](020-react-components.md), [Manage component state with useState](044-react-use-state.md), and [Manage related state with useReducer](048-react-use-reducer.md).<br>
**Core idea:** `useCallback` lets React reuse a function reference while its dependencies stay the same. It is useful when a stable callback prop helps a memoized child avoid work during an unrelated parent render.

<hr>

<a href="048-react-use-reducer.md"><img align="left" src="nav/previous-react-use-callback.svg" alt="&#8592; Previous: Manage related state with useReducer"></a>
<a href="050-react-use-memo.md"><img align="right" src="nav/next-react-use-memo.svg" alt="Next: Cache calculated values with useMemo &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

When a parent renders again, it creates new function values as it runs. If it passes one of those functions to a memoized child, the child sees a changed prop and may render again even when the rest of its data is unchanged. In this chapter, you will build a small task board and use `useCallback` to keep one event handler stable across unrelated parent updates.

---

## What you will learn

- Explain the difference between a function's behavior and its reference.
- Use `useCallback` with a correct dependency list.
- Combine a stable callback with `memo` for a practical child component.
- Use a state updater function when a callback needs the latest state.
- Recognize when memoizing a callback adds complexity without helping.

---

## What `useCallback` keeps stable

Every time a function component runs, JavaScript evaluates its function expressions again. A new function can do the same job as the previous one, but it is still a different value by reference.

```jsx
function WorkshopPage() {
  function handleSave() {
    console.log("Saved");
  }

  return <SaveButton onSave={handleSave} />;
}
```

If `WorkshopPage` renders again, it creates another `handleSave` function. A child that receives it gets a different `onSave` prop.

`useCallback` asks React to return the same function reference again when the listed dependencies have not changed:

```jsx
const handleSave = useCallback(() => {
  console.log("Saved");
}, []);
```

The first argument is a function definition. The second argument is a dependency list. React compares each dependency with its previous value. If none changed, React returns the cached function. `useCallback` does not run the function for you. You still decide when to call it, such as in a click or change handler.

The dependency list must include every changing prop, state value, or component-local variable that the callback reads. If a dependency changes, React returns the callback created during that render so it uses the current value.

---

## Why a stable function can help a child

`memo` can let a component skip a render when its props have not changed. By default, React compares each prop with its previous value. A newly created callback is a changed prop, even if its code looks identical.

This means `useCallback` is most useful when all of these are true:

1. A child component is memoized with `memo`.
2. The parent passes a callback to that child.
3. The child could skip work when the callback and its other props stay the same.

`useCallback` alone does not stop a child from rendering. It stabilizes one value. `memo` is the part that can skip rendering when the child's props remain unchanged. The child can still render when its own state or the context it reads changes.

---

## Build a workshop task board

Replace `src/App.jsx` in your React practice app with this example. It has a memoized task row and a separate help panel. Opening the help panel rerenders the parent, but it does not change the task rows' props.

**`src/App.jsx`**

```jsx
import { memo, useCallback, useState } from "react";
import "./App.css";

const startingTasks = [
  { id: 1, title: "Check the projector", completed: false },
  { id: 2, title: "Arrange the workshop tables", completed: true },
  { id: 3, title: "Print the activity sheets", completed: false },
];

const TaskRow = memo(function TaskRow({ task, onToggle }) {
  return (
    <li className={task.completed ? "task task--completed" : "task"}>
      <label>
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span>{task.title}</span>
      </label>
      <span className="task__status">
        {task.completed ? "Complete" : "Open"}
      </span>
    </li>
  );
});

export default function App() {
  const [tasks, setTasks] = useState(startingTasks);
  const [showTip, setShowTip] = useState(false);

  const handleToggle = useCallback((taskId) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }, []);

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <main className="task-board">
      <header className="task-board__header">
        <div>
          <p className="task-board__eyebrow">OpenBench workshop</p>
          <h1>Preparation tasks</h1>
          <p>
            {completedCount} of {tasks.length} tasks complete
          </p>
        </div>

        <button
          type="button"
          aria-expanded={showTip}
          aria-controls="task-tip"
          onClick={() => setShowTip((visible) => !visible)}
        >
          {showTip ? "Hide tip" : "Show tip"}
        </button>
      </header>

      <p id="task-tip" className="task-board__tip" hidden={!showTip}>
        Check each task after you finish it. The progress count updates from the
        task list.
      </p>

      <ul className="task-list" aria-label="Workshop preparation tasks">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} onToggle={handleToggle} />
        ))}
      </ul>
    </main>
  );
}
```

**`src/App.css`**

```css
:root {
  font-family: Arial, sans-serif;
  color: #182230;
  background: #f3f6fa;
}

body {
  margin: 0;
  padding: 2rem 1rem;
}

button,
input {
  font: inherit;
}

button {
  padding: 0.65rem 0.9rem;
  border: 1px solid #8da0b5;
  border-radius: 0.5rem;
  color: #182230;
  background: white;
  cursor: pointer;
}

button:focus-visible,
input:focus-visible {
  outline: 3px solid #1672ce;
  outline-offset: 2px;
}

.task-board {
  max-width: 42rem;
  margin: 0 auto;
  padding: 1.5rem;
  border: 1px solid #d5deea;
  border-radius: 1rem;
  background: white;
}

.task-board__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.task-board__header h1 {
  margin: 0.25rem 0;
}

.task-board__eyebrow,
.task-board__header p:last-child {
  color: #516174;
}

.task-board__eyebrow {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.task-board__tip {
  padding: 0.8rem;
  border-radius: 0.5rem;
  background: #edf5ff;
}

.task-list {
  display: grid;
  gap: 0.65rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}

.task {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem;
  border: 1px solid #d5deea;
  border-radius: 0.6rem;
}

.task label {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  cursor: pointer;
}

.task--completed label span {
  color: #516174;
  text-decoration: line-through;
}

.task__status {
  color: #516174;
  font-size: 0.85rem;
}

@media (max-width: 28rem) {
  .task-board__header {
    align-items: flex-start;
    flex-direction: column;
  }
}
```

The `handleToggle` callback receives a task ID and uses the functional form of `setTasks`. That updater receives the latest task array, so the callback does not need to close over `tasks`. Its dependency list can stay empty. The setter returned by `useState` has a stable identity.

When one task changes, `map` creates a new object for that task and preserves the existing objects for the others. The memoized rows for unchanged tasks receive the same `task` object and the same `handleToggle` function. They can skip rendering. The row whose task changed receives a new object and updates.

The help button uses a normal inline callback. It is not passed to a memoized child, so stabilizing it would not help this example. The parent still renders when the help panel opens. `useCallback` does not prevent that parent render.

Run the app and check a task, then open and close the tip. The count and task status should stay in sync. To observe rendering during development, use React DevTools Profiler. Development tools may render components extra times, so do not rely on an exact console count as application behavior.

---

## Keep dependencies accurate

If a callback reads a value from props, state, or the component body, include that value in its dependency list:

```jsx
const handleAdd = useCallback(() => {
  setTasks([...tasks, { id: nextId, title: draft, completed: false }]);
}, [draft, nextId, tasks]);
```

If any listed value changes, React returns a function from the current render. That function sees the latest values. Leaving out a dependency can make the callback use an older value captured by an earlier render. The Hooks lint rule can help find missing dependencies.

When the next state depends on the previous state, prefer a state updater:

```jsx
const handleAdd = useCallback((newTask) => {
  setTasks((currentTasks) => [...currentTasks, newTask]);
}, []);
```

This callback does not read `tasks`, so `tasks` is not a dependency. Use this pattern only when the update can be expressed from the updater's current value. Do not remove a dependency just to keep the list empty.

---

## When to use it

Consider `useCallback` when a measured or understandable need exists, such as passing a callback to a memoized child that would otherwise render because the function prop changes. It can also help when a callback itself is a dependency of another Hook, but first check whether the logic can be structured without an Effect or without depending on a function.

You usually do not need it for every event handler. For an ordinary child that is not memoized, or a small component where rendering is inexpensive, a new function is generally fine. Adding memoization everywhere makes code harder to read and maintain without guaranteeing a visible improvement.

React Compiler can automatically memoize many values and functions in projects that enable it. Follow the project's setup and measure before adding manual optimization. The component should behave correctly whether or not a cached function is reused.

---

## Common mistakes

### Expecting `useCallback` to stop rendering by itself

It returns a stable function when dependencies have not changed. It does not stop the parent from rendering, and it does not make a child skip rendering unless the child's other conditions allow it, commonly through `memo`.

### Leaving a dependency out

An empty dependency list does not mean "always use the newest values." It means the callback can be reused while that list stays unchanged. Include values the callback reads, or use a functional state updater when that is the correct way to calculate the next state.

### Calling the callback while creating it

Pass a function definition to `useCallback`:

```jsx
const handleClick = useCallback(() => {
  console.log("Draft saved");
}, []);
```

Do not call the function as the argument:

```jsx
const handleClick = useCallback(console.log("Draft saved"), []);
```

The second form logs during render and passes the return value of `console.log` instead of passing a callback.

### Calling the Hook conditionally

Call `useCallback` at the top level of a component or custom Hook, before conditional returns. Do not put it inside a loop or an `if` statement. Hooks must run in the same order on every render.

---

## Practice

1. Add a fourth workshop task and confirm it appears as an open task.
2. Add a memoized `TaskSummary` component that receives the completed count. Check that it updates when a checkbox changes.
3. Change `handleToggle` to read `tasks` directly instead of using the updater function. Add the required dependency and explain why its callback reference now changes when the task array changes.

Check your work by toggling multiple tasks, opening the tip, and confirming the progress count always matches the completed checkboxes. Then use React DevTools Profiler to compare before and after removing `useCallback` from `handleToggle`. Keep it only if the difference is useful for this feature.

---

## Quick questions

**Does `useCallback` call the function?**

No. It returns a function for the component to call later, usually in response to an event.

**Does the same function always come back?**

Only while its dependencies compare equal to the previous render. If one changes, React returns the function created during the current render.

**Why does the example use `memo` as well?**

`memo` lets a task row skip a parent-triggered render when its props stay the same. `useCallback` keeps the callback prop from changing by reference and defeating that check.

**Should every handler use `useCallback`?**

No. Use it when stable identity helps a memoized child or another Hook, and when that benefit is worth the added dependency logic.

---

## Summary

- `useCallback` reuses a function reference while its dependencies stay unchanged. It does not call the function.
- Include every changing value the callback reads. Use a functional state updater when the next value can be calculated from the latest state.
- A stable callback can help a memoized child skip work when its other props also stay the same.
- `useCallback` does not stop its parent from rendering and is not needed for every handler.
- Measure performance and follow the project's React Compiler setup before adding manual memoization broadly.

<hr>

<a href="048-react-use-reducer.md"><img align="left" src="nav/previous-react-use-callback.svg" alt="&#8592; Previous: Manage related state with useReducer"></a>
<a href="050-react-use-memo.md"><img align="right" src="nav/next-react-use-memo.svg" alt="Next: Cache calculated values with useMemo &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
