# 025 - Event Handlers and User Interactions

> **Level:** Beginner - **Stage:** Events and forms - **Prerequisites:** Topics 014-024
>
> **Core idea:** A React event handler is a function that runs in response to a user interaction. Pass the function to the appropriate JSX event prop, let the handler describe what the user requested, and update React state so the next render reflects that action.

## Learning objectives

By the end of this chapter, you should be able to:

- Attach event handlers to the correct JSX elements.
- Pass a handler function without accidentally calling it during render.
- Choose between a named handler and a short inline function.
- Pass arguments to a handler without executing it early.
- Define component-level callbacks and pass them through props.
- Use React state to make an interaction update the visible UI.
- Handle click, input, checkbox, and form submission interactions.
- Explain the difference between stopping propagation and preventing default behavior.
- Understand how bubbling and capture affect parent and child handlers.
- Choose semantic HTML elements that provide correct keyboard and accessibility behavior.
- Keep user-triggered side effects in handlers and external synchronization in Effects.
- Diagnose common event bugs such as immediate execution, duplicate parent actions, and stale state assumptions.

---

## Prerequisites

Read topics 014-024 first. You should understand props, state, component composition, conditional rendering, forms, pure rendering, state ownership, and component identity.

This chapter introduces the handler pattern and user interaction flow. Topic 026 examines React event objects in more detail, and topic 027 expands on propagation and browser default actions. Topics 028-036 cover input controls, forms, validation, and browser interactions. Topics 037-043 cover state updates and snapshots in depth.

---

## Theory notes

### An event handler is a function for a user action

An event is something that happens in the interface, such as a click, key press, form submission, focus change, or input edit. An event handler is the function React calls when the event occurs.

Define the function and pass it to the JSX event prop:

~~~jsx
function SaveButton() {
  function handleClick() {
    console.log("Save was requested");
  }

  return (
    <button type="button" onClick={handleClick}>
      Save
    </button>
  );
}
~~~

React event props use camel case, such as `onClick`, `onChange`, and `onSubmit`. The value is a function. The function runs after the browser reports the corresponding user event.

Handlers are commonly named `handle` plus the event or action, such as `handleClick`, `handleChange`, `handleSubmit`, or `handleDelete`. This is a convention for internal function names. A custom component callback prop often uses an `on` name, such as `onSave` or `onDelete`.

### Pass a function instead of calling it

These two expressions mean different things:

~~~jsx
<button onClick={handleSave}>Save</button>
~~~

This passes the `handleSave` function to React. It runs when the user clicks.

~~~jsx
<button onClick={handleSave()}>Save</button>
~~~

This calls `handleSave` immediately while React is rendering, then passes its return value to `onClick`. It does not wait for a click. If the function updates state, the render may repeatedly trigger another update; if it returns nothing, the button has no handler.

The same rule applies to inline expressions. Wrap the work in a function to delay it until the event:

~~~jsx
// Runs after a click.
<button onClick={() => alert("Saved")}>
  Save
</button>

// Runs immediately during render.
<button onClick={alert("Saved")}>
  Save
</button>
~~~

When the handler is very short, an inline arrow function can be clear. Use a named function when the logic has several steps, needs a meaningful name, or is easier to test or review separately.

### Pass arguments with a wrapper function

When an action needs an item ID or another argument, create a function that calls the handler after the event:

~~~jsx
function DeleteButton({ itemId, onDelete }) {
  return (
    <button
      type="button"
      onClick={() => onDelete(itemId)}
    >
      Delete
    </button>
  );
}
~~~

`onClick={() => onDelete(itemId)}` passes a function. That function calls `onDelete` with the current `itemId` after the click. Writing `onClick={onDelete(itemId)}` would call it immediately during rendering.

For a more involved action, define a handler in the component and pass the necessary data through its closure:

~~~jsx
function ProductRow({ product, onAddToCart }) {
  function handleAddClick() {
    onAddToCart(product.id);
  }

  return (
    <button type="button" onClick={handleAddClick}>
      Add {product.name} to cart
    </button>
  );
}
~~~

The function is created during rendering, but its body runs only after the event. It reads the props from the render that created it. State and props inside a handler are snapshots from that render; topic 038 explains this behavior in detail.

