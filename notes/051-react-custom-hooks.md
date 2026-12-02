# 051 - Extract Reusable Logic with Custom Hooks

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, `useState`, and event handlers. See [React components](020-react-components.md), [Manage component state with useState](044-react-use-state.md), and [Share values with Context using useContext](046-react-use-context.md).<br>
**Core idea:** A custom Hook is a JavaScript function that composes React Hooks to reuse behavior across components. Each call uses the logic again with its own Hook state; it does not create shared state by itself.

<hr>

<a href="050-react-use-memo.md"><img align="left" src="nav/previous-react-custom-hooks.svg" alt="&#8592; Previous: Cache calculated values with useMemo"></a>
<a href="../README.md#start-here"><img align="right" src="nav/more-chapters.svg" alt="More chapters &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

If two parts of an app need the same stateful behavior, copying the state and event logic into both components makes updates harder to maintain. A custom Hook gives that behavior a name and a place to live while each component keeps its own state. In this chapter, you will create a `useDisclosure` Hook for opening and closing panels, then use it for two independent panels.

---

## What you will learn

- Recognize when behavior is useful to extract into a custom Hook.
- Create a Hook whose name starts with `use` and compose built-in Hooks inside it.
- Reuse the Hook in more than one place while keeping each call's state separate.
- Follow the Rules of Hooks when creating and calling custom Hooks.
- Decide when to extract a Hook and when shared state belongs in a parent or Context.

---

## What a custom Hook does

A custom Hook is a regular JavaScript function that can call other Hooks. Its name starts with `use` followed by a descriptive name, such as `useDisclosure` or `useSearchQuery`. React's tooling recognizes this naming pattern and can check Hook rules inside the function.

A Hook shares behavior, not the component's visual markup. A component decides what HTML to render. The Hook can provide state and functions that the component uses to control that HTML.

For example, two components might both need to know whether a panel is open and need actions to open or close it. Instead of repeating the `useState` setup and toggle logic, both components can call `useDisclosure`.

---

## Create a `useDisclosure` Hook

Create this file in your React app:

**`src/hooks/useDisclosure.js`**

```jsx
import { useState } from "react";

export function useDisclosure(initiallyOpen = false) {
  const [isOpen, setIsOpen] = useState(initiallyOpen);

  function open() {
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
  }

  function toggle() {
    setIsOpen((currentValue) => !currentValue);
  }

  return { isOpen, open, close, toggle };
}
```

This Hook keeps the state and the actions that update it together. The functional updater in `toggle` calculates the next value from the latest state. The returned object is a small API that a component can use without needing to know how the state is stored.

The optional `initiallyOpen` argument is used when that Hook call first initializes. Passing a different argument on a later render does not reset the existing state. Use an explicit action or a deliberate component reset when state needs to change after mounting.

---

## Use the Hook in a component

Replace `src/App.jsx` with this example:

**`src/App.jsx`**

```jsx
import { useDisclosure } from "./hooks/useDisclosure";

export default function App() {
  const guide = useDisclosure();
  const checklist = useDisclosure();

  return (
    <main>
      <h1>Workshop preparation</h1>

      <section aria-labelledby="guide-heading">
        <h2 id="guide-heading">Getting started</h2>
        <button
          type="button"
          aria-expanded={guide.isOpen}
          aria-controls="guide-panel"
          onClick={guide.toggle}
        >
          {guide.isOpen ? "Hide guide" : "Show guide"}
        </button>
        <div id="guide-panel" hidden={!guide.isOpen}>
          <p>Check the room, prepare the materials, and test the projector.</p>
        </div>
      </section>

      <section aria-labelledby="checklist-heading">
        <h2 id="checklist-heading">Packing checklist</h2>
        <button
          type="button"
          aria-expanded={checklist.isOpen}
          aria-controls="checklist-panel"
          onClick={checklist.toggle}
        >
          {checklist.isOpen ? "Hide checklist" : "Show checklist"}
        </button>
        <div id="checklist-panel" hidden={!checklist.isOpen}>
          <ul>
            <li>Markers</li>
            <li>Name tags</li>
            <li>Printed activity sheets</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
```

