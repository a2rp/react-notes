# 040 - Forward Refs to React Components

**Course section:** Refs and DOM interactions<br>
**Prerequisites:** Function components, props, events, and a JavaScript React project. See [React components](020-react-components.md), [Passing props to React components](022-passing-props-to-react-components.md), and [Handling events in React](025-handling-events-in-react.md).<br>
**Core idea:** A ref gives a component controlled access to a value that does not drive rendering, often a browser DOM node. In React 19, a function component can receive `ref` as a prop and pass it to a specific DOM element. Older function components use `forwardRef` to do that.

<hr>

<a href="039-react-use-transition.md"><img align="left" src="nav/previous-forwarding-refs.svg" alt="&#8592; Previous: Keep React interfaces responsive with useTransition"></a>
<a href="041-higher-order-components-in-react.md"><img align="right" src="nav/next-higher-order-components.svg" alt="Next: Reuse UI with Higher-Order Components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A parent component can pass data and callbacks to a child with props. Sometimes it also needs to perform a direct browser action on an element inside that child, such as focusing a search field when a button is pressed. A ref provides that access without moving the input into the parent. This chapter builds a reusable search field and shows both the current React 19 pattern and the older `forwardRef` pattern used in React 18 code.

---

## What you will learn

- Explain what a ref stores and why changing it does not trigger a render.
- Pass a ref through a reusable function component to its actual input element in React 19.
- Read and update the DOM node through `ref.current` at the right time.
- Recognize how `forwardRef` works in React 18 and existing code.
- Decide when to expose a DOM node and when to expose a smaller custom ref handle.

---

## What a ref is for

A ref is an object whose `current` property can hold a value. `useRef(null)` creates a stable ref object for a component. React can place a DOM node in `current` when that node is mounted. Unlike state, changing `current` does not ask React to render again.

Use a ref when you need to interact with something outside the normal props-and-state flow, for example:

- Focus or select text in an input.
- Scroll an element into view.
- Measure a DOM node or connect it to a browser API.

Use state for information that should change what the screen displays. A ref is not a hidden replacement for state. If updating a value should update JSX, store that value in state.

A DOM ref is `null` before React attaches the element and after the element is removed. Read it in an event handler or another post-render callback, not while calculating JSX. In the example below, the input exists by the time the user clicks the focus button.

---

## Build a reusable search field in React 19

In React 19, a function component can receive `ref` like another prop. The reusable field decides exactly which DOM node it exposes. Here it passes the ref to the `<input>`, not to the wrapper or label.

Create `src/SearchField.jsx`:

### `src/SearchField.jsx`

```jsx
export default function SearchField({ label, ref, ...inputProps }) {
  return (
    <div className="search-field">
      <label htmlFor={inputProps.id}>{label}</label>
      <input {...inputProps} ref={ref} />
    </div>
  );
}
```

The component removes `label` and `ref` from `inputProps` before spreading the remaining input attributes onto the native input. The `label` prop becomes visible text. The `ref` prop is attached to the specific input that the parent needs to focus.

Create or replace `src/App.jsx`:

### `src/App.jsx`

```jsx
import { useRef } from "react";
import SearchField from "./SearchField.jsx";
import "./App.css";

function App() {
  const searchInputRef = useRef(null);

  function focusSearchInput() {
    searchInputRef.current?.focus();
  }

  return (
    <main className="page">
      <h1>OpenBench session finder</h1>
      <p>Use the button to move keyboard focus into the search field.</p>

      <SearchField
        ref={searchInputRef}
        id="session-search"
        label="Search sessions"
        type="search"
        placeholder="Try forms or routing"
        autoComplete="off"
      />

      <button type="button" onClick={focusSearchInput}>
        Focus the search field
      </button>
    </main>
  );
}

export default App;
```

`useRef(null)` creates the ref in the parent. React passes that ref to `SearchField`, which attaches it to its input. After the DOM is mounted, `searchInputRef.current` is the browser's input element. Calling its `focus()` method moves keyboard focus there. Optional chaining makes the handler safe if the input is not currently mounted.

The component remains reusable: the parent supplies the label, `id`, input type, placeholder, and other supported input attributes. The ref only adds an imperative action; it does not replace those props.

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

button,
input {
  font: inherit;
}

.page {
  width: min(100% - 2rem, 44rem);
  margin: 0 auto;
  padding: 3rem 0;
}

.page h1 {
  margin-bottom: 0.5rem;
  font-size: clamp(1.8rem, 5vw, 2.5rem);
}

.page p {
  margin-top: 0;
  color: #526173;
  line-height: 1.6;
}

.search-field {
  display: grid;
  gap: 0.5rem;
  margin: 1.5rem 0 1rem;
}

.search-field label {
  font-weight: 700;
}

.search-field input {
  width: 100%;
  padding: 0.75rem 0.9rem;
  border: 1px solid #a9b7c8;
  border-radius: 0.5rem;
  background: white;
  color: inherit;
}

.search-field input:focus-visible,
.page button:focus-visible {
  outline: 3px solid #84adff;
  outline-offset: 2px;
}

