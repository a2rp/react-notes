# 033 - React Portals

**Course section:** Rendering and interface structure<br>
**Prerequisites:** JSX, function components, state, and event handling. See [React components](020-react-components.md), [handling events in React](025-handling-events-in-react.md), and [React radio buttons](032-react-radio-buttons.md).<br>
**Core idea:** `createPortal` renders React children into a different DOM node. Their physical DOM location changes, but they remain children in the same React tree, so they keep access to React state and context and their events bubble through React parents.

<hr>

<a href="032-react-radio-buttons.md"><img align="left" src="nav/previous-react-radio-buttons.svg" alt="&#8592; Previous: React radio buttons"></a>
<a href="034-react-suspense.md"><img align="right" src="nav/next-react-suspense.svg" alt="Next: React Suspense &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

An element can be difficult to display when one of its ancestors clips overflow or creates a stacking context. A portal lets a component keep its React ownership while placing its DOM output elsewhere. This chapter builds a floating help panel that escapes a clipped card, then traces how the portal still responds to React state and parent event handlers.

---

## What you will learn

- Explain the difference between the React tree and the browser DOM tree.
- Render a component into `document.body` with `createPortal`.
- Keep a portal's visibility controlled by ordinary React state.
- Understand why context and event propagation still follow the React tree.
- Choose when a portal helps and when normal component rendering is simpler.
- Recognize the extra accessibility work required for a modal portal.

---

## What a portal changes

Most JSX becomes DOM elements nested where the component returns them. A portal is an exception: `createPortal(children, target)` places the children inside the target DOM node instead. The target must already exist.

A portal changes the physical DOM placement, not the React relationship. The portal content remains a child of the component that returns it. It can read the same context and state, and its event handlers run as events travel up the React tree.

Portals are useful for things such as floating help panels, tooltips, notifications, and dialogs that need to sit above or outside a layout container. They can escape ancestor clipping and stacking contexts. A portal does not automatically style the content, give it a high `z-index`, or make a dialog accessible. The portal content still needs appropriate layout, focus, labels, and keyboard behavior for its role.

Use normal JSX for ordinary page layout. A portal is helpful when a UI element needs a different DOM location, not just because it is a separate component.

---

## Build a floating help panel

Create or replace `src/App.jsx` with this example:

```jsx
import { createPortal } from "react-dom";
import { useState } from "react";
import "./App.css";

export default function App() {
  const [helpIsOpen, setHelpIsOpen] = useState(false);
  const [cardClickCount, setCardClickCount] = useState(0);

  function handleCardClick() {
    setCardClickCount((count) => count + 1);
  }

  return (
    <main className="page">
      <section className="demo-card" onClick={handleCardClick}>
        <h1>OpenBench workshop schedule</h1>
        <p>
          This card clips its contents. Open the help panel to see how a portal
          can render outside this boundary.
        </p>

        <button
          type="button"
          onClick={() => setHelpIsOpen((isOpen) => !isOpen)}
        >
          {helpIsOpen ? "Hide help panel" : "Show help panel"}
        </button>

        <p>Clicks handled by the card: {cardClickCount}</p>

        {helpIsOpen &&
          createPortal(
            <aside className="portal-help" aria-label="Workshop help">
              <p>
                Pick a session from the schedule, then use the registration
                form to reserve your place.
              </p>
              <button type="button" onClick={() => setHelpIsOpen(false)}>
                Close help panel
              </button>
            </aside>,
            document.body
          )}
      </section>
    </main>
  );
}
```

Create or replace `src/App.css` with these styles:

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
}

.page {
  min-height: 100vh;
  padding: 2rem;
  background: #f1f5f9;
}

.demo-card {
  position: relative;
  width: min(100%, 36rem);
  min-height: 16rem;
  margin: 2rem auto;
  padding: 1.5rem;
  overflow: hidden;
  border: 1px solid #94a3b8;
  border-radius: 0.75rem;
  background: white;
}

.demo-card button,
.portal-help button {
  padding: 0.65rem 0.9rem;
  border: 1px solid #475569;
  border-radius: 0.4rem;
  background: #0f172a;
  color: white;
  cursor: pointer;
  font: inherit;
}

.portal-help {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 1000;
  width: min(22rem, calc(100vw - 2rem));
  padding: 1rem;
  border: 1px solid #64748b;
  border-radius: 0.75rem;
  background: white;
  box-shadow: 0 0.75rem 2rem rgb(15 23 42 / 20%);
  color: #0f172a;
}
```

The help panel is returned inside the card's JSX, so React treats it as a child of the card. `createPortal` places its DOM under `document.body` instead. This body node already exists in a browser app, and the portal target stays the same on each render.

The card's `overflow: hidden` clips ordinary children that extend beyond its edges. The panel uses `position: fixed` and is rendered outside the card, so the card's overflow does not clip it. The panel still needs its own positioning, width, colors, and stacking order.

Open the page and choose **Show help panel**. The panel should appear in the lower-right corner, outside the card. Use the close button to remove it. Inspect the browser Elements panel: the panel is under `body`, while its React component is still returned from inside the card.

---

## Follow state and events through the portal

`helpIsOpen` lives in `App`, so the same state controls both the button label and whether the portal exists. When the state becomes `true`, React renders the panel. When it becomes `false`, React removes it. A portal does not create a second React root or a separate state system.

The click count demonstrates an important detail. The card has an `onClick` handler, and the close button is physically outside the card in the DOM. Click the close button and watch the card click count increase. The event follows the React parent-child tree, so it bubbles to the card's handler even though the portal content is located under `document.body`.

If a portal interaction should not trigger a React ancestor's handler, stop propagation at the portal boundary:

```jsx
<aside
  className="portal-help"
  aria-label="Workshop help"
  onClick={(event) => event.stopPropagation()}