### Use state to make the interaction visible

An event handler can request a state update. React then renders the component with the new state:

~~~jsx
import { useState } from "react";

function LikeButton() {
  const [liked, setLiked] = useState(false);

  function handleClick() {
    setLiked(!liked);
  }

  return (
    <button
      type="button"
      aria-pressed={liked}
      onClick={handleClick}
    >
      {liked ? "Liked" : "Like"}
    </button>
  );
}
~~~

The handler does not directly edit the text or the DOM. It changes the state that describes whether the item is liked. The next render uses that state to choose the label and accessible pressed state.

If one handler queues multiple updates based on previous values, use updater functions so each calculation receives the latest queued value:

~~~jsx
function addThree(setCount) {
  setCount(count => count + 1);
  setCount(count => count + 1);
  setCount(count => count + 1);
}
~~~

This example shows why updater functions are useful for multiple updates within one event. The current render's `count` variable does not change just because a setter was called. Topics 038-039 explain snapshots, queues, and batching.

### Pass event handlers through component props

React event props on built-in elements, such as `onClick`, are handled by React. On a custom component, the same name is simply a prop that the component may choose to pass to a built-in element:

~~~jsx
function Button({ onClick, children, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function VideoToolbar({ videoTitle, playVideo }) {
  function handlePlay() {
    playVideo(videoTitle);
  }

  return (
    <Button onClick={handlePlay}>
      Play {videoTitle}
    </Button>
  );
}
~~~

`VideoToolbar` chooses what the action means. `Button` provides consistent native button behavior and forwards the callback. This separation lets different callers reuse the same button with different actions.

Custom callbacks can have names that describe application meaning, such as `onSave`, `onSelect`, or `onValueChange`. They do not need to match a browser event name. The custom component decides when to call them and what data to pass. Topic 022 covers the contract for callback props.

If a callback is optional, check that it exists before calling it:

~~~jsx
function DismissButton({ onDismiss }) {
  return (
    <button
      type="button"
      onClick={() => onDismiss?.()}
    >
      Dismiss
    </button>
  );
}
~~~

An alternative is to supply a default no-op callback, but optional chaining makes the optional contract visible. Do not make required actions optional if the component cannot behave correctly without them.

### Handle input changes with controlled state

For a controlled text input, the state value is passed as `value` and the `onChange` handler updates that state:

~~~jsx
import { useState } from "react";

function NameForm() {
  const [name, setName] = useState("");

  function handleNameChange(event) {
    setName(event.target.value);
  }

  return (
    <label>
      Name
      <input value={name} onChange={handleNameChange} />
    </label>
  );
}
~~~

The handler reads the edited value from the input and asks React to store it. The next render supplies that value back to the input. For a checkbox, use `checked` and read `event.target.checked`; its value is a boolean.

Use the event that describes the user's action. For ordinary text entry, `onChange` is usually the right event. A keyboard event such as `onKeyDown` is for keyboard-specific behavior, not a replacement for tracking text edits. Topics 027-029 cover controlled inputs, text areas, selects, and checkboxes.

### Handle form submission on the form

Listen for `onSubmit` on the `<form>` so submission works through the submit button and the keyboard:

~~~jsx
function SignUpForm({ onCreateAccount }) {
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    onCreateAccount({ email });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <button type="submit">Create account</button>
    </form>
  );
}
~~~

The browser's default form submission may navigate or reload the page. Calling `preventDefault()` keeps the browser from performing that default action so the handler can process the form. Use a real submit button and keep the handler on the form.

For a button inside a form that performs another action, specify `type="button"`. A `<button>` inside a form defaults to submit behavior in HTML, which may surprise a component that only means to close a panel or add a row.

### Understand event propagation

Many browser events bubble from the element where they began through its ancestors. If both a child and a parent have handlers for the same bubbling event, both can run:

~~~jsx
function Toolbar() {
  return (
    <div onClick={() => console.log("Toolbar clicked")}>
      <button
        type="button"
        onClick={() => console.log("Play clicked")}
      >
        Play
      </button>
    </div>
  );
}
~~~

Clicking Play runs the button handler and then the toolbar handler. A click elsewhere on the toolbar runs only the toolbar handler. React follows event propagation through the rendered component tree. Most events bubble; `onScroll` is a notable exception and only fires on the element to which it is attached.

If the parent should not respond to a child's interaction, you can stop propagation:

~~~jsx
function PlayButton() {
  function handleClick(event) {
    event.stopPropagation();
    console.log("Play clicked");
  }

  return <button type="button" onClick={handleClick}>Play</button>;
}
~~~

Call `stopPropagation()` only when the parent action is genuinely unwanted for this interaction. If the child is a custom component and the parent needs to know about the same action, explicitly call a callback prop instead of relying on accidental bubbling. An explicit callback makes the action path easier to follow.

### Capture events only when the parent must observe them first

Capture handlers run while an event travels down toward its target. Append `Capture` to the event prop, such as `onClickCapture`:

~~~jsx
function AnalyticsRegion({ children }) {
  function handleClickCapture(event) {
    console.log("Click started inside", event.target);
  }

  return <section onClickCapture={handleClickCapture}>{children}</section>;
}
~~~

Capture can be useful for cross-cutting observation such as diagnostics or analytics. Ordinary application behavior usually belongs in the handler on the control or in an explicit callback. Do not use capture as a substitute for a clear component API.

### Know the difference between propagation and default behavior

Two event methods solve different problems:

| Method | Effect |
| --- | --- |
| `event.stopPropagation()` | Stops the event from reaching ancestor event handlers |
| `event.preventDefault()` | Cancels the browser's default action when the event is cancelable |

For a form submit, call `preventDefault()` when the application will handle the submission without normal navigation. For a child click inside a clickable parent, call `stopPropagation()` only when the parent's click action must not run. One method does not replace the other.

Calling `preventDefault()` does not stop bubbling. Calling `stopPropagation()` does not cancel link navigation or form submission. Also, returning `false` from a React event handler does not automatically cancel the browser action; call the relevant event method explicitly.

### Put user-triggered side effects in handlers

Event handlers are an appropriate place for side effects caused by a particular user action:

~~~jsx
import { useState } from "react";

function SaveButton({ documentId, document }) {
  const [status, setStatus] = useState("idle");

  async function handleSave() {
    setStatus("saving");

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(document)
      });

      if (!response.ok) {
        throw new Error("The save request failed");
      }

      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={status === "saving"}
        onClick={handleSave}
      >
        {status === "saving" ? "Saving..." : "Save"}
      </button>
      <p role="status">
        {status === "saved" && "Changes saved."}
        {status === "error" && "Could not save changes."}
      </p>
    </>
  );
}
~~~

