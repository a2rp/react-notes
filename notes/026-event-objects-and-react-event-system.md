# 026 - Event Objects and React's Event System

> **Level:** Beginner to intermediate - **Stage:** Events and forms - **Prerequisites:** Topics 014-025
>
> **Core idea:** React passes an event object to an event handler. Its React-facing properties tell you what happened, which element handled it, and whether the browser action or event propagation should continue. Read fields from the appropriate event type, and copy values you need before asynchronous work.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain what the event object represents in a React handler.
- Read the event target, current target, type, phase, and default-prevention state.
- Distinguish React's event object from its underlying browser event.
- Read keyboard, pointer, focus, form, clipboard, drag, and wheel event data.
- Use `preventDefault()` and `stopPropagation()` for their separate purposes.
- Capture event values safely before awaiting asynchronous work.
- Explain why persist() is unnecessary in React DOM applications.
- Type common React event handlers in TypeScript.
- Avoid relying on React's internal event delegation or native-event mappings.

---

## Prerequisites

Read [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md) first. You should know how to pass functions to JSX event props, update state in response to interactions, and pass callbacks through component props.

This chapter focuses on the event object a handler receives. Topic 027 goes deeper into propagation and browser default actions. Topics 028-030 cover form controls and submission.

---

## Theory notes

### What the event object represents

When a React event handler runs, React passes it an event object that describes the interaction. It is often named event or shortened to e.

~~~jsx
function InspectButton() {
  function handleClick(event) {
    console.log(event.type);
    console.log(event.currentTarget);
  }

  return <button onClick={handleClick}>Inspect click</button>;
}
~~~

The object has the familiar shape of a browser event and includes information such as the event type, the element involved, keyboard keys, pointer coordinates, and whether a default action has been prevented. React's event object is sometimes called a synthetic event. React documents it as a React event object that normalizes browser differences for the values React exposes.

You do not need to declare a parameter if the handler does not use event information:

~~~jsx
function RefreshButton({ onRefresh }) {
  return <button onClick={onRefresh}>Refresh</button>;
}
~~~

When the handler needs event data, accept the parameter explicitly:

~~~jsx
function SearchInput() {
  function handleChange(event) {
    console.log(event.currentTarget.value);
  }

  return <input onChange={handleChange} />;
}
~~~

React passes the event object to the handler. Do not try to read a global variable named event. It is not a reliable way to get the event and is not part of the component API.

### target and `currentTarget` answer different questions

`event.target` is the element where the interaction originated. `event.currentTarget` is the element whose handler is currently running.

~~~jsx
function Panel() {
  function handleClick(event) {
    console.log("Origin:", event.target);
    console.log("Handler attached to:", event.currentTarget);
  }

  return (
    <section onClick={handleClick}>
      <button type="button">
        <span>Open details</span>
      </button>
    </section>
  );
}
~~~

If the user clicks the nested span, target refers to the clicked descendant, while `currentTarget` refers to the section whose `onClick` is running. If the click bubbles through more than one handler, `currentTarget` changes for each handler.

Use `currentTarget` when the handler needs the element it owns. This is useful for delegated handlers on lists, forms, and containers:

~~~jsx
function SearchInput() {
  function handleChange(event) {
    const input = event.currentTarget;
    console.log(input.value);
  }

  return <input onChange={handleChange} />;
}
~~~

Prefer a specific control's handler when practical. If a parent intentionally handles events from descendants, inspect target carefully and use a semantic marker such as data-item-id rather than assuming the clicked descendant is always the same element:

