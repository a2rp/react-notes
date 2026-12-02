# 047 - Store DOM References and Values with useRef

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, JSX, event handlers, state, and Hooks. See [React components](020-react-components.md), [Handling events in React](025-handling-events-in-react.md), [Manage component state with useState](044-react-use-state.md), and [Synchronize with external systems using useEffect](045-react-use-effect.md).<br>
**Core idea:** `useRef` gives a component a stable object whose `current` value can change without causing a render. Attach it to a DOM element when an event needs to focus, scroll, or measure that element.

<hr>

<a href="046-react-use-context.md"><img align="left" src="nav/previous-react-use-ref.svg" alt="&#8592; Previous: Share values with Context using useContext"></a>
<a href="048-react-use-reducer.md"><img align="right" src="nav/next-react-use-reducer.svg" alt="Next: Manage related state with useReducer &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A component sometimes needs a direct handle to a browser element, such as focusing an input after a button click. It may also need to remember a value between renders without showing that value in the interface. `useRef` handles both jobs. In this chapter, you will build an OpenBench check-in form that focuses its name field and remembers the previous check-in for the next submission.

---

## What you will learn

- Create a ref with `useRef` and explain what its `current` property stores.
- Attach a ref to a DOM element and use a browser method from an event handler.
- Keep a non-visual value between renders without triggering a render when it changes.
- Choose between state and a ref based on whether the value affects the visible interface.
- Avoid reading or changing a ref during rendering.

---

## What a ref is

`useRef(initialValue)` returns an object with a `current` property. React keeps the same ref object for later renders of that component. You can change `current` and read it later, including from an event handler.

The `initialValue` is used for the first render. Passing a different argument during a later render does not reset the existing ref.

```jsx
const clickCountRef = useRef(0);

function handleClick() {
  clickCountRef.current += 1;
  console.log(clickCountRef.current);
}
```

The value remains available after the component renders again. Changing `clickCountRef.current` by itself does not ask React to render again. The counter in this small example is suitable only for event logic or debugging. If the click count needs to appear on screen, store it in state instead.

Use an initial value that matches the job:

- Use `useRef(null)` for a DOM element that React will attach after it appears.
- Use `useRef(0)`, `useRef("")`, or another starting value for information your component needs to remember.

Call `useRef` at the top level of a function component, just like other Hooks. Each mounted copy of the component receives its own ref.

---

## State and refs have different jobs

Both state and refs can hold a value between renders, but they update the interface differently.

| Question | State with `useState` | Ref with `useRef` |
| --- | --- | --- |
| Does changing the value request a render? | Yes | No |
| Should the value normally be used to display JSX? | Yes | No |
| Common examples | Form text, selected tab, visible result | DOM node, timeout ID, last submitted value used by an event |
| How do you update it? | Call the state setter | Assign to `.current` |

If changing a value should change what the person sees, use state. If the value is only needed later by an event handler or browser API, a ref may fit. Do not use a ref as a hidden substitute for state when the UI must stay in sync with it.

---

## Use a ref to reach a DOM element

React usually creates and updates the browser DOM from your JSX. A ref is useful when an event needs to call a browser method on a specific element, such as `focus()`, `scrollIntoView()`, or a measurement method.

The basic steps are:

1. Create a ref with `useRef(null)`.
2. Put that ref on a JSX element with `ref={theRef}`.
3. Read `theRef.current` in an event handler and call the needed DOM method.

Before React attaches the element, `current` is `null`. After the input mounts, React assigns its DOM node to `current`. When the element is removed, React clears the ref back to `null`. Use a null check when reading it so the handler stays safe if the element is not available.

---

## Build an accessible check-in form

Replace the contents of `src/App.jsx` in your React practice app with this complete example:

**`src/App.jsx`**

```jsx
import { useRef, useState } from "react";

export default function App() {
  const attendeeInputRef = useRef(null);
  const lastCheckedInRef = useRef("");
  const [attendee, setAttendee] = useState("");
  const [message, setMessage] = useState("No one has checked in yet.");

  function focusAttendeeInput() {
    attendeeInputRef.current?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();

    const name = attendee.trim();

    if (!name) {
      setMessage("Enter a name before checking in.");
      focusAttendeeInput();
      return;
    }

    const previousName = lastCheckedInRef.current;
    lastCheckedInRef.current = name;

    if (previousName) {
      setMessage(`${name} checked in. Previous check-in: ${previousName}.`);
    } else {
      setMessage(`${name} is the first check-in.`);
    }

    setAttendee("");
    focusAttendeeInput();
  }

  return (
    <main>
      <h1>OpenBench check-in</h1>
      <p>Enter an attendee name to add them to today's workshop.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="attendee-name">Attendee name</label>
        <input
          ref={attendeeInputRef}
          id="attendee-name"
          name="attendee"
          type="text"
          autoComplete="name"
          value={attendee}
          onChange={(event) => setAttendee(event.target.value)}
          required
        />
        <button type="submit">Check in</button>
      </form>

      <button type="button" onClick={focusAttendeeInput}>
        Focus the name field
      </button>

      <p role="status">{message}</p>
    </main>
  );
}
```

