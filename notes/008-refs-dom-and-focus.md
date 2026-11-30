# 008 - Refs, the DOM, and Focus

> **Level:** Beginner - **Section:** State and browser interaction - **Prerequisites:** Chapters 004, 005, and 006
>
> **Goal:** Use refs for values that should persist without rendering and for targeted browser actions such as focusing or scrolling to a DOM element.

## What you will learn

- How useRef stores a value between renders without triggering a render.
- How to attach a ref to a DOM element and use its browser APIs.
- How to move focus or scroll to an element at the right time.
- When to use state instead of a ref.
- How to work safely with DOM nodes that React renders.

---

## 1. Choose state or a ref based on whether the UI must update

State and refs both preserve information between renders, but React treats them differently:

| Use state when... | Use a ref when... |
| --- | --- |
| The value affects what the user sees | The value is needed by an event handler or browser API but is not displayed |
| Changing the value should update the UI | Changing it should not trigger a render |
| Examples include selected tabs, input values, and visible error messages | Examples include a DOM node, a timer ID, or a value needed by an imperative action |

If a changing value should appear on screen, store it in state. Updating a ref does not tell React to render again, so a ref is not a replacement for state.

Call useRef at the top level of a component and give it an initial value:

~~~jsx
import { useRef } from "react";

function Example() {
  const inputRef = useRef(null);
  // ...
}
~~~

React keeps the same ref object between renders. You read and update the value through its current property. For a DOM ref, start with null because the element does not exist until React commits it to the page.

---

## 2. Focus an element in response to an action

The common DOM-ref workflow is: create a ref, attach it to a DOM element, and use the node in an event handler:

~~~jsx
import { useRef } from "react";

export default function SearchControls() {
  const searchInputRef = useRef(null);

  function handleFocusSearch() {
    searchInputRef.current?.focus();
  }

  return (
    <section>
      <label>
        Search products
        <input ref={searchInputRef} type="search" />
      </label>
      <button type="button" onClick={handleFocusSearch}>
        Focus search
      </button>
    </section>
  );
}
~~~

After React has committed the input to the DOM, it puts the input node in searchInputRef.current. The click handler can then call the browser's focus method. The optional chaining is useful when the element might not currently be mounted; it avoids calling a method on null.

Use focus deliberately. A clear user action, such as choosing "Edit" and then focusing the first field, is a predictable reason to move focus. Do not steal focus whenever a component renders. Keep a visible focus indicator so keyboard users can see where they are.

If an element is mounted only after a state update, its ref is null until React commits that render. Do not try to focus it immediately in the same render. Use an event flow where the element already exists, or use an Effect after it mounts. Chapter 009 covers Effects and when to run work after a render.

---

## 3. Use refs for scrolling and other browser actions

A ref can provide access to other browser APIs on a DOM node. For example, a page can scroll to a details section after the user selects a button:

~~~jsx
import { useRef } from "react";

function ProductPage() {
  const detailsRef = useRef(null);

  function handleShowDetails() {
    detailsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <main>
      <button type="button" onClick={handleShowDetails}>
        View product details
      </button>

      <section ref={detailsRef} aria-labelledby="details-heading">
        <h2 id="details-heading">Product details</h2>
        <p>Specifications and care instructions...</p>
      </section>
    </main>
  );
}
~~~

Other reasonable DOM-ref use cases include selecting text, measuring an element, or connecting a browser-only library to a specific element. These are targeted imperative tasks: React still renders the page, and the ref gives the handler access to a node for the one operation React does not express as ordinary JSX.

For a list with a fixed small number of known elements, separate refs can be enough. For a dynamic list, do not call useRef inside map. If you truly need to access each rendered node, use callback refs and store the nodes by stable item ID in a Map. Most lists do not need this: use data and state for selection, and let the browser manage normal keyboard focus order.

---

## 4. Store non-visual values in refs

Refs are not limited to DOM nodes. They can hold mutable information that an event handler needs later but that does not belong in the rendered output. For example, a timeout ID can be stored so a later handler can cancel it:

~~~jsx
import { useRef } from "react";

function ReminderButton() {
  const timeoutIdRef = useRef(null);

  function handleSchedule() {
    window.clearTimeout(timeoutIdRef.current);
    timeoutIdRef.current = window.setTimeout(() => {
      window.alert("Reminder");
    }, 3000);
  }

  function handleCancel() {
    window.clearTimeout(timeoutIdRef.current);
    timeoutIdRef.current = null;
  }

  return (
    <div>
      <button type="button" onClick={handleSchedule}>
        Schedule reminder
      </button>
      <button type="button" onClick={handleCancel}>
        Cancel reminder
      </button>
    </div>
  );
}
~~~