The request begins because the user activated the button, not because React happened to render the component. The handler records pending, success, and failure states so the user can see the result. The endpoint is illustrative; a real application should use its data layer and product-specific error handling.

If an external system needs to stay synchronized with committed React state regardless of which action caused the change, an Effect may be appropriate. Do not move user actions into Effects just because they cause side effects. Topic 052 covers Effects and external synchronization; topic 021 explains why render itself must stay pure.

### Use semantic controls for reliable interactions

Choose an HTML element that matches the action:

- Use `<button>` for an action that happens on the current page.
- Use `<a href="...">` for navigation to another location.
- Use `<form>` and a submit button for submitting form data.
- Use labeled input controls for editing values.

A native button already supports keyboard activation and button semantics. Adding `onClick` to a generic `<div>` does not give it the same keyboard behavior, focus behavior, or accessibility information. Prefer the correct native control and style it with CSS.

Use native disabled behavior for a disabled button or form field when the control should not be interactive. Do not rely on a visual style alone to imply disabled behavior. If a control is unavailable temporarily, communicate that state and preserve a clear accessible name.

### Read the right event target

An event handler receives a React event object. `event.target` is where the event originated, which may be a nested element. `event.currentTarget` is the element whose handler is currently running:

~~~jsx
function Card({ children }) {
  function handleClick(event) {
    console.log("Handler is on:", event.currentTarget);
    console.log("Event began at:", event.target);
  }

  return <section onClick={handleClick}>{children}</section>;
}
~~~