Start the development server from the project folder if it is not already running:

```bash
npm run dev
```

Open the local address printed in the terminal. Select **Focus the name field** and confirm the cursor moves to the text box. Enter a name and submit. The form clears and returns focus to the input. Submit a second name and the status message will include the previous check-in.

---

## Trace the two refs

`attendeeInputRef` is attached to the input. React puts the browser's input node in `attendeeInputRef.current` after mounting. `focusAttendeeInput` calls the DOM method from a button or submit event. The `?.` operator calls `focus()` only when `current` is not `null`.

`lastCheckedInRef` stores the previous submitted name. It does not render anything by itself. During submission, the handler reads its current value, saves the new name, and calls `setMessage` to update the visible status. The state update causes a render; assigning `lastCheckedInRef.current` does not. This is a useful pattern when an event needs a small piece of memory that is not itself a UI value.

The controlled `attendee` input and the feedback message use state because both affect the rendered interface. The previous check-in is held in a ref because it is only used by the submit handler to produce the next message. This example keeps each value in the right place.

---

## Remember a previous value for an event

The check-in example remembers the previous submitted name, not the previous render of every state value. This event-based approach is often the clearest way to remember a previous action: read the ref in the handler, then update it when that action succeeds.

Use this pattern for information such as the last item submitted or a timer ID that a later handler must cancel. If a previous value must be displayed and updated as part of the interface, model that information with state. A ref update alone cannot refresh visible output.

Effects can also store values after a render commits, but do not read or write `ref.current` during rendering to create derived UI. First ask whether the visible value can be calculated from current props and state or represented directly with state. See [Synchronize with external systems using useEffect](045-react-use-effect.md) for when an Effect is appropriate.

---

## Common mistakes

### Expecting a ref update to change the screen

Changing `.current` does not trigger a render. If a count, message, or field value must update in JSX, use state. In the example, `setMessage` updates the status; saving `lastCheckedInRef.current` only remembers data for the next submission.

### Reading the DOM ref before the node exists

A DOM ref starts as `null`. React fills it after the node mounts. Read it in an event handler or an Effect that runs after mounting, and use a null check when appropriate.

### Reading or writing refs during rendering

Do not use `ref.current` to decide which JSX to return or assign to it in the component body. Rendering should stay predictable. Read and write refs in event handlers or Effects instead. The initial value passed to `useRef` is the normal place to initialize it.

### Using a ref for a visible value

If a value is read by JSX and should change on screen, it belongs in state. A ref can change without a render, leaving the UI stale.

### Using a ref to perform routine UI updates

Prefer state, props, and normal React rendering for changes to the interface. Use a DOM ref as a focused escape hatch for browser operations such as focus, scrolling, or measurement.

---

## When a component owns the DOM element

The example attaches a ref directly to a built-in DOM element such as `<input>`. If a parent needs to reach an element inside a custom component, that component must expose or forward the ref. In React 19, a component can receive `ref` as a prop. Earlier React versions commonly use `forwardRef`; see [Forward refs to React components](040-forwarding-refs-in-react.md) for that component boundary.

---

## Practice

1. Add a **Clear message** button that sets the status back to its starting text. Keep the attendee input focused after the click.
2. Add a **Focus and select name** button. Use the input ref to call `focus()` and `select()` from its click handler.
3. Add a ref that remembers the total number of successful check-ins for use in a `console.log` inside the submit handler. Do not render that ref value. If you want the total visible, store it in state instead.

Check the result by submitting two different names, using the focus controls, and confirming the previous name is correct. Verify that the attendee input and message still update through state.

---

## Quick questions

**What does `useRef` return?**

An object with a `current` property. React preserves that object between renders of the same mounted component.

**Why does changing `.current` not update JSX?**

React does not track ref assignments as state updates, so changing the property does not request a render. Use state for values that should update the interface.

**When can a DOM ref be `null`?**

Before React mounts the element and after React removes it. Check the value before calling a DOM method if the element might not exist.

**Should I use a ref or state for a previous value?**

Use a ref when an event handler needs to remember a value and changing it should not render the UI. Use state when the value should be visible or affect what JSX is returned.

---

## Summary

- `useRef(initialValue)` returns a stable object with a mutable `.current` property.
- Ref values survive renders, but changing `.current` does not trigger a render.
- Attach a ref to a DOM element for specific browser operations such as focusing or scrolling.
- Read or update refs in event handlers or Effects, not during rendering.
- Use state for values that affect visible JSX and refs for values that should persist without driving the interface.

<hr>

<a href="046-react-use-context.md"><img align="left" src="nav/previous-react-use-ref.svg" alt="&#8592; Previous: Share values with Context using useContext"></a>
<a href="048-react-use-reducer.md"><img align="right" src="nav/next-react-use-reducer.svg" alt="Next: Manage related state with useReducer &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
