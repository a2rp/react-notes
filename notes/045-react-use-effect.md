# 045 - Synchronize with External Systems using useEffect

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, state, and event handlers. See [Introducing React Hooks](043-introduction-to-react-hooks.md), [Manage component state with useState](044-react-use-state.md), and [Handling events in React](025-handling-events-in-react.md).<br>
**Core idea:** `useEffect` keeps a component synchronized with something outside React. React runs its setup after a commit, repeats it when its dependencies change, and runs cleanup before replacing or removing that setup.

<hr>

<a href="044-react-use-state.md"><img align="left" src="nav/previous-react-use-effect.svg" alt="&#8592; Previous: Manage component state with useState"></a>
<a href="046-react-use-context.md"><img align="right" src="nav/next-react-use-context.svg" alt="Next: Share values with Context using useContext &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

React can calculate the interface from state and props, but it does not control a browser timer, event listener, network connection, or third-party widget. An Effect is the place to synchronize with that outside system. In this chapter, you will build a focus timer that starts an interval when it is running and clears that interval when it pauses or leaves the page.

---

## What you will learn

- Explain what an Effect is for and when an event handler or render calculation is a better choice.
- Describe when an Effect setup and cleanup run.
- Choose the correct dependency list and keep it in sync with values used by the Effect.
- Start and stop an interval safely as state changes.
- Recognize why development Strict Mode may run an extra setup and cleanup cycle.
- Fix common Effect bugs such as missing dependencies, repeated timers, and update loops.

---

## What an Effect is for

An **Effect** is a piece of work that keeps a React component synchronized with an external system. Examples include:

- Starting or stopping a timer.
- Adding and removing a browser event listener.
- Connecting to or disconnecting from a service.
- Updating a third-party widget that React does not control.
- Requesting data when a key value changes, while handling loading, errors, and outdated responses.

Effects are caused by a committed render, not by one particular click. A **commit** is when React applies a render's changes to the page. A click handler is the better place for work that should happen only because someone clicked. A calculation based on current props or state belongs in the component body. Use an Effect when the component must keep something outside React in sync with its current state or props.

---

## How setup, dependencies, and cleanup work

Import `useEffect` from React and call it at the top level of a function component:

```jsx
useEffect(() => {
  // Synchronize with an external system.

  return () => {
    // Stop or undo that synchronization when needed.
  };
}, [someValue]);
```

The first argument is the **setup function**. It may return a **cleanup function**. The optional second argument is the dependency list.

React follows this sequence:

1. After the component's first commit, React runs the setup function.
2. After a later commit where a dependency changed, React runs the previous cleanup with the old values, then runs setup with the new values.
3. When the component is removed, React runs the last cleanup.

A **dependency** is a changing value that an Effect reads and that may require the external system to be synchronized again. The dependency list has a fixed number of entries and is written inline. React compares each value with its previous value. Include every prop, state value, and component-local variable or function that the setup or cleanup reads. A correctly configured React Hooks linter can help find missing dependencies. Do not remove a dependency just to delay an Effect. Change the code so it no longer needs that value, or include it.

The common dependency forms have different behavior:

| Dependency argument | When setup runs |
| --- | --- |
| Omitted | After every committed render. This is rarely what a timer or subscription needs. |
| `[]` | After the initial commit, with cleanup when the component is removed. Use it only when the Effect reads no changing component values. |
| `[isRunning]` | After the initial commit and after commits where `isRunning` changes. |

An empty list does not mean the setup can never run again. In development Strict Mode, React runs an extra setup and cleanup cycle to check that cleanup correctly reverses setup. A component can also be removed and mounted again.

---

## Build a focus timer

Replace the contents of `src/App.jsx` in your React practice app with this complete example:

**`src/App.jsx`**

```jsx
import { useEffect, useState } from "react";

export default function FocusTimer() {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const seconds = String(elapsedSeconds % 60).padStart(2, "0");

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((currentSeconds) => currentSeconds + 1);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning]);

  function toggleTimer() {
    setIsRunning((currentIsRunning) => !currentIsRunning);
  }

  function resetTimer() {
    setIsRunning(false);
    setElapsedSeconds(0);
  }

  return (
    <main>
      <h1>Focus timer</h1>
      <p>
        Elapsed time: <strong>{minutes}:{seconds}</strong>
      </p>
      <p role="status">Timer is {isRunning ? "running" : "paused"}.</p>
      <button type="button" onClick={toggleTimer}>
        {isRunning ? "Pause timer" : "Start timer"}
      </button>{" "}
      <button type="button" onClick={resetTimer}>
        Reset timer
      </button>
    </main>
  );
}
```

### Trace one start and pause cycle

1. On the first commit, `isRunning` is `false`. The Effect returns without starting a timer.
2. Click **Start timer**. The state changes to `true`, so React renders again. The Effect creates one interval.
3. Each interval tick uses the state updater to add one second. The display changes, but `isRunning` stays `true`, so the Effect does not restart the interval on every tick.
4. Click **Pause timer**. The state changes to `false`. React runs the interval's cleanup and then the setup sees `false` and starts nothing.
5. Click **Reset timer**. It pauses the timer and sets the elapsed time to zero. React batches these state updates and the running interval is cleaned up.

