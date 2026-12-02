# 041 - Reuse UI with Higher-Order Components

**Course section:** Component reuse patterns<br>
**Prerequisites:** Function components, props, conditional rendering, and state. See [React components](020-react-components.md), [Conditional rendering in React](019-conditional-rendering-in-react.md), and [Passing props to React components](022-passing-props-to-react-components.md).<br>
**Core idea:** A Higher-Order Component (HOC) is a function that accepts a component and returns a new component with added behavior or presentation. Use composition to wrap the original component, and pass through every prop that is not part of the HOC's own job.

<hr>

<a href="040-forwarding-refs-in-react.md"><img align="left" src="nav/previous-higher-order-components.svg" alt="&#8592; Previous: Forward refs to React components"></a>
<a href="042-react-sass-styling.md"><img align="right" src="nav/next-react-sass-styling.svg" alt="Next: Style React components with Sass &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Several screens in a web app may need the same loading and error presentation around different content. A Higher-Order Component can package that wrapper once and apply it to more than one view. This chapter builds a `withLoadState` HOC for an OpenBench workshop list, then explains where the pattern helps and when a Hook or a normal conditional is easier.

---

## What you will learn

- Explain the input and output of a Higher-Order Component.
- Wrap a view with shared loading and error states without changing the original view.
- Pass ordinary props through the wrapper while consuming HOC-specific props.
- Create an enhanced component once, outside another component's render function.
- Choose between a HOC, a custom Hook, and ordinary component composition.

---

## Understand the HOC pattern

A Higher-Order Component is often abbreviated **HOC**. It is an ordinary JavaScript function that receives a component and returns another component:

```jsx
function withSomething(WrappedComponent) {
  return function EnhancedComponent(props) {
    // Add shared behavior or decide what to render.
    return <WrappedComponent {...props} />;
  };
}

const EnhancedView = withSomething(View);
```

`View` is the **wrapped component**. `withSomething` creates an outer component, and `EnhancedView` is the component the rest of the app renders. The wrapper can add props, run shared logic, or show a fallback before rendering the wrapped component.

A HOC is not a special React API, a base class, or a function that edits the original component. It uses composition: the new component renders the original component inside it. HOC names conventionally start with `with`, such as `withLoadState` or `withPermissions`.

---

## Build a loading and error wrapper

The workshop list should display its content only when data is ready. During loading or after a failed request, it should show a useful status message. The HOC will handle these shared states; the list component will stay focused on displaying workshops.

Create `src/App.jsx` with the list, HOC, and a small state preview:

### `src/App.jsx`

```jsx
import { useState } from "react";
import "./App.css";

const workshops = [
  { id: "forms", title: "Build clearer forms", time: "Tuesday, 10:00" },
  { id: "routing", title: "Plan client-side routes", time: "Wednesday, 14:00" },
  { id: "testing", title: "Test interactive components", time: "Friday, 11:30" },
];

function WorkshopList({ title, workshops }) {
  return (
    <section className="workshop-panel" aria-labelledby="workshop-heading">
      <h2 id="workshop-heading">{title}</h2>

      {workshops.length === 0 ? (
        <p>No workshops are scheduled yet.</p>
      ) : (
        <ul>
          {workshops.map((workshop) => (
            <li key={workshop.id}>
              <span>{workshop.title}</span>
              <span className="workshop-time">{workshop.time}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function withLoadState(WrappedComponent) {
  function WithLoadState({ loadState, errorMessage, ...viewProps }) {
    if (loadState === "loading") {
      return <p className="status-message" role="status">Loading workshops...</p>;
    }

    if (loadState === "error") {
      return (
        <p className="status-message error-message" role="alert">
          {errorMessage || "The workshop schedule could not be loaded."}
        </p>
      );
    }

    if (loadState !== "ready") {
      return (
        <p className="status-message error-message" role="alert">
          The workshop list has an unknown status.
        </p>
      );
    }

    return <WrappedComponent {...viewProps} />;
  }

  const wrappedName =
    WrappedComponent.displayName || WrappedComponent.name || "Component";
  WithLoadState.displayName = `withLoadState(${wrappedName})`;

  return WithLoadState;
}

// Create the enhanced component once, outside App.
const WorkshopListWithLoadState = withLoadState(WorkshopList);

function App() {
  const [loadState, setLoadState] = useState("ready");

  return (
    <main className="page">
      <header>
        <p className="eyebrow">OpenBench learning</p>
        <h1>Workshop schedule</h1>
        <p>Preview the same list in ready, loading, and error states.</p>
      </header>

      <div className="preview-controls" role="group" aria-label="Preview list states">
        <button type="button" onClick={() => setLoadState("ready")}>
          Show workshops
        </button>
        <button type="button" onClick={() => setLoadState("loading")}>
          Preview loading
        </button>
        <button type="button" onClick={() => setLoadState("error")}>
          Preview error
        </button>
      </div>

      <WorkshopListWithLoadState
        loadState={loadState}
        errorMessage="We could not load the schedule. Try again later."
        title="Upcoming workshops"
        workshops={workshops}
      />
    </main>
  );
}

export default App;
```

Add `src/App.css`:

### `src/App.css`

