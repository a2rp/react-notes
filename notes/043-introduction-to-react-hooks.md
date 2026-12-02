# 043 - Introducing React Hooks

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, JSX, and event handlers. See [React components](020-react-components.md), [JavaScript expressions in JSX](017-javascript-expressions-in-jsx.md), and [Handling events in React](025-handling-events-in-react.md).<br>
**Core idea:** Hooks are React functions that let function components use features such as state, context, refs, and effects. Call ordinary Hooks at the top level of a function component or custom Hook so React sees them in a consistent order on every render.

<hr>

<a href="042-react-sass-styling.md"><img align="left" src="nav/previous-react-hooks.svg" alt="&#8592; Previous: Style React components with Sass"></a>
<a href="044-react-use-state.md"><img align="right" src="nav/next-react-use-state.svg" alt="Next: Manage component state with useState &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A function component runs again when React needs to render an updated screen. A normal local variable is not a good place to keep information that must survive between those renders. Hooks connect a function component to React features such as state. This chapter introduces the Hook rules and builds a small practice tracker with `useState`.

---

## What you will learn

- Explain what a Hook gives a function component.
- Use `useState` to keep a value between renders and update the screen after an interaction.
- Use a state setter with the previous value when the next value depends on it.
- Follow the Rules of Hooks and recognize common invalid calls.
- Identify what the common built-in Hooks and custom Hooks are for.
- Decide when an Effect is useful and when a value can be calculated during rendering instead.

---

## Why a component needs Hooks

A component can calculate values and return JSX, but changing a local variable does not tell React to render the component again. This counter will not update its visible number when the button is clicked:

```jsx
function BrokenCounter() {
  let count = 0;

  return (
    <button type="button" onClick={() => (count += 1)}>
      Reviewed: {count}
    </button>
  );
}
```

The click changes a variable in that particular function call, but it does not schedule a React render. If React renders the component again for another reason, the function runs from the beginning and `count` is set to `0` again.

React state solves both problems. React keeps a state value for the component between renders, and a state setter tells React to render with the new value. A **Hook** is a React function that lets a function component or another Hook connect to that kind of React feature.

---

## Build a small stateful component

This example tracks short study sessions. A completed session changes the count and the status message shown on screen.

**`src/App.jsx`**

```jsx
import { useState } from "react";

const sessionGoal = 5;

export default function PracticeTracker() {
  const [completedSessions, setCompletedSessions] = useState(0);
  const sessionsRemaining = Math.max(sessionGoal - completedSessions, 0);

  function markSessionComplete() {
    setCompletedSessions((currentCount) => currentCount + 1);
  }

  function undoSession() {
    setCompletedSessions((currentCount) => Math.max(currentCount - 1, 0));
  }

  function resetTracker() {
    setCompletedSessions(0);
  }

  return (
    <main>
      <h1>Daily practice tracker</h1>

      <p aria-live="polite">
        Completed sessions: <strong>{completedSessions}</strong>
      </p>

      {sessionsRemaining === 0 ? (
        <p>Today's goal is complete.</p>
      ) : (
        <p>{sessionsRemaining} more to reach today's goal.</p>
      )}

      <button type="button" onClick={markSessionComplete}>
        Mark one session complete
      </button>
      <button
        type="button"
        onClick={undoSession}
        disabled={completedSessions === 0}
      >
        Undo last session
      </button>
      <button
        type="button"
        onClick={resetTracker}
        disabled={completedSessions === 0}
      >
        Reset tracker
      </button>
    </main>
  );
}
```

`useState(0)` asks React to keep this component's `completedSessions` value, starting at zero. It returns a pair: the current value and a setter function. Array destructuring gives those two returned values the names `completedSessions` and `setCompletedSessions`.

Clicking a button calls a setter. React then renders `PracticeTracker` again with the updated state, so the count and goal message change. The new render gets a new snapshot of the state value. Calling the setter does not change the `completedSessions` variable in the event handler that is already running.

The goal and remaining count are calculated directly from state during rendering. They do not need their own state because they can be derived from `completedSessions` and `sessionGoal`.

---

## Use the previous state when updating a value

The count changes based on its previous value, so the example passes an updater function to the setter:

```jsx
setCompletedSessions((currentCount) => currentCount + 1);
```

React gives the updater the pending state and uses the returned value as the next state. `currentCount` is just a parameter name; names such as `previousCount` are also clear. Keep updater functions free of side effects. They should calculate and return the next value.

Passing a direct value is also useful when the next value is already known, such as resetting to zero:

```jsx
setCompletedSessions(0);
```

Use an updater when the next value depends on the previous value. This pattern also works when multiple updates are queued before React renders again. Never change a state variable directly, such as `completedSessions += 1`; that does not tell React to update the screen.

---

## Follow the Rules of Hooks

For ordinary Hooks such as `useState`, `useEffect`, and `useContext`, follow two rules:

1. Call a Hook only while React is rendering a function component or a custom Hook. Do not call it from a regular utility function, a class component, or an event handler.
2. Call Hooks at the top level, in the same order on every render. Do not put a Hook inside a condition, loop, nested function, or after an early return.

React relies on a consistent Hook call order to match each Hook with its stored data. If a component skips a Hook on one render, later Hook calls could no longer line up with the values React kept for that component.

This is incorrect because `useState` runs only when `showTracker` is true:

```jsx
import { useState } from "react";

function TrackerPanel({ showTracker }) {
  if (showTracker) {
    const [count, setCount] = useState(0);
    return <button onClick={() => setCount(count + 1)}>{count}</button>;
  }

  return <p>Tracker hidden</p>;
}
```

Move the Hook before the conditional and make the rendering decision afterward:

```jsx
import { useState } from "react";

function TrackerPanel({ showTracker }) {
  const [count, setCount] = useState(0);

  if (!showTracker) {
    return <p>Tracker hidden</p>;
  }

  return (
    <button type="button" onClick={() => setCount((currentCount) => currentCount + 1)}>
      Completed: {count}
    </button>
  );
}
```

The Hook now runs for every render of `TrackerPanel`, even when its return value displays the hidden message. Event handlers can call state setters, as the example shows, but they must not call Hooks themselves. If a conditional section needs its own Hook, move that section into a separate function component and put the Hook at the top level of that component.

---

## Recognize common Hooks

You will learn specific Hooks in separate lessons. For now, know the problem each one is designed to address:

- `useState` stores a component value that affects the UI.
- `useReducer` organizes state updates around actions when the state transitions become more involved.
- `useContext` reads a value provided by a parent context, such as a theme or signed-in user.
- `useRef` keeps a mutable value or DOM reference that does not itself cause a render when it changes.
- `useEffect` synchronizes a component with something outside React, such as a browser API, a subscription, or a third-party widget. It is not a general place for every calculation or click response.
- `useMemo` and `useCallback` can cache a calculation or function when there is a concrete performance reason. They are not required for every value or function.

A **custom Hook** is your own function that uses Hooks to package reusable stateful logic. Its name begins with `use`, such as `useOnlineStatus` or `usePracticeProgress`. Call it at the top level of a component or another custom Hook. Calling the same custom Hook in two components shares the logic, but each component still has its own state unless the Hook explicitly connects to shared state.

`useEffect` is often misunderstood as a place to run code after every render. A better starting question is: "What external system must this component stay synchronized with?" If you only need to calculate a value from props or state, calculate it during rendering. If work should happen because a user clicked a button, put it in that event handler. Learn the Effect setup and cleanup details when studying that Hook directly.

---

## Check the example

Run the Vite app and try the tracker:

1. The first screen shows zero completed sessions and five sessions remaining.
2. Click **Mark one session complete**. The count becomes one and the remaining goal becomes four.
3. Click **Undo last session** until the count returns to zero. The undo and reset buttons become disabled at zero.
4. Complete five sessions. The page displays the goal-complete message.
5. Click **Reset tracker** to return to zero.

If the displayed count never changes, check that `useState` is imported from `react`, that the component calls its setter, and that you did not replace state with a normal local variable.

---

## Practice

1. Change `sessionGoal` to three. Confirm that the message changes at the new target without creating another state variable.
2. Add a button that records two sessions at once. Use an updater that returns `currentCount + 2`.
3. Add a **Clear progress** button that sets the count to zero, then disable it when the count is already zero.

The changes are complete when the count remains visible after each render, the goal message uses the right derived value, and undo cannot make the count negative.

---

## Quick questions

**Does calling a state setter immediately change the variable in the current handler?**

No. The handler keeps the state snapshot from its render. The setter asks React to render again with the next state.

**Can a Hook run inside a click handler?**

No. Call Hooks at the top level of a component or custom Hook. A click handler may call a setter returned by a Hook.

**Does a custom Hook make two components share one state value?**

Not by itself. Each component calling a custom Hook gets its own Hook state. The custom Hook shares the logic, not automatically the state between components.

**Should every calculation use `useMemo`?**

No. Calculate ordinary values during rendering. Consider memoization only when there is work worth caching or a measured rendering concern.

---

## Summary

- Hooks connect function components to React features such as state, context, refs, and effects.
- `useState` returns the current value and a setter. Calling the setter schedules a render with the next state.
- Use an updater function when a new value depends on the previous value, and do not mutate state directly.
- Call ordinary Hooks at the top level of function components or custom Hooks in the same order on every render.
- Custom Hooks share reusable logic. They do not automatically make separate components share state.
- Use Effects to synchronize with external systems, not as a default place for calculations or event responses.

<hr>

<a href="042-react-sass-styling.md"><img align="left" src="nav/previous-react-hooks.svg" alt="&#8592; Previous: Style React components with Sass"></a>
<a href="044-react-use-state.md"><img align="right" src="nav/next-react-use-state.svg" alt="Next: Manage component state with useState &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