If a nested icon inside a button is clicked, `target` may be the icon while `currentTarget` is the button. Prefer `currentTarget` when the code needs the element that owns the handler. Topic 026 explains event fields and React's event object in detail.

---

## Example walkthrough

### Add an item from an interaction

This example connects a native form event, a controlled input, a callback, and state updates:

~~~jsx
import { useState } from "react";

function TodoApp() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState([]);

  function handleTextChange(event) {
    setText(event.target.value);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const title = text.trim();
    if (title === "") {
      return;
    }

    const newTodo = {
      id: crypto.randomUUID(),
      title
    };

    setTodos(previousTodos => [...previousTodos, newTodo]);
    setText("");
  }

  function handleDelete(todoId) {
    setTodos(previousTodos =>
      previousTodos.filter(todo => todo.id !== todoId)
    );
  }

  return (
    <main>
      <h1>Tasks</h1>
      <form onSubmit={handleSubmit}>
        <label>
          New task
          <input value={text} onChange={handleTextChange} />
        </label>
        <button type="submit">Add task</button>
      </form>
      <ul>
        {todos.map(todo => (
          <li key={todo.id}>
            {todo.title}{" "}
            <button
              type="button"
              onClick={() => handleDelete(todo.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
~~~

The form owns the submission event, prevents the browser's default navigation, validates the value, creates an ID in response to the user's action, and updates the task collection immutably. Each delete button closes over one task ID. The mapped item uses that same stable ID as its key. Topic 019 covers collection keys, and topics 040-041 cover immutable updates.

The state updater receives the latest task array and returns a new array. The event handler does not mutate the previous array. If ID generation is unsupported in the target environment, use the application's supported ID source and create the ID at the same point in the user action.

### Trace the interaction flow

When the user submits a task:

1. The browser dispatches a submit event for the form.
2. React calls `handleSubmit` with the event object.
3. The handler prevents the browser's normal page submission.
4. It reads the current render's `text`, trims it, and validates that it is not empty.
5. It creates one task with an ID and queues an immutable state update.
6. It queues a state update that clears the input.
7. React renders the new task list and an empty input value.

If the text is empty or whitespace, the handler returns without changing the tasks. The next render is driven by state rather than direct DOM changes.

### Make click behavior explicit inside a clickable container

Suppose a card opens its detail page when clicked, but contains a separate favorite button. If the favorite click should not open the card, stop propagation at the favorite button and still perform its action:

~~~jsx
function FavoriteButton({ isFavorite, onToggle }) {
  function handleClick(event) {
    event.stopPropagation();
    onToggle();
  }

  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      onClick={handleClick}
    >
      {isFavorite ? "Remove favorite" : "Add favorite"}
    </button>
  );
}

function ProductCard({ product, onOpen, onToggleFavorite }) {
  return (
    <article onClick={() => onOpen(product.id)}>
      <h2>{product.name}</h2>
      <FavoriteButton
        isFavorite={product.isFavorite}
        onToggle={() => onToggleFavorite(product.id)}
      />
    </article>
  );
}
~~~

This shows the mechanics of propagation. For real navigation, a semantic link is usually better than making the entire article a click target. Do not make a large container clickable when nested interactive controls create ambiguous behavior. Prefer clear links and buttons, and use propagation control only when the design requires overlapping click regions.

---

## Common mistakes and debugging

### Calling the handler during rendering

**Problem:** JSX uses `onClick={handleClick()}`, so the function runs before the user interacts.

**Fix:** Pass `onClick={handleClick}` or `onClick={() => handleClick(id)}`.

### Passing the wrong function when an argument is needed

**Problem:** `onClick={deleteItem(item.id)}` immediately calls the function.

**Fix:** Wrap it in a function: `onClick={() => deleteItem(item.id)}`.

### Putting interaction logic in render

**Problem:** Rendering sends a request, shows an alert, or changes an external value, so repeated renders repeat the action.

**Fix:** Run user-triggered work in a handler and use Effects for external synchronization caused by committed state.

### Changing the DOM instead of updating React state

**Problem:** A handler edits text or attributes directly, and React's next render overwrites or disagrees with the change.

**Fix:** Store the changing value in state and render from it. Use refs only for specific imperative integrations.

### Assuming a setter changes the value in the current handler

**Problem:** Code calls `setCount(count + 1)` and then reads `count` expecting the new value.

**Fix:** The variable belongs to the current render snapshot. Calculate from the existing value or use an updater when multiple queued updates depend on previous state.

### Missing `preventDefault()` on a handled form

**Problem:** The browser navigates or reloads after submit, interrupting the React flow.

**Fix:** Call `event.preventDefault()` when the application handles that submission without native navigation.

### Using a click handler instead of form submission

**Problem:** The submit logic only runs when the submit button is clicked, not when the user submits through the keyboard.

**Fix:** Handle `onSubmit` on the `<form>` and use a real submit button.

### Forgetting a button's type inside a form

**Problem:** A close, add, or toggle button unexpectedly submits the form.

**Fix:** Set `type="button"` for non-submit buttons and `type="submit"` for the form's submit action.

### Using `stopPropagation()` to cancel a browser action

**Problem:** A click still navigates or submits even though propagation was stopped.

**Fix:** Use `preventDefault()` to cancel a cancelable default action. Use `stopPropagation()` to stop ancestor handlers.

### Using `preventDefault()` to stop a parent handler

**Problem:** A parent `onClick` still runs because preventing a browser default does not stop bubbling.

**Fix:** Use `stopPropagation()` when ancestor handlers should not receive the event, or redesign the component with explicit callbacks.

### Stopping propagation without understanding the parent action

**Problem:** A child prevents useful parent behavior such as a delegated selection or tracking handler.

**Fix:** Trace the event path and use propagation control only for a deliberate interaction rule. Prefer explicit callback chains when possible.

### Attaching click behavior to a non-interactive element

**Problem:** A clickable `div` is difficult to use by keyboard and lacks the semantics of a button or link.

**Fix:** Use a native `<button>` for an action and an `<a>` for navigation. Style the native element to match the design.

### Using `onKeyDown` to track normal text input

**Problem:** Text updates fail for paste, speech input, mobile keyboards, or non-character editing.

**Fix:** Use the input's `onChange` to track its value. Add keyboard handlers only for keyboard-specific behavior.

### Reading `target` when the handler element is needed

**Problem:** A nested icon or span becomes the target, so code reads a property from the wrong element.

**Fix:** Use `event.currentTarget` for the element whose handler is running. Topic 026 covers event object fields.

### Assuming a custom component callback is a browser event prop

**Problem:** A prop named `onSave` does nothing because the custom component never calls it.

**Fix:** Explicitly call custom callback props in response to the component's interaction and define their arguments.

### Performing an action in an Effect because it is asynchronous

**Problem:** A user-triggered save runs again whenever unrelated state changes or the component remounts.

**Fix:** Start the save in the user event handler. Use an Effect only when synchronizing external state as a consequence of rendered state.

---

## Q&A review

### 1. What is an event handler?

A function React calls in response to a particular interaction, such as a click or form submission.

### 2. How do I attach a click handler?

Pass a function to a JSX prop such as `onClick={handleClick}`.

### 3. What is wrong with `onClick={handleClick()}`?

It calls the function during render and passes its return value instead of passing the function for a later click.

### 4. How do I pass an ID to a click handler?

Wrap the call in a function, such as `onClick={() => handleDelete(item.id)}`.

### 5. When should I use an inline arrow function?

For short handler logic or to pass arguments. Use a named function when the logic benefits from a clear name or has several steps.

### 6. What does a React state setter do inside an event handler?

It queues a state update and requests a render. It does not change the state variable from the current render snapshot.

### 7. Where should a child component get its action behavior?

The parent can pass a callback prop such as `onSave` or `onSelect`, and the child calls it when the corresponding interaction occurs.

### 8. Does React automatically run an `onSave` prop on a custom component?

No. `onSave` is an ordinary prop on a custom component. The component must call it in its implementation.

### 9. What event should handle form submission?

Use `onSubmit` on the `<form>` so both the submit button and keyboard submission follow the same path.

### 10. Why call `preventDefault()` on a form submit?

To prevent the browser's default navigation or reload when the React handler is processing the submission.

### 11. Does `stopPropagation()` cancel form submission?

No. It stops ancestor handlers from receiving the event. `preventDefault()` cancels a browser default action.

### 12. Does `preventDefault()` stop a parent click handler?

No. It does not stop event propagation. Use `stopPropagation()` when the parent handler must not run.

### 13. What happens when a child and parent both handle a click?

The child handler runs, then the event normally bubbles to the parent handler unless propagation is stopped.

### 14. What is a capture handler?

A handler with `Capture` appended to its event prop, such as `onClickCapture`, which runs before the event reaches its target handler.

### 15. What is the difference between `event.target` and `event.currentTarget`?

`target` is where the event began. `currentTarget` is the element whose handler is currently running.

### 16. Why should I set a button's `type` inside a form?

The default button type can submit the form. Set `type="button"` for other actions and `type="submit"` for submission.

### 17. Should I use `onKeyDown` to read text from an input?

Usually not. Use `onChange` for the input value and keyboard events for keyboard-specific behavior.

### 18. Are side effects allowed in event handlers?

Yes. Side effects caused by a user action, such as saving or downloading, belong in the handler. Render should remain pure.

### 19. When should the action go in an Effect instead?

When React needs to synchronize committed UI state with an external system, rather than respond to one particular user action.

### 20. Why use a native button instead of a clickable `div`?

A native button already provides keyboard activation, focus behavior, and button semantics.

### 21. Is `onScroll` like other bubbling events in React?

No. React's `onScroll` does not bubble and works on the element where it is attached.

### 22. What should I do if a callback prop is optional?

Check that it exists before calling it, for example with `onDismiss?.()`, or define a clear default behavior.

---

## Practice task

Build a small task manager with an add form, a list, and a clear-completed action.

1. Make the text input controlled by state and connect it with `onChange`.
2. Handle submission on the form and prevent the default page navigation.
3. Ignore blank or whitespace-only task titles.
4. Create each task ID in response to the submit action and store it in the task data.
5. Render task rows with stable keys and semantic buttons.
6. Pass `onToggle` and `onDelete` callbacks to a reusable task row.
7. Use a checkbox's `checked` value and its `onChange` event to toggle completion.
8. Implement clear-completed as a user-triggered handler that returns a new task array.
9. Put `type="button"` on actions that should not submit the form.
10. Test clicking a task action inside a parent with an event handler and decide whether propagation should continue.
11. Confirm that visible changes come from state and that no handler is called during rendering.
12. Test mouse, keyboard form submission, empty input, and repeated interactions.

The task is complete when each user action has one clear handler path, form behavior is intentional, callbacks describe component actions, and React state is the source of the updated UI.

---

## Related topics

- [014 - Props and passing data](014-props-and-passing-data.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [019 - Rendering collections and choosing stable keys](019-rendering-collections-and-stable-keys.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [022 - Designing reusable component APIs](022-designing-reusable-component-apis.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [026 - Event objects and React's event system](026-event-objects-and-react-event-system.md)
- [027 - Event propagation, default actions, and cancellation](027-event-propagation-and-default-actions.md)
- [028 - Controlled form elements](028-controlled-form-elements.md)
- [029 - Text inputs, selects, checkboxes, and radio buttons](029-inputs-selects-checkboxes-and-radio-buttons.md)
- [030 - Form submission and browser validation](030-form-submission-and-browser-validation.md)
- [037 - State with useState](037-state-with-usestate.md)
- [038 - State as a render snapshot](038-state-as-a-render-snapshot.md)
- [039 - Queued updates, batching, and functional updates](039-queued-batched-and-functional-updates.md)
- [052 - Effects with useEffect, useLayoutEffect, and useInsertionEffect](052-effect-hooks-and-synchronization.md)
- [097 - Semantic HTML and accessible React components](097-semantic-html-and-accessible-components.md)

---

## Official references

- [React: Responding to Events](https://react.dev/learn/responding-to-events)
- [React: Adding Interactivity](https://react.dev/learn/adding-interactivity)
- [React: State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React: Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [React: Common DOM Components and Event Props](https://react.dev/reference/react-dom/components/common)
