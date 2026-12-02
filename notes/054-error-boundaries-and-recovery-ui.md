# 054 - Error Boundaries and Recovery UI

**Course section:** Making interfaces dependable<br>
**Prerequisites:** React components, props, and state. See [React components](020-react-components.md), [Passing props to React components](022-passing-props-to-react-components.md), and [Manage component state with useState](044-react-use-state.md).<br>
**Core idea:** A render failure in one part of a React tree can replace that part with a useful fallback. An Error Boundary catches errors from descendant rendering and keeps the rest of the interface available.

<hr>

<p align="left"><a href="053-send-data-to-apis-in-react.md">Previous: Send data to APIs in React</a></p>
<p align="right"><a href="055-test-react-components-and-user-interactions.md">Next: Test React components and user interactions</a></p>

<hr clear="all">

A component can fail while React is rendering it. Perhaps a formatter receives an unexpected value, or a feature depends on data that is missing. Without a boundary, a render error can remove a much larger part of the screen than the broken feature.

An **Error Boundary** is a component that catches errors thrown while rendering its descendants and displays fallback UI. This chapter builds a reusable boundary around one feature, logs diagnostic information, and lets you test the fallback and recovery flow.

---

## What you will learn

- Explain what an Error Boundary catches and what it does not catch.
- Display a fallback for a broken part of the component tree.
- Use `getDerivedStateFromError` to select the fallback and `componentDidCatch` for diagnostics.
- Place boundaries around meaningful feature areas.
- Understand why retrying a boundary is useful only if the failure can recover.

---

## A fallback protects a part of the screen

Suppose a page contains a header, a class schedule, and a help panel. If rendering the schedule throws an error, a boundary around that schedule can show a message in its place while leaving the header and help panel available.

The boundary does not repair the broken component. It provides a controlled response so a rendering failure does not leave a blank area or an unintelligible error screen. A fallback should tell the user what happened in plain language and offer a sensible next step, such as retrying the feature or returning to a stable page.

## The two boundary methods

React's built-in Error Boundary API currently uses a class component. This is a narrow exception to the course's function-component examples. You can use a class boundary around function components; descendants do not need to be classes.

- `static getDerivedStateFromError(error)` returns state that tells the boundary to render its fallback. Keep it pure: it should calculate state only.
- `componentDidCatch(error, info)` runs after a descendant error is caught. It is a place to report diagnostic information, such as the error and React component stack, to a logging service.

Do not put logging or other side effects in `getDerivedStateFromError`. Do not show raw error details to ordinary users. Error messages and component stacks can expose implementation details, paths, or other sensitive information.

## Build a protected schedule preview

Create or replace `src/App.jsx` with the example. Click **Simulate a rendering problem** to deliberately throw during rendering. The boundary replaces only the preview with a fallback. Click **Try the preview again** to reset the boundary and mount a fresh preview.

### `src/App.jsx`

```jsx
import { Component, useState } from 'react';
import './App.css';

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Replace this with your app's approved error reporting service.
    console.error('Schedule preview failed:', error, info.componentStack);
  }

  handleTryAgain = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="fallback" role="alert" aria-labelledby="fallback-title">
          <h2 id="fallback-title">The schedule is unavailable</h2>
          <p>The preview ran into a problem. You can try opening it again.</p>
          <button type="button" onClick={this.handleTryAgain}>
            Try the preview again
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}

function SchedulePreview() {
  const [shouldFail, setShouldFail] = useState(false);

  if (shouldFail) {
    throw new Error('Example schedule rendering failure');
  }

  return (
    <section className="schedule-card" aria-labelledby="schedule-title">
      <div className="schedule-heading">
        <div>
          <p className="eyebrow">Today at OpenBench</p>
          <h2 id="schedule-title">Workshop schedule</h2>
        </div>
        <button type="button" onClick={() => setShouldFail(true)}>
          Simulate a rendering problem
        </button>
      </div>

      <ul className="session-list">
        <li><time>10:00</time><span>Build a first React screen</span></li>
        <li><time>13:30</time><span>Make a form easier to use</span></li>
        <li><time>15:00</time><span>Review a small component</span></li>
      </ul>
    </section>
  );
}

function HelpPanel() {
  return (
    <aside className="help-panel" aria-labelledby="help-title">
      <h2 id="help-title">Need help?</h2>
      <p>The rest of the page remains available if the schedule preview fails.</p>
      <a href="mailto:help@example.test">Contact the workshop team</a>
    </aside>
  );
}

export default function App() {
  return (
    <main className="page-shell">
      <header className="page-header">
        <p className="eyebrow">OpenBench community</p>
        <h1>Workshop information</h1>
        <p>Check the schedule and find help if you need it.</p>
      </header>

      <div className="page-grid">
        <ErrorBoundary>
          <SchedulePreview />
        </ErrorBoundary>
        <HelpPanel />
      </div>
    </main>
  );
}
```

The failure button changes state inside the preview. On the next render, `SchedulePreview` throws. React finds the nearest Error Boundary above it and renders that boundary's fallback. The boundary unmounts the failed preview. When the fallback button resets the boundary, React mounts a fresh preview whose local state starts at `false` again.

### `src/App.css`