```css
:root {
  font-family: Arial, sans-serif;
  color: #182230;
  background: #f4f7fb;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  margin: 0;
}

button {
  font: inherit;
}

.page {
  width: min(100% - 2rem, 52rem);
  margin: 0 auto;
  padding: 3rem 0;
}

.page h1 {
  margin: 0.25rem 0 0.5rem;
  font-size: clamp(2rem, 5vw, 2.75rem);
}

.page header > p:last-child {
  color: #526173;
  line-height: 1.6;
}

.eyebrow {
  margin: 0;
  color: #155eef;
  font-weight: 700;
}

.preview-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 1.5rem 0;
}

.preview-controls button {
  padding: 0.7rem 1rem;
  border: 1px solid #155eef;
  border-radius: 0.5rem;
  background: #155eef;
  color: white;
  cursor: pointer;
}

.preview-controls button:focus-visible {
  outline: 3px solid #84adff;
  outline-offset: 2px;
}

.workshop-panel,
.status-message {
  padding: 1.25rem;
  border: 1px solid #d5deea;
  border-radius: 0.75rem;
  background: white;
}

.workshop-panel h2 {
  margin: 0 0 1rem;
}

.workshop-panel ul {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.workshop-panel li {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e3e9f1;
}

.workshop-time {
  color: #526173;
}

.status-message {
  margin: 1rem 0;
}

.error-message {
  border-color: #d92d20;
  color: #912018;
}
```

Run `npm run dev` in the JavaScript React project and open the local address. **Show workshops** renders the original list. **Preview loading** replaces it with a polite status. **Preview error** displays an alert message. Each button changes `loadState`, and the HOC chooses the correct presentation before the list renders.

---

## Follow the props through the wrapper

The HOC reads and consumes two props that belong to its job: `loadState` and `errorMessage`. The rest operator collects the view props such as `title` and `workshops` into `viewProps`. Once the state is ready, the wrapper passes those props to `WorkshopList`:

```jsx
return <WrappedComponent {...viewProps} />;
```

The HOC does not fetch data or own the list. The parent or a data Hook provides `loadState`, `errorMessage`, and the workshop data. Keeping the loading presentation separate lets two different views reuse the same state wrapper while keeping their own rendering logic.

`WithLoadState.displayName` gives the returned function a useful name in React DevTools. It is optional for behavior, but makes wrapped components easier to recognize while debugging.

---

## Create the HOC once

Call `withLoadState(WorkshopList)` at module scope, as the example does. Do not call it inside `App`:

```jsx
function App() {
  // Avoid creating a new component type during every render.
  const WorkshopListWithLoadState = withLoadState(WorkshopList);
  // ...
}
```

Every call returns a new component function. Creating it again during each parent render gives React a different component type. React can then unmount and remount that subtree, which may reset its local state, focus, or other DOM state. Create the enhanced component once and render that stable component from `App`.

---

## Choose a HOC, a Hook, or a normal condition

Use a HOC when several components need a wrapper around their rendering or need the same behavior injected through a component boundary. A HOC can add a visible state boundary, provide props, or connect a component to an outside integration.

Use a custom Hook when the main thing being reused is stateful logic and each component should keep control of its own JSX. A Hook shares logic without adding another visible component layer.

Use a normal `if` statement or a small child component when the behavior is used once. A HOC adds indirection, so it is not automatically better just because code can be wrapped.

---

## Common mistakes

### Forgetting to pass through view props

If the wrapper returns `<WrappedComponent />` without spreading `viewProps`, the workshop list will not receive `title` or `workshops`. Destructure the HOC-specific props first, then pass the remaining props to the wrapped view.

### Changing the original component

Do not edit the wrapped component's functions or properties to add behavior. Return a new wrapper component instead. Mutation makes the original harder to use on its own and can cause one wrapper to interfere with another.

### Creating a HOC inside a component

Calling the HOC during render creates a new component type each time. Define the enhanced component at module scope, then pass changing values such as `loadState` through props.

### Assuming a ref automatically reaches the inner DOM node

A HOC adds a component boundary. A `ref` does not always point through that boundary automatically. If the wrapped component must expose a ref, design that path deliberately. In React 18, use `forwardRef` in the wrapper; in React 19, accept and pass the ref prop when each function component in the path supports it. See [Forward refs to React components](040-forwarding-refs-in-react.md).

---

## Practice

1. Add a second view component named `MentorList` and wrap it with the same `withLoadState` function. Give it its own title and mentor data. The loading and error controls should work for both wrapped views.
2. Add an empty list and confirm the ready view shows its own empty message rather than a loading or error message.
3. Remove the `...viewProps` spread temporarily and observe which data disappears. Restore it and explain why unrelated props must pass through.

You are done when the original `WorkshopList` still works as a normal component, the wrapper can display each status, and ordinary view props reach the list in the ready state.

---

## Quick self-check

**What does a HOC take and return?**

It takes a component and returns a new component that wraps or enhances it.

**Does a HOC need to change the original component?**

No. It should compose with the component and return a wrapper, leaving the original reusable.

**Why do unrelated props need to pass through?**

The wrapped view still needs its own inputs, such as data, labels, and event handlers. The HOC should consume only the props that belong to its own responsibility.

**When might a Hook be simpler?**

When components need to share stateful logic but should keep their own markup and rendering decisions.

---

## Summary

- A HOC is a function that accepts a component and returns an enhanced component.
- Compose a wrapper around the original component instead of mutating it.
- Remove HOC-specific props and pass unrelated props through to the wrapped view.
- Create enhanced component types outside render so React sees a stable component identity.
- Choose a Hook for reusable logic and a normal condition for one-off rendering; use a HOC when a wrapper boundary is useful.
- Handle refs deliberately when a wrapper must expose a ref to its inner component.

<hr>

<a href="040-forwarding-refs-in-react.md"><img align="left" src="nav/previous-higher-order-components.svg" alt="&#8592; Previous: Forward refs to React components"></a>
<a href="042-react-sass-styling.md"><img align="right" src="nav/next-react-sass-styling.svg" alt="Next: Style React components with Sass &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