.page button {
  padding: 0.7rem 1rem;
  border: 1px solid #155eef;
  border-radius: 0.5rem;
  background: #155eef;
  color: white;
  cursor: pointer;
}
```

Run the project with `npm run dev` and open its local address. Click **Focus the search field**. The insertion caret should appear in the search box, and you can begin typing without clicking the box. The field also has a visible keyboard focus outline.

---

## Use `forwardRef` in React 18 code

Before React 19, a plain function component did not receive `ref` as an ordinary prop. `forwardRef` made the ref available as the component's second argument. You may still see this pattern in React 18 projects and shared component libraries.

If you are maintaining a React 18 project, replace the contents of `src/SearchField.jsx` with this version. Keep `App.jsx` the same:

### `src/SearchField.jsx` for React 18

```jsx
import { forwardRef } from "react";

const SearchField = forwardRef(function SearchField(
  { label, ...inputProps },
  ref,
) {
  return (
    <div className="search-field">
      <label htmlFor={inputProps.id}>{label}</label>
      <input {...inputProps} ref={ref} />
    </div>
  );
});

export default SearchField;
```

`forwardRef` wraps the render function and passes the parent's ref as its second argument. The component then attaches that ref to the input. In React 19, passing `ref` as a prop is the preferred pattern for new function components. `forwardRef` is no longer necessary for that case, and React's current documentation marks it for deprecation in a future release. Keep the older form when supporting React 18 or reading existing code; do not choose it by default for a new React 19 component.

---

## Expose a small action instead of the DOM node

Passing a DOM ref gives the parent access to the whole element and its browser methods. Sometimes a reusable component should expose only one or two actions. `useImperativeHandle` lets a component expose a small custom object instead.

For example, the React 19 `SearchField` can keep its input ref private and expose only `focus`:

```jsx
import { useImperativeHandle, useRef } from "react";

export default function SearchField({ label, ref, ...inputProps }) {
  const inputRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        inputRef.current?.focus();
      },
    }),
    [],
  );

  return (
    <div className="search-field">
      <label htmlFor={inputProps.id}>{label}</label>
      <input {...inputProps} ref={inputRef} />
    </div>
  );
}
```

The parent code still calls `searchInputRef.current.focus()`, but `current` is now the custom handle, not the input DOM node. The parent can call `focus()` but cannot reach other input properties through that ref. In React 18, wrap this component with `forwardRef` and receive the forwarded ref as its second argument.

Prefer props for normal state and behavior. For example, a panel should usually receive `isOpen` and `onClose` props instead of exposing `open()` and `close()` methods through a ref. A custom ref handle is useful for actions such as focus, selection, or scrolling that are inherently imperative.

---

## Common mistakes

### Passing a ref to a plain function component in React 18

In React 18, `<SearchField ref={searchInputRef} />` does not make the ref appear in a normal function's props. Use `forwardRef` so the component receives it as the second argument. In React 19, the ref prop is supported directly by function components.

### Attaching the ref to the wrapper

If the component puts the ref on its `<div>` instead of its `<input>`, `ref.current.focus()` will not focus the search field. Attach the ref to the exact DOM element whose method the parent needs.

### Reading the ref during render

The DOM node is attached after React commits the UI. During the first render, `current` is `null`. Read it from an event handler, such as `focusSearchInput`, after the component is on screen.

### Using a ref for display data

Changing `ref.current` does not cause a render. If a value should appear in JSX or change visible output, use state and update it with its setter.

### Exposing more than a parent needs

Exposing a full DOM node couples the parent to the component's internal markup. If only one action is needed, consider a small `useImperativeHandle` API. If the behavior can be expressed with a prop, prefer the prop.

---

## Practice

1. Add a **Clear** button that clears the search field. Store the text in state, because the displayed value must change. Keep the ref only for focus.
2. Add a second button that focuses the field and selects its text. Read `searchInputRef.current` in the click handler and call the appropriate browser method.
3. Replace the direct DOM ref with a custom handle exposing only `focus()`. Confirm that the parent can no longer read the input's `value` through the handle.

You are done when the focus button moves the caret into the labeled input, the clear action updates visible text through state, and the ref is used only for direct DOM actions.

---

## Quick self-check

**Does changing `ref.current` update the screen?**

No. A ref mutation does not trigger a React render. Use state for values that control visible output.

**Why does the React 19 example destructure `ref` from props?**

React 19 lets function components receive `ref` as a prop. The component can then decide which child element receives it.

**Why does the React 18 example use `forwardRef`?**

In React 18, a plain function component does not receive `ref` as a normal prop. `forwardRef` passes it to the render function as a second argument.

**Should every reusable component expose a DOM node?**

No. Expose a ref only when a parent needs an imperative browser action. Prefer props for ordinary data and behavior.

---

## Summary

- `useRef(null)` creates a stable object for a value that does not drive rendering.
- In React 19, receive `ref` as a prop and attach it to the intended DOM node.
- In React 18, use `forwardRef` to receive the parent's ref as the component's second argument.
- Use `useImperativeHandle` when a parent should receive a small set of methods instead of the full DOM node.
- Use state for visible data and props for normal component behavior. Keep refs for imperative access.

<hr>

<a href="039-react-use-transition.md"><img align="left" src="nav/previous-forwarding-refs.svg" alt="&#8592; Previous: Keep React interfaces responsive with useTransition"></a>
<a href="041-higher-order-components-in-react.md"><img align="right" src="nav/next-higher-order-components.svg" alt="Next: Reuse UI with Higher-Order Components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