~~~jsx
function ItemList({ items, onSelect }) {
  function handleClick(event) {
    const origin = event.target;
    if (!(origin instanceof Element)) return;

    const button = origin.closest("button[data-item-id]");
    if (!button || !event.currentTarget.contains(button)) return;

    onSelect(button.dataset.itemId);
  }

  return (
    <ul onClick={handleClick}>
      {items.map(item => (
        <li key={item.id}>
          <button type="button" data-item-id={item.id}>
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
~~~

In TypeScript, target is more general than a button. Check or narrow the value before reading element-specific properties. Do not cast it to a button just because the handler is near a button.

### Common event properties

React event objects expose these commonly useful properties. Their values are meaningful while the handler is running.

| Property | What it tells you | Typical use |
| --- | --- | --- |
| type | The React event type, such as click, submit, or keydown | Logging or shared diagnostic helpers |
| target | The original event target | Identify which descendant originated a bubbled event |
| `currentTarget` | The element whose React handler is running | Read a form, input, or button that owns the handler |
| bubbles | Whether this event bubbles through the event path | Understand whether ancestors can observe it |
| cancelable | Whether the browser's default action can be cancelled | Decide whether `preventDefault()` can have an effect |
| `defaultPrevented` | Whether a handler has prevented the default action | Coordinate handlers that share an event |
| `eventPhase` | The event's current propagation phase | Diagnose capture, target, or bubble ordering |
| timeStamp | A timestamp associated with the event | Diagnostics, with care about browser timestamp origins |
| `isTrusted` | Whether the browser reports that the event came from a user agent action | Diagnostics, not a security boundary |
| nativeEvent | The underlying browser event | Interoperation when a browser API requires it |

The standard phase values are 0 for none, 1 for capture, 2 for target, and 3 for bubble. A handler usually does not need to branch on `eventPhase`; phase-specific React props such as `onClickCapture` and `onClick` express intent more clearly.

Do not use `isTrusted` to authorize a sensitive action. It is a browser event property, not authentication or a substitute for server-side permission checks. Programmatically dispatched events may be untrusted even when application code intentionally uses them in tests.

### The React event and the native browser event

The React-facing object is the one your JSX handler should normally use:

~~~jsx
function Link({ href, onNavigate, children }) {
  function handleClick(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    onNavigate(href);
  }

  return (
    <a href={href} onClick={handleClick}>
      {children}
    </a>
  );
}
~~~

`event.nativeEvent` exposes the underlying DOM event. Use it only when an integration genuinely needs a browser-specific event object or a field not available on React's event:

~~~jsx
function NativeEventDetails() {
  function handleClick(event) {
    console.log("React type:", event.type);
    console.log("Browser type:", event.nativeEvent.type);
  }

  return <button onClick={handleClick}>Compare event types</button>;
}
~~~

React's event type and the native event type are not guaranteed to match. For example, React's `onMouseLeave` event can wrap a native mouseout event. The specific mapping is an implementation detail and may change. Write application logic against the React event prop and its documented fields, not a guessed native mapping.

React also describes `currentTarget`, `eventPhase`, target, and type in terms of the handler React is invoking. These values may not be identical to the corresponding fields on `event.nativeEvent`, because React can manage event handlers through its own event system.

Most application handlers should never need nativeEvent. If you do use it, isolate that code at the browser integration boundary and avoid depending on internal delegation details.

### Event properties depend on the event type

The base event object contains general event information. Specialized event objects add fields for a particular kind of interaction. Read a field from the matching event instead of assuming every event has every field.

#### Keyboard events

Keyboard handlers expose values such as key, code, modifier keys, and repeat.

~~~jsx
function CommandField({ onSave }) {
  function handleKeyDown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      onSave();
    }
  }

  return <input onKeyDown={handleKeyDown} aria-label="Document title" />;
}
~~~

- key describes the interpreted key value after keyboard layout and modifiers, such as Enter or a.
- code identifies a physical key position, such as KeyA. It can help with game controls, but may not match the character the user sees.
- ctrlKey, metaKey, altKey, and shiftKey report modifier state.
- repeat is true when a key is held and repeated by the operating system.

For text input, prefer an input's `onChange` and its value. Keyboard events do not cover paste, speech input, handwriting input, or other ways text can change.

#### Mouse and pointer events

Mouse events expose button state, coordinates, and modifier keys. For example, button identifies the button involved in a mouse event, while buttons is a bitmask of all buttons currently held. They are not interchangeable.

Pointer events add pointer identity and input-device information:

- `pointerId` identifies the active pointer.
- `pointerType` can be mouse, pen, or touch.
- isPrimary indicates whether this is the primary pointer for that pointer type.
- pressure, tiltX, tiltY, width, and height can describe pen or touch contact.

Pointer events are useful when an interaction should work across mouse, pen, and touch. Choose an event such as `onPointerDown`, `onPointerMove`, or `onPointerUp` based on the interaction. For ordinary activation, a native button with `onClick` remains the right default because it supports keyboard activation too.

~~~jsx
import { useState } from "react";

function PointerReadout() {
  const [position, setPosition] = useState(null);

  function handlePointerMove(event) {
    setPosition({
      x: event.clientX,
      y: event.clientY,
      device: event.pointerType
    });
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      style={{ minHeight: 120, border: "1px solid currentColor" }}
    >
      {position
        ? "Pointer: " + position.x + ", " + position.y + " (" + position.device + ")"
        : "Move a pointer here"}
    </div>
  );
}
~~~

Coordinates are measured in different coordinate spaces. `clientX` and `clientY` are relative to the viewport; `pageX` and `pageY` include document scrolling; `screenX` and `screenY` are relative to the screen. Choose the coordinate space that matches the task.

#### Focus events

Focus events expose `relatedTarget`, the other element involved in a focus transition when the browser provides one. In a parent `onBlur`, focus may have moved from one child to another without leaving the whole group.

~~~jsx
function ProfileFields() {
  function handleBlur(event) {
    const nextFocusedElement = event.relatedTarget;
    const focusStayedInside = event.currentTarget.contains(nextFocusedElement);

    if (!focusStayedInside) {
      console.log("Focus left the profile fields");
    }
  }

  return (
    <div onBlur={handleBlur}>
      <label>
        Name
        <input name="name" />
      </label>
      <label>
        Email
        <input name="email" type="email" />
      </label>
    </div>
  );
}
~~~

`relatedTarget` can be null, for example when the next focus target is unavailable or outside the document. Guard before calling methods on it. In this example, contains(null) is safe and returns false.

React focus events bubble, which lets a parent observe focus entering or leaving a group. Topic 097 covers accessible focus behavior and semantic controls.

#### Input and form events

For a text input, read `event.currentTarget`.value in its `onChange` handler. React's `onChange` is designed to report edits as they happen, rather than only behaving like the browser's native change event that may wait until a value is committed.

For a form, `event.currentTarget` is the form element. Construct `FormData` from it while the handler is running:

~~~jsx
function ContactForm({ onSubmitContact }) {
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    onSubmitContact(values);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name
        <input name="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <button type="submit">Send</button>
    </form>
  );
}
~~~

Only successful form controls with names are included in `FormData`. Disabled controls and unchecked checkboxes are not submitted. Form validation and control behavior are covered in topics 028-030.

#### Clipboard and drag events

Clipboard events can expose `clipboardData`; drag events can expose `dataTransfer`. These browser objects have their own rules and permission constraints. For example, clipboard access is normally tied to a user gesture or browser permission, and a drop target often needs to cancel dragover's default behavior before the browser accepts a drop.

~~~jsx
function TextDropTarget({ onTextDrop }) {
  function handleDragOver(event) {
    event.preventDefault();
  }

  function handleDrop(event) {
    event.preventDefault();
    const text = event.dataTransfer.getData("text/plain");
    onTextDrop(text);
  }

  return (
    <div onDragOver={handleDragOver} onDrop={handleDrop}>
      Drop text here
    </div>
  );
}
~~~

Avoid reading clipboard or drag data after the browser's event window has passed. If the interaction starts work that needs the data later, copy the required string or file references synchronously and pass those values to the asynchronous operation.

#### Wheel and touch data

Wheel events expose deltaX, deltaY, deltaZ, and `deltaMode`. The delta unit may be pixels, lines, or pages, so do not assume a fixed pixel value without checking `deltaMode`.

Touch events expose lists such as touches, targetTouches, and changedTouches. Prefer pointer events for new interactions that should unify mouse, pen, and touch, unless a specific touch API is required. Browser scrolling and gesture behavior can be affected by CSS such as touch-action; do not cancel touch events without a clear reason.

### Methods that affect the interaction

React event objects provide familiar methods. Two methods are commonly confused:

- `preventDefault()` requests cancellation of the browser's default action when the event is cancelable. It does not stop the event from reaching ancestor handlers.
- `stopPropagation()` stops the event from continuing through the React event propagation path. It does not cancel a browser default action such as navigation or form submission.

~~~jsx
function SearchForm({ onSearch }) {
  function handleSubmit(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("query");
    onSearch(String(query ?? ""));
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="query" />
      <button type="submit">Search</button>
    </form>
  );
}
~~~

Call `preventDefault()` synchronously in the handler, before starting asynchronous work. Calling it after an await is too late to reliably cancel the browser's action.

Other useful methods and flags include:

- `isDefaultPrevented()` reports whether React has recorded a call to `preventDefault()`.
- `isPropagationStopped()` reports whether React has recorded a call to `stopPropagation()`.
- `defaultPrevented` is the standard property indicating that the default action has been cancelled.

Use these for coordination or debugging, not as a replacement for a clear component contract. A child and parent should usually communicate through explicit callback props rather than make behavior depend on hidden propagation.

### Capture and propagation

For a bubbling event, React invokes handlers along the event path. A handler prop ending in Capture, such as `onClickCapture`, runs during the capture phase before the target's bubbling handler. A normal `onClick` runs at the target and then as the event bubbles through ancestors.

~~~jsx
function EventOrderExample() {
  return (
    <div
      onClickCapture={() => console.log("parent capture")}
      onClick={() => console.log("parent bubble")}
    >
      <button
        type="button"
        onClickCapture={() => console.log("button capture")}
        onClick={() => console.log("button bubble")}
      >
        Click
      </button>
    </div>
  );
}
~~~

For this bubbling click, the order is parent capture, button capture, button bubble, then parent bubble. If a target handler stops propagation, ancestor bubbling handlers do not run, but a capture handler that already ran cannot be undone.

Not every event behaves identically. React documents `onScroll` as not bubbling. `onMouseEnter` and `onMouseLeave` also have special propagation behavior and do not have capture props. Check the event reference for the exact event when propagation matters.

React's internal use of delegated listeners is an implementation detail. Attach handlers through React props and do not depend on a particular root listener, event plugin, or exact ordering relative to unrelated native listeners.

### Use event values safely with asynchronous work

Read event fields and copy the values you need before await. In particular, `currentTarget` is tied to the handler currently running and should not be expected to remain available later.

~~~jsx
import { useState } from "react";

function SaveForm({ save }) {
  const [status, setStatus] = useState("idle");

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "");

    setStatus("saving");

    try {
      await save({ title });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Title
        <input name="title" required />
      </label>
      <button type="submit" disabled={status === "saving"}>
        {status === "saving" ? "Saving..." : "Save"}
      </button>
      <p role="status">
        {status === "saved" ? "Saved." : status === "error" ? "Could not save." : ""}
      </p>
    </form>
  );
}
~~~

The example copies the form data and title before awaiting save. The asynchronous code uses those copied values and React state, not the event object.

The exact event object may remain accessible in some cases, but relying on it after the handler returns is unnecessary and can make code fragile. Copy primitive values, DOM references, or browser data you need at the start of the handler.

### persist() and event pooling

In React DOM, event.persist() is not needed. The current React DOM documentation says this method is not used. Older React web releases pooled event objects, which made persist() relevant to code that retained an event. Modern React DOM code should simply capture the needed values synchronously.

~~~jsx
function handleChange(event) {
  const value = event.currentTarget.value;

  setTimeout(() => {
    console.log(value);
  }, 100);
}
~~~

Avoid cargo-cult code like event.persist() in a React DOM handler. React Native has different event guidance, so follow the documentation for the platform you are using.

### Design callbacks around application data

A DOM event belongs to the element handler. A callback prop should usually describe the application action and pass only the data its parent needs.

~~~jsx
function DeleteButton({ itemId, onDelete }) {
  function handleClick(event) {
    event.stopPropagation();
    onDelete(itemId);
  }

  return (
    <button type="button" onClick={handleClick}>
      Delete
    </button>
  );
}
~~~

The child uses the event to control the button interaction and passes itemId to its parent. The parent does not need to know which DOM node was clicked or how propagation was handled. If a parent genuinely needs event details, make that part of the callback contract explicit.

### Type event handlers in TypeScript

React's type definitions provide event types with a generic element parameter. For example, a button click handler can be typed as `MouseEvent<HTMLButtonElement>`. The JSX attribute often infers the type automatically:

~~~tsx
import type { MouseEvent } from "react";

function SaveButton() {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.disabled = true;
  }

  return <button onClick={handleClick}>Save</button>;
}
~~~