`[isRunning]` is necessary because the Effect reads `isRunning`. The setter `setElapsedSeconds` is stable, so it does not need to be listed as a dependency. The callback uses an updater function so it always increments the latest elapsed value instead of a value captured by an older render.

The interval is an external system. Starting it is setup; clearing its ID is cleanup. Without cleanup, a paused or removed timer could leave work running in the background. Browser intervals are approximate and can be delayed when a tab is inactive, so use a clock-based calculation for applications that need precise elapsed time.

### Run and check it

Start your React development server and open the local page. The timer should begin at `00:00` and show a paused status.

1. Click **Start timer** and wait. The seconds should increase once per interval.
2. Click **Pause timer**. The display should stop changing.
3. Start it again. It should continue from the paused value without speeding up.
4. Click **Reset timer**. The display should return to `00:00` and the status should say it is paused.

If the timer speeds up after resuming, check that the Effect returns `clearInterval` as cleanup. If it never starts, check the dependency list and confirm the button changes `isRunning`.

---

## Know when an Effect is unnecessary

Do not use an Effect just because a value changes. If the displayed value can be calculated from current state or props, calculate it during render:

```jsx
const fullName = `${firstName} ${lastName}`;
```

Do not copy `fullName` into state and then use an Effect to keep it updated. That adds another render and creates two values that can drift apart.

If work should happen after a specific user action, put it in that event handler. For example, submit a form from `handleSubmit`; do not set a `shouldSubmit` state flag and make an Effect notice it. Effects are appropriate when the external synchronization should follow the component's current state, such as keeping a connection open while a selected room is active.

Fetching data in an Effect is possible, but a real request also needs loading and error states and protection against an older response overwriting newer results. A framework or data-fetching library may handle caching and request coordination more completely. Learn the Effect lifecycle first, then choose the data approach that fits the app.

---

## Common mistakes

### Starting a timer after every render

An Effect with no dependency list runs after every committed render. If it creates a new interval each time and does not clear the old one, intervals pile up. If an Effect also updates state, that state update can trigger another render and repeat the setup. Use the dependency list that matches the synchronization, and return cleanup for resources that need to stop.

### Leaving out a value the Effect reads

If an Effect uses `isRunning` but has `[]`, it keeps the value from its first render. The timer may never respond to later changes. Include every changing value used by setup or cleanup. Do not silence the dependency linter to hide the mismatch.

### Making the Effect setup async

Do not make the Effect setup function `async`. An async function immediately returns a Promise, but React expects the setup function to return either nothing or a cleanup function. For a request, define and call an async function inside the setup. Handle its errors and make cleanup abort the request or ignore a response that is no longer current.

### Expecting an Effect to run exactly once in development

Strict Mode may run setup, cleanup, and setup again when checking an Effect. This is expected in development. A correct cleanup makes the extra cycle safe. Do not use a ref flag to prevent the second setup; fix setup and cleanup so they can repeat.

### Using an Effect for a calculation or click

Effects run after a commit and can create an unnecessary extra render. Calculate derived display values during rendering, and handle a direct user action in its event handler.

---

## Practice

1. Add a **Stop and reset** button that pauses the interval and resets elapsed time to zero. Confirm cleanup happens when the running state changes.
2. Add a **10-second goal reached** message. Derive whether it should appear from `elapsedSeconds` instead of storing a second completion flag.
3. Add a small `useEffect` that updates `document.title` with the current timer status. Include every changing value it reads, and restore a useful default title in cleanup.

Check each change by starting, pausing, resetting, and removing the timer from the page if you add a way to hide it. No interval should continue after the timer is paused or removed.

---

## Quick questions

**Does an Effect run during server rendering?**

No. Effects run in the browser after React commits the component.

**What does an empty dependency list mean?**

The Effect has no changing component values to track, so it runs after the initial commit and cleans up when the component is removed. Development Strict Mode can still test it with an extra setup and cleanup cycle.

**Should I include every value that appears inside the Effect?**

Include every reactive value from the component that the setup or cleanup reads. Values declared inside the Effect do not need to be dependencies. A Hooks linter helps identify the reactive dependencies.

**What belongs in cleanup?**

Stop or undo what setup started: clear a timer, remove a listener, unsubscribe, disconnect, or ignore an outdated request result.

---

## Summary

- Use `useEffect` to synchronize a component with an external system, not for ordinary calculations or direct event responses.
- React runs setup after a commit, cleans up before a changed Effect is set up again, and cleans up when the component is removed.
- The dependency list describes the reactive values the Effect reads. Keep it accurate and complete.
- Return cleanup for timers, listeners, subscriptions, and connections that must stop.
- Effects should be safe to set up, clean up, and set up again in development Strict Mode.

<hr>

<a href="044-react-use-state.md"><img align="left" src="nav/previous-react-use-effect.svg" alt="&#8592; Previous: Manage component state with useState"></a>
<a href="046-react-use-context.md"><img align="right" src="nav/next-react-use-context.svg" alt="Next: Share values with Context using useContext &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