>
  <p>Pick a session from the schedule, then use the form to register.</p>
  <button type="button" onClick={() => setHelpIsOpen(false)}>
    Close help panel
  </button>
</aside>
```

Use this only when that parent event would cause an unwanted effect. Otherwise, event bubbling can be useful and behaves like the rest of the React tree.

---

## Use a different portal target

`document.body` is convenient for a small browser-only app. A larger page may have a dedicated target such as `<div id="overlay-root"></div>` in its HTML. Find that existing element and pass it as the second argument to `createPortal`:

```jsx
const overlayRoot = document.getElementById("overlay-root");

return overlayRoot
  ? createPortal(<aside>Overlay content</aside>, overlayRoot)
  : null;
```

The target must be a real DOM node before React renders the portal. A different target node causes React to recreate the portal content. Keep the target stable while the portal is open.

This chapter's example runs in a browser-rendered app. `document` does not exist during server rendering. In an app that renders components on a server, access a browser DOM target only in a client-only part of the app or after the component mounts.

---

## Portals and accessibility

The example is a non-modal help panel, so it does not claim to block the page or take over keyboard focus. A portal does not automatically move focus, trap focus, close on Escape, or label a modal. Those behaviors matter when building a modal dialog.

For a modal, use a native `<dialog>` opened with `showModal()` or a well-tested accessible dialog component. Give it an accessible name, manage how focus enters and leaves it, support keyboard interaction, and make the rest of the page behave as inactive while the modal is open. Do not add `role="dialog"` and `aria-modal="true"` to a floating panel unless it really behaves like a modal.

Portals also keep the JSX in the React tree, so normal React context remains available inside the portal. This is useful when an overlay needs theme or application state provided above the component that opens it.

---

## Common mistakes

| Symptom | Cause | Fix |
| --- | --- | --- |
| The portal call throws or renders nowhere. | The target is missing or is `null`. | Confirm the target DOM node exists before calling `createPortal`. |
| A portal still appears behind another layer. | The portal has no suitable positioning or stacking style. | Set its position and a suitable `z-index`; a portal does not style itself. |
| Clicking inside the portal triggers a parent action. | Events bubble through the React tree, even when the DOM tree is different. | Stop propagation on the portal content only if that parent action is unwanted. |
| Portal content disappears when the component closes. | The state that controls it changed or its React component unmounted. | Keep the portal in the React render output while it should remain visible. |
| Code using `document.body` fails during server rendering. | The server has no browser `document`. | Render the portal only in the browser or use a client-only target provided by the app. |
| A modal portal is difficult to use with a keyboard. | A portal changes DOM placement but does not implement modal focus behavior. | Use a native modal dialog or a complete accessible dialog implementation. |

---

## Practice

1. Change the help text and confirm that the panel content updates while it remains outside the card.
2. Add a second card with its own state and portal panel. Give the state variables distinct names and check that the panels open independently.
3. Add the `onClick` propagation fix to the portal's outer element. Close the panel and verify that the card click count no longer increases for that click.
4. Temporarily remove `overflow: hidden` from `.demo-card`. Compare the result, then restore it and explain why the portal is useful in this layout.

You are ready to continue when the panel renders outside the clipped card, opens and closes from React state, and you can explain why its clicks still reach the card's React handler.

---

## Quick self-check

1. What does the second argument to `createPortal` represent?
2. Does a portal create a separate React component tree?
3. Why does the close button update the card's click count?
4. Does a portal automatically make a dialog accessible?
5. When is normal JSX a better choice than a portal?

**Answers:** It is the existing DOM node where the portal children should be placed. No, the children remain in the React tree that returned the portal. React events bubble through that tree, so the card handler receives the event. No, focus and keyboard behavior still need to be handled for a modal. Use normal JSX for ordinary layout that does not need a different DOM location.

---

## Summary

- `createPortal(children, target)` renders children into an existing DOM node outside their usual DOM nesting.
- A portal changes DOM placement but keeps the same React state, context, and parent-child relationships.
- Portal events bubble according to the React tree, not the physical DOM tree.
- Give portal content its own styles and keep the target node stable.
- Use a portal when UI must escape a layout boundary; use normal JSX for regular page structure.
- A portal alone does not provide modal focus management or keyboard behavior.

You can now place floating interface elements outside a clipped layout without separating them from their React state and event flow. Use the browser's DOM inspector to compare where the portal appears in the DOM with where it belongs in the React component tree.

<hr>

<a href="032-react-radio-buttons.md"><img align="left" src="nav/previous-react-radio-buttons.svg" alt="&#8592; Previous: React radio buttons"></a>
<a href="034-react-suspense.md"><img align="right" src="nav/next-react-suspense.svg" alt="Next: React Suspense &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