```css
:root {
  font-family: system-ui, sans-serif;
  color: #1b2638;
  background: #f3f6fb;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  margin: 0;
}

button,
a {
  font: inherit;
}

button {
  min-height: 2.75rem;
  padding: 0.6rem 0.9rem;
  border: 0;
  border-radius: 0.55rem;
  color: white;
  background: #2459c4;
  cursor: pointer;
}

button:focus-visible,
a:focus-visible {
  outline: 3px solid #91b7ff;
  outline-offset: 3px;
}

.page-shell {
  width: min(100% - 2rem, 64rem);
  margin: 0 auto;
  padding: 3rem 0;
}

.page-header {
  margin-bottom: 1.5rem;
}

.page-header h1,
.page-header p,
.schedule-card h2,
.help-panel h2,
.fallback h2 {
  margin-top: 0;
}

.eyebrow {
  margin-bottom: 0.35rem;
  color: #425f94;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.page-grid {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(15rem, 1fr);
  align-items: start;
  gap: 1rem;
}

.schedule-card,
.help-panel,
.fallback {
  padding: 1.25rem;
  border: 1px solid #d6deec;
  border-radius: 0.9rem;
  background: white;
  box-shadow: 0 0.4rem 1.3rem rgb(21 40 75 / 6%);
}

.schedule-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.schedule-heading h2 {
  margin-bottom: 0;
}

.session-list {
  display: grid;
  gap: 0.75rem;
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

.session-list li {
  display: flex;
  gap: 1rem;
  padding: 0.85rem;
  border-radius: 0.55rem;
  background: #edf3fc;
}

.session-list time {
  min-width: 3.5rem;
  color: #234d91;
  font-weight: 700;
}

.help-panel a {
  color: #174eab;
}

.fallback {
  border-color: #e7b8ac;
  background: #fff8f5;
}

.fallback p {
  line-height: 1.55;
}

@media (max-width: 42rem) {
  .page-shell {
    padding: 1.5rem 0;
  }

  .page-grid {
    grid-template-columns: 1fr;
  }

  .schedule-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
```

## Place boundaries with care

Place a boundary around a meaningful region whose failure can be handled separately. A route page, chart, editor, or recommendation panel may deserve its own fallback. A boundary around the whole application can provide a final safety net, while smaller boundaries let the rest of a page keep working.

Avoid wrapping every tiny component. Too many boundaries make it difficult to decide which fallback a person should see. Think about the user-visible unit that can fail independently and what useful action remains possible if it fails.

## What an Error Boundary does not catch

An Error Boundary catches errors thrown while React renders a descendant, including errors from descendant constructors and lifecycle methods. It does not catch every kind of error in a browser app.

- An error thrown later by a click handler is an event error. Handle it in that handler with `try` and `catch` when it performs asynchronous work.
- A rejected API request is a data error. Handle it in the request flow and show the request's error state, as in the API chapters.
- An error thrown from a timer callback is asynchronous. Handle it inside that callback.
- An error in the boundary itself cannot be caught by that same boundary. An outer boundary may catch it.
- Server rendering has its own error handling and does not use a client boundary to catch server failures.

Do not use an Error Boundary as a replacement for input validation, API error handling, or ordinary conditional rendering.

## Recovery needs a real next step

The demo retry remounts a child whose failure was temporary local state. In a real feature, simply clearing `hasError` may cause the same error to happen again. Recovery might instead require refreshing data, resetting the feature with a new key, reloading the page, or navigating to a safe route.

Choose the action based on the cause. If you cannot recover the failed feature, explain how to continue elsewhere and provide a support path when appropriate. Keep the user's unrelated page content intact.

## Common mistakes

- **Expecting a function component to catch its own rendering error:** the built-in boundary methods belong to the boundary class. Place it above the component that can fail.
- **Putting the broken feature inside the fallback:** the fallback should be rendered by the boundary, outside the failing subtree.
- **Treating every problem as a render crash:** request failures and validation feedback need their own state and UI.
- **Showing a raw exception to users:** log diagnostic details privately and keep the fallback clear and safe.
- **Offering a retry that cannot change anything:** make sure retry refreshes, resets, or remounts the cause of the failure.
- **Assuming a boundary catches event-handler errors:** handle event and async failures where they occur.

## Practice

1. Move the boundary so that both the schedule and help panel fail together. Trigger the error and compare the result.
2. Add a second boundary around only the help panel and describe why that placement may not help the schedule.
3. Change the fallback copy to offer a safe route back to the workshop home page.
4. Replace `console.error` with a local `reportError` function that receives the error and component stack. Do not send private information to a public endpoint.
5. Remove the demo crash button and explain when an error boundary still helps in a real application.

## Check your understanding

1. Which method selects the fallback UI, and which method is suitable for logging?
2. Why does a boundary need to be above the component that throws?
3. Does a boundary catch a rejected `fetch` request or an error thrown in a click handler?
4. What should a user be able to do from a fallback screen?
5. Why might clicking “Try again” immediately show the fallback again?

You are ready to continue when you can place a boundary around a feature, describe its limits, and explain how its fallback gives the person a safe way forward.

---

## Summary

- Error Boundaries catch errors thrown while React renders their descendants and show a fallback instead of losing that region of the screen.
- `getDerivedStateFromError` selects fallback state. `componentDidCatch` is useful for reporting diagnostic details.
- The built-in boundary methods are class APIs. The rest of the tree can use function components and Hooks.
- Boundaries do not replace handling for failed requests, event handlers, timers, validation, or server rendering.
- Place boundaries around useful areas that can fail independently, and make recovery actions address the cause.
- Keep raw exception details out of user-facing messages.

<hr>

<p align="left"><a href="053-send-data-to-apis-in-react.md">Previous: Send data to APIs in React</a></p>
<p align="right"><a href="055-test-react-components-and-user-interactions.md">Next: Test React components and user interactions</a></p>

<hr clear="all">