Each `useDisclosure()` call creates a separate state value. Opening the guide does not open the checklist. If a second component needs to control the same panel, keep one Hook call in their common parent and pass its values and actions down as props.

The buttons expose their expanded state to assistive technology, and each `aria-controls` points to the panel that button controls. The `hidden` attribute removes the closed panel from the visible and keyboard-accessible page until it is opened.

---

## Reuse logic without sharing state

Custom Hooks are called separately by each component that needs the behavior. Those calls do not automatically share the same state, even though they run the same Hook code.

If two components need independent disclosure panels, each can call `useDisclosure()` as in the example. If two components must display and change one shared value, put the state in their nearest common parent and pass it through props. For a value needed across a larger tree, Context may be a better fit. A custom Hook can read Context, but the Hook alone is not a shared state store.

This distinction helps you choose the right tool:

- Extract a custom Hook to reuse stateful behavior.
- Lift state to a common parent when a small group of components must share one value.
- Use Context when many descendants need the same value without passing it through every layer.

---

## Follow the Rules of Hooks

Call custom Hooks at the top level of a function component or another custom Hook. Do not call them inside a condition, loop, event handler, nested function, or after an early return.

Correct:

```jsx
function GuidePanel() {
  const guide = useDisclosure();

  if (!guide.isOpen) {
    return <button onClick={guide.open}>Open guide</button>;
  }

  return <button onClick={guide.close}>Close guide</button>;
}
```

Incorrect:

```jsx
function GuidePanel({ canOpen }) {
  if (canOpen) {
    const guide = useDisclosure();
    return <button onClick={guide.open}>Open guide</button>;
  }

  return null;
}
```

Hooks must be called in the same order on every render so React can match Hook state to the right call. Move conditions inside the Hook or component logic, not around a Hook call.

---

## When to extract a custom Hook

Extract a Hook when multiple components need the same cohesive behavior or when a named unit makes a component easier to understand. Useful examples include reusable search state, keyboard shortcuts, browser subscriptions, and form field behavior.

Do not create a Hook for every few lines of code. If logic is used only once and is already clear, keeping it in the component may be easier to follow. A custom Hook should hide implementation details while exposing a small, understandable API.

---

## Practice

1. Add an `initiallyOpen` argument to one `useDisclosure` call and confirm that panel starts open.
2. Add a third panel for the room setup. Confirm it opens independently from the guide and checklist.
3. Add an `open` button and a `close` button for the checklist that use the Hook's explicit actions instead of `toggle`.

Check your work by opening each panel in a different order. Only the panel whose button you activate should change. Reload the page and confirm both panels return to their initial state.

---

## Quick questions

**Does calling the same custom Hook in two components share one state value?**

No. Each call has independent state. Lift state to a common parent or use Context if components need to share one value.

**Can a custom Hook return JSX?**

It can return JavaScript values, but extracting visual markup is usually the job of a component. A Hook should focus on reusable behavior.

**Can one custom Hook call another?**

Yes. It can compose built-in Hooks and other custom Hooks, as long as every Hook call follows the Rules of Hooks.

**Why must a custom Hook name start with `use`?**

The name makes Hook usage recognizable to React developers and lint tooling, which can check that it follows Hook rules.

---

## Summary

- A custom Hook is a function that reuses behavior by composing React Hooks.
- Start its name with `use` and call it only at the top level of a component or another custom Hook.
- Each call has its own state. A custom Hook does not share state automatically.
- Lift state or use Context when components need to read and update the same value.
- Extract Hooks for cohesive repeated behavior, not just to move a few lines elsewhere.

<hr>

<a href="050-react-use-memo.md"><img align="left" src="nav/previous-react-custom-hooks.svg" alt="&#8592; Previous: Cache calculated values with useMemo"></a>
<a href="../README.md#start-here"><img align="right" src="nav/more-chapters.svg" alt="More chapters &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