You can import a type if you prefer not to use the React namespace:

~~~tsx
import type { MouseEvent } from "react";

function SaveButton() {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    console.log(event.currentTarget.name);
  }

  return <button name="save" onClick={handleClick}>Save</button>;
}
~~~

Common handler types include:

| React event type | Typical JSX prop |
| --- | --- |
| `React.MouseEvent<HTMLButtonElement>` | `onClick` on a button |
| `React.PointerEvent<HTMLDivElement>` | `onPointerMove` on a div |
| `React.KeyboardEvent<HTMLInputElement>` | `onKeyDown` on an input |
| `React.ChangeEvent<HTMLInputElement>` | `onChange` on an input |
| `React.FormEvent<HTMLFormElement>` | `onSubmit` on a form |
| `React.FocusEvent<HTMLDivElement>` | `onBlur` on a div |

The element generic describes `currentTarget`. The target may be a nested element, so narrow it before using element-specific properties. Prefer letting JSX infer the type unless an explicit type improves a reusable function's contract.

Avoid the global DOM type MouseEvent when you mean React's handler event. They describe related but distinct interfaces. Import React's event type or qualify it through the React namespace.

---

## Example walkthrough

### Inspect a delegated list interaction

This list attaches one handler to the ul. The event's target may be the button or a nested span, while `currentTarget` stays the list for the list's handler.