The timeout ID does not need to appear in the UI, so changing its ref does not need a render. In a real component, also clear pending timers when the component is removed; chapter 009 explains cleanup with Effects. If the interface needs to show whether a reminder is pending, that visible status belongs in state.

Do not read or write ref.current while React is rendering, except for predictable initialization. Read or change it in an event handler or an Effect. Render should stay a pure calculation of the UI from props and state.

---

## 5. Let React own the rendered DOM

React updates the DOM to match your JSX. Use refs for a focused browser action, then let React continue to manage the node. Do not use refs to manually build the page or change content that JSX also controls.

Avoid patterns such as:

~~~jsx
// Avoid using a ref to replace React-rendered content.
ref.current.innerHTML = "<p>New content</p>";
~~~

If the content should change, update state and render the new content in JSX. Directly changing children or removing nodes that React expects to manage can cause the DOM and React's view of it to disagree. Use only operations that do not conflict with React's rendering, such as focus, scrollIntoView, or a measurement read.

A ref to a DOM element does not automatically pass through a custom component. If a parent truly needs access to a child component's DOM node, define that API intentionally. In React 19, a component can receive ref as a prop; in React 18 and earlier, forwardRef is the usual mechanism. Prefer exposing a small action or keeping the ref in the component that owns the element when that is enough.

---

## 6. Common mistakes

- **Using a ref for a value shown in the UI:** changing current does not trigger a render. Use state for visible values.
- **Expecting a DOM ref to exist during rendering:** React fills it after committing the DOM node. It is initially null and becomes null again when the node is removed.
- **Calling focus during render:** this runs at the wrong time and can repeat unexpectedly. Focus from a user event or an Effect for a specific mount or focus-management need.
- **Forgetting conditional elements may be absent:** check current before calling a DOM method if the element can be unmounted.
- **Mutating the DOM React is rendering:** update state and JSX instead of manually replacing or removing rendered children.
- **Creating one Hook call per list item:** Hooks must be called in the same order at the top level. Use callback refs for a dynamic node map only when direct node access is actually needed.
- **Expecting a custom component ref to point inside automatically:** custom components must explicitly expose a ref or a narrower imperative API.
- **Using refs to avoid proper state design:** refs are an escape hatch for non-visual values and browser APIs, not a second hidden state system.

---

## 7. Practice and quick answers

### Practice

Add a "Jump to feedback" button to a long product page.

1. Create a ref initialized to null and attach it to the feedback section.
2. In the button's event handler, call scrollIntoView with smooth scrolling.
3. Add a "Write a review" button that focuses the review text field using another ref.
4. Make sure both refs are read in handlers, not during rendering.
5. If the feedback form is conditionally rendered, wait until it is mounted before trying to focus it.
6. Keep the review text and any validation message in state because they are visible and must update the UI.

### Quick answers

**Does changing ref.current render the component again?**

No. A ref is mutable storage React does not track for rendering. Use state if the displayed UI must change.

**When is a DOM ref populated?**

React assigns the DOM node after it commits the element. It is null before mount and after the node is removed.

**Can I use a ref to control an input?**

Yes, for imperative actions such as focusing or selecting it. If the input's value must stay synchronized with React state, use the controlled input pattern from chapter 005.

**Should I use a ref for every element?**

No. Use refs when you need a browser operation or a non-visual mutable value. JSX and state should handle ordinary rendering.

**When should I use an Effect for a ref?**

Use an Effect when work must happen after a render or when setting up and cleaning up an external system. For a direct response to a click, use the event handler. Chapter 009 explains Effects.

## Key points

- State drives the visible UI; refs retain values without triggering a render.
- Attach DOM refs with the ref attribute and use the node from an event handler or Effect.
- Focus, scroll, and measurement are practical DOM-ref use cases.
- Let React manage the DOM structure declared by JSX.
- Keep refs for targeted imperative work, not as a substitute for state or props.

## Official references

- [Referencing values with refs](https://react.dev/learn/referencing-values-with-refs)
- [Manipulating the DOM with refs](https://react.dev/learn/manipulating-the-dom-with-refs)
- [useRef reference](https://react.dev/reference/react/useRef)
- [Common DOM component props](https://react.dev/reference/react-dom/components/common)