~~~jsx
function ActionList({ actions, onRun }) {
  function handleClick(event) {
    const origin = event.target;
    if (!(origin instanceof Element)) return;

    const trigger = origin.closest("button[data-action]");

    if (!trigger || !event.currentTarget.contains(trigger)) {
      return;
    }

    const action = trigger.dataset.action;
    onRun(action);
  }

  return (
    <ul onClick={handleClick}>
      {actions.map(action => (
        <li key={action.id}>
          <button type="button" data-action={action.id}>
            <span>{action.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
~~~

The containment check prevents the handler from acting on a matching button outside this list if the DOM structure changes. In a typical small list, individual button handlers may be simpler. Delegation is a deliberate design choice, not a requirement to save a few handler functions.

### Use keyboard values without breaking normal typing

This example implements a shortcut on a focused editor. It checks both the key and modifier, prevents browser behavior only when the shortcut is recognized, and leaves ordinary typing alone.

~~~jsx
function Editor({ onSave }) {
  function handleKeyDown(event) {
    const isSaveShortcut =
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "s";

    if (!isSaveShortcut) return;

    event.preventDefault();
    onSave();
  }

  return (
    <textarea
      aria-label="Document text"
      onKeyDown={handleKeyDown}
      rows={8}
    />
  );
}
~~~

Use key for the character or named key meaning. Use code only when physical key location is the actual requirement. Do not implement ordinary text editing by rebuilding input text from keydown events; input events cover more input methods.

### Read a form before asynchronous submission

The handler prevents navigation immediately, captures the form fields, and then passes plain data to the async operation:

~~~jsx
import { useState } from "react";

function InviteForm({ sendInvite }) {
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();

    if (!email) {
      setMessage("Enter an email address.");
      return;
    }

    setMessage("Sending invitation...");

    try {
      await sendInvite({ email });
      setMessage("Invitation sent.");
    } catch {
      setMessage("The invitation could not be sent.");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <button type="submit">Invite</button>
      <p role="status">{message}</p>
    </form>
  );
}
~~~

The event is used synchronously. The async function receives a plain object and does not depend on `event.currentTarget` after the first suspension point.

---

## Common mistakes and debugging

### Reading target when you mean the handler element

**Problem:** A parent handler reads `event.target`.value, but the user clicked a nested element or the event bubbled from a child.

**Fix:** Use `event.currentTarget` for the element whose handler is running. If the handler needs a descendant, locate it explicitly and verify that it belongs to the current element.

### Assuming target is a specific element

**Problem:** A handler treats `event.target` as a button even though clicks can originate on nested spans, SVG icons, or other descendants.

**Fix:** Narrow the target, use closest() for an intentional delegated pattern, or attach the handler directly to the intended element.

### Reading `currentTarget` after an await

**Problem:** The handler awaits a request and later reads `event.currentTarget`.value.

**Fix:** Copy the input value, form data, or DOM reference before the first await. Pass plain data into the asynchronous operation.

### Assuming the native event type matches React's prop

**Problem:** Code branches on `event.nativeEvent`.type as if it were guaranteed to equal `event.type`.

**Fix:** Use the React-facing `event.type` or the specific handler prop. React can map a handler to a different underlying native event.

### Using event.persist() in React DOM

**Problem:** Code calls persist() to make the React event usable in a timer.

**Fix:** In React DOM it is not needed. Copy the value required by the timer. Check platform-specific guidance if the code runs in React Native.

### Calling `preventDefault()` after asynchronous work

**Problem:** The handler awaits first and then tries to cancel a browser action.

**Fix:** Call `preventDefault()` synchronously before starting asynchronous work. It only affects a cancelable default action.

### Confusing cancellation with propagation

**Problem:** A form reloads even though propagation was stopped, or a parent handler still runs after a default action was prevented.

**Fix:** `preventDefault()` controls the browser default. `stopPropagation()` controls event propagation. Choose the one that matches the behavior you want.

### Treating `isTrusted` as a security check

**Problem:** Application permissions depend on whether the event appears trusted.

**Fix:** Use application authentication and authorization. `isTrusted` is useful for diagnostics and browser behavior analysis, not security.

### Depending on event delegation internals

**Problem:** Code assumes React attaches a listener to a particular root element or that native and React listeners always run in a certain order.

**Fix:** Use JSX event props and public event fields. Treat React's internal listener strategy as an implementation detail.

### Reading text from keyboard events

**Problem:** An input's value is reconstructed from keydown events.

**Fix:** Read `currentTarget`.value from `onChange`. Text can arrive through paste, voice input, IME composition, mobile keyboards, and accessibility tools.

### Using mouse-only event data for touch and pen

**Problem:** A drawing or drag interaction only listens for mouse events and fails for other input devices.

**Fix:** Use pointer events when the interaction should support mouse, pen, and touch. Keep ordinary button activation on `onClick`.

### Forgetting modifier-key behavior

**Problem:** A custom link intercepts every click, including Ctrl-click or Command-click intended to open a new tab.

**Fix:** Preserve normal browser behaviors unless the application intentionally replaces them. Check relevant modifier keys and mouse buttons before intercepting navigation.

### Logging the event long after it occurred

**Problem:** A delayed console statement shows incomplete or confusing event values.

**Fix:** Log specific properties during the handler or copy them into a plain object first. Browser developer tools may display objects lazily, after their state has changed.

---

## Q&A review

### 1. What is the event object?

It is the object React passes to a handler with details about the interaction and methods for controlling default behavior and propagation.

### 2. What is `event.target`?

It is the element where the event originated. It may be a descendant of the element whose handler is running.

### 3. What is `event.currentTarget`?

It is the element whose handler is currently running. Use it to read the form or control that owns that handler.

### 4. Why can target and `currentTarget` differ?

Events can bubble. A click may originate on a nested span and then reach a handler on an ancestor.

### 5. What does `event.type` contain?

The React event type associated with the handler, such as click, submit, or keydown.

### 6. What is `event.nativeEvent`?

It is the underlying browser DOM event. Most components should use the React event object instead.

### 7. Does a React event's type always match `nativeEvent.type`?

No. React may map a JSX event to a different native event. The specific mapping is not a public contract.

### 8. What does `preventDefault()` do?

It cancels a cancelable browser default action, such as form navigation. It does not stop ancestor handlers.

### 9. What does `stopPropagation()` do?

It stops the event from continuing through the React propagation path. It does not cancel a browser default action.

### 10. What is `defaultPrevented`?

It indicates whether the default action has been prevented.

### 11. What do `isDefaultPrevented()` and `isPropagationStopped()` report?

They report whether React's event methods recorded the corresponding cancellation or propagation stop.

### 12. What does `eventPhase` mean?

It indicates whether event dispatch is in capture, target, or bubble phase. Capture props usually express handler intent more clearly.

### 13. Can `currentTarget` still be used after await?

Do not rely on that. Copy the needed input value, `FormData`, or element reference before awaiting.

### 14. Should React DOM code call event.persist()?

No. The current React DOM API does not use it. Capture the values needed by later work.

### 15. How do I read an input's current text?

Use `event.currentTarget`.value in its `onChange` handler.

### 16. Should text be read with `onKeyDown`?

Usually no. Input change events cover typing plus paste, IME, voice input, and other editing methods.

### 17. What is the difference between keyboard key and code?

key describes the interpreted key value. code describes its physical keyboard position.

### 18. When should I use pointer events?

Use them when an interaction should handle mouse, pen, and touch through one event family. Use a native button with `onClick` for standard activation.

### 19. Is `isTrusted` a way to secure an action?

No. It is not an authorization boundary. Sensitive actions require application and server-side permission checks.

### 20. Should every event handler accept an event parameter?

No. Only declare and use it when the handler needs event information.

### 21. Should a child pass the whole event object to its parent?

Usually not. Prefer a callback that passes the application data the parent needs, such as an item ID.

### 22. Does `onScroll` bubble like `onClick`?

No. React documents `onScroll` as not bubbling, so attach it to the element whose scrolling you want to observe.

---

## Practice task

Build an event inspector panel that displays interaction details for a small set of controls.

1. Add a text input that displays its current value using `onChange` and `currentTarget`.
2. Add a button that reports type, target, and `currentTarget`.
3. Add a nested button and span inside a parent click handler. Click each part and compare target with `currentTarget`.
4. Add a form that prevents navigation, reads values from `FormData`, and displays the submitted result.
5. Add a keyboard shortcut that checks key and a modifier and prevents the default only when the shortcut matches.
6. Add a pointer area that displays client coordinates and `pointerType`.
7. Add a focus group that reports when focus leaves the group by checking `relatedTarget`.
8. Add a capture handler and a bubbling handler, then record the execution order.
9. Start an asynchronous operation from the form and verify that the handler uses copied values rather than reading the event after await.
10. Confirm that a child action communicates with its parent through a clear callback argument.

The task is complete when each event field is read from the correct event, target and `currentTarget` are distinguished, default behavior and propagation are controlled separately, and asynchronous work uses copied data.

---

## Related topics

- [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md)
- [027 - Event Propagation, Default Actions, and Cancellation](027-event-propagation-and-default-actions.md)
- [028 - Controlled Form Elements](028-controlled-form-elements.md)
- [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md)
- [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md)
- [037 - State with `useState`](037-state-with-usestate.md)
- [038 - State as a Render Snapshot](038-state-as-a-render-snapshot.md)
- [052 - Effects with useEffect, useLayoutEffect, and useInsertionEffect](052-effect-hooks-and-synchronization.md)
- [097 - Semantic HTML and Accessible React Components](097-semantic-html-and-accessible-components.md)

---

## Official references

- [React: Common Components and Event Props](https://react.dev/reference/react-dom/components/common)
- [React: Responding to Events](https://react.dev/learn/responding-to-events)
- [React: Adding Interactivity](https://react.dev/learn/adding-interactivity)
- [React TypeScript Guide](https://react.dev/learn/typescript)
