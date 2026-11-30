# 004 - Events and User Interactions

> **Level:** Beginner - **Section:** Build and interact with UI - **Prerequisites:** Chapters 001-003 and basic JavaScript functions
>
> **Goal:** Respond to clicks, input, and form submissions with React event handlers while keeping browser behavior and accessibility intact.

## What you will learn

- How to attach a function to a JSX event prop.
- How to pass arguments and read the event object.
- How to handle form submissions without a page reload.
- How event bubbling works and when to stop it.
- How to use semantic controls that work with a keyboard and assistive technology.

---

## 1. Pass a function to an event prop

React event prop names use camel case, such as **onClick**, **onChange**, and **onSubmit**. Define a function and pass it to the JSX element that receives the event:

~~~jsx
function SaveButton() {
  function handleClick() {
    console.log("Save requested");
  }

  return <button onClick={handleClick}>Save</button>;
}
~~~

The handler name usually starts with **handle** followed by the action or event, such as **handleClick** or **handleSubmit**. React calls the function after the user interaction. Do not add parentheses when passing the function:

~~~jsx
// Correct: pass the function for React to call after a click.
<button onClick={handleClick}>Save</button>

// Incorrect: this calls the function during render.
<button onClick={handleClick()}>Save</button>
~~~

Use an inline arrow function for a short action or when you need to pass an argument. Keep longer logic in a named handler so it is easy to read and test.

---

## 2. Pass arguments and receive the event object

React passes the event object to a handler. When you pass the handler directly, its first parameter receives that object:

~~~jsx
function SearchField() {
  function handleChange(event) {
    console.log(event.currentTarget.value);
  }

  return (
    <label>
      Search
      <input type="search" onChange={handleChange} />
    </label>
  );
}
~~~

Use **event.currentTarget** to read the element whose handler is running. **event.target** is the element where the event originated, which may be a nested element inside the current target. For ordinary input handlers, currentTarget makes the intent clear.

To pass an item ID or other argument, wrap the call in a function:

~~~jsx
function DeleteButton({ taskId, onDelete }) {
  return (
    <button type="button" onClick={() => onDelete(taskId)}>
      Delete
    </button>
  );
}
~~~

The wrapper runs on click and then calls the callback with the ID. If the wrapper needs the event too, receive it as the wrapper's argument:

~~~jsx
<button onClick={(event) => onDelete(taskId, event)}>
  Delete
</button>
~~~

Avoid doing substantial work inline. A named function keeps the JSX focused on what will happen and gives the handler a clear place for validation or branching.

---

## 3. Choose the event that matches the user's action

Attach the handler to the element that represents the action. Common event props include:

| Event prop | Common use |
| --- | --- |
| **onClick** | Activate a button or other appropriate clickable control. |
| **onChange** | Respond to a changed input, select, or checkbox value. |
| **onSubmit** | Handle a form submission. |
| **onFocus** and **onBlur** | Respond when a control receives or loses keyboard or pointer focus. |
| **onKeyDown** | Handle a key for a custom interactive widget that needs its own keyboard behavior. |

Use native controls for their built-in behavior. A button already responds to keyboard activation, and an input already handles text entry. Do not add custom keyboard listeners to a normal button just to make it usable from the keyboard.

Do not make an action available only on hover. Touch screens have no hover, and keyboard users need a visible, usable way to reach the action.

---

## 4. Handle a form through its submit event

Handle the form's **onSubmit** rather than only listening for a click on its submit button. The submit event works when a user clicks the button or presses Enter in a form field. Use a real label and give buttons an explicit type:

~~~jsx
function SearchForm({ onSearch }) {
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = String(formData.get("query") ?? "").trim();

    if (query) {
      onSearch(query);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="site-search">Search articles</label>
      <input
        id="site-search"
        name="query"
        type="search"
        required
      />
      <button type="submit">Search</button>
    </form>
  );
}
~~~

Browsers normally submit a form by navigating or reloading the page. Calling **event.preventDefault()** stops that default navigation so the handler can process the values in the React application. It does not stop the event from bubbling to parent handlers.

Inside a form, a button without a type defaults to submit. Mark a button that performs a separate action as **type="button"** so it does not submit the form by accident. Chapter 005 covers form state, validation, and file inputs in more detail.

---

## 5. Use callback props to report an action to a parent

A reusable child can report a user action by calling a function passed from its parent. This is the same callback pattern introduced in chapter 002:

~~~jsx
function DeleteButton({ onDelete }) {
  return (
    <button type="button" onClick={onDelete}>
      Delete item
    </button>
  );
}

function ItemRow({ item, onRemove }) {
  function handleDelete() {
    onRemove(item.id);
  }

  return (
    <div className="item-row">
      <span>{item.name}</span>
      <DeleteButton onDelete={handleDelete} />
    </div>
  );
}
~~~

The child describes the action it can request. The owner decides what to do with it, for example updating a list or sending a request. Name callback props after the action, such as **onRemove** or **onSave**. Name local handlers with **handle**, such as **handleDelete**.

A custom React component does not automatically attach an event to its HTML. It must accept the callback and connect it to a DOM element:

~~~jsx
function Button({ onClick, children }) {
  return <button type="button" onClick={onClick}>{children}</button>;
}
~~~

If the custom component accepts an **onClick** prop but never passes it to a button or another relevant element, clicking it will not call that handler.

---

## 6. Understand default browser actions and event propagation

Some events have a default browser action. A form submits, a link navigates, and a checkbox toggles. Use **event.preventDefault()** only when the application intentionally replaces that behavior, as in the form example. For navigation, prefer a real link with an **href** or the router's link component rather than an anchor with its default action canceled.

Events also bubble from the element where they start up through its ancestors. If a button is inside a container with an **onClick**, clicking the button normally runs both handlers: first the button's handler, then the ancestor's handler.

Use **event.stopPropagation()** only when the parent must not react to an event handled by a child. It stops the event from reaching ancestor handlers, but it does not cancel the browser's default action. **preventDefault** and **stopPropagation** solve different problems.

Prefer layouts that do not put separate interactive controls inside one another. Nested buttons or a button inside a link create confusing behavior for users and assistive technology. Avoid adding a parent click handler to a large card when it contains buttons or links; make the intended action an explicit control.

---

## 7. Keep side effects in the handler, not in render

Rendering should describe what the interface looks like. Do not call an event handler while rendering, and do not perform an action such as submitting a request, showing an alert, or changing the clipboard as a side effect of producing JSX.

~~~jsx
function CopyButton({ text }) {
  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    console.log("Copied");
  }

  return <button onClick={handleCopy}>Copy</button>;
}
~~~

The clipboard action runs after the user's click. Browser APIs may be unavailable or reject a request, so production code should handle failure and explain the outcome to the user. Chapter 010 covers loading, success, and error feedback for asynchronous work.

Use React event props for ordinary interactions instead of attaching DOM listeners manually inside a component. Manually managed listeners need cleanup and can become duplicated or stale as components change.

---

## 8. Build interactions with accessible HTML

Choose the HTML element by what it does:

- Use a **button** for an action, such as saving, deleting, expanding, or submitting.
- Use an **a** element with a real **href** for navigation.
- Use a **label** connected to each form control.
- Use the browser's native input, checkbox, select, and form behavior where it fits.

Avoid making a **div** or **span** act like a button with only an **onClick**. It does not automatically get keyboard behavior, focus, or the semantics of a button. Styling a real button to match the design is usually simpler and more reliable. Chapter 013 covers accessibility patterns for more complex widgets.

---

## 9. Common mistakes and their fixes

| Mistake | Better approach |
| --- | --- |
| Calling a handler in JSX with parentheses | Pass the function itself, or use an arrow function when arguments are needed. |
| Passing an argument expression that runs during render | Wrap the call in a function that React can run after the event. |
| Using a button click handler as the only form submission path | Handle **onSubmit** on the form so Enter works too. |
| Forgetting **event.preventDefault()** in a client-handled form | Prevent the browser's normal submission when the app should handle it. |
| Leaving a non-submit button without a type inside a form | Set **type="button"** for separate actions. |
| Using **preventDefault** to stop a parent click handler | Use **stopPropagation** only when bubbling itself must stop. |
| Using **stopPropagation** to prevent browser navigation | Cancel the default action with **preventDefault** when appropriate. |
| Making a clickable **div** instead of using a button or link | Choose the semantic element that already supports the interaction. |
| Passing a callback to a custom component that never attaches it | Forward the callback to the appropriate DOM element. |
| Triggering a request or alert while rendering | Run interaction side effects inside an event handler. |

---

## 10. Practice: build an interactive reading list

Build an item row that displays a title and has a button to mark the item as read. Then:

1. Put the list data and the action handler in a parent component.
2. Pass the action to each row through a callback prop.
3. Pass the item's ID to the handler when the button is activated.
4. Use a real button with an accessible name.
5. Add a search form that submits on Enter and on button activation.
6. Confirm that the click handler runs after the click, not during render.

For this exercise, the parent handler can log the requested ID. Chapter 006 will show how to update the collection immutably when that action occurs.

---

## Questions beginners often ask

### Should an event handler be declared inside or outside a component?

A handler that uses that component's props or local values is commonly declared inside the component. A general helper can live outside if it does not depend on component-specific values.

### Why does the form example call preventDefault?

The browser's normal form submission can navigate or reload the page. The handler prevents that default so the application can read and process the form values itself.

### Are preventDefault and stopPropagation interchangeable?

No. preventDefault cancels a browser action associated with an event. stopPropagation stops the event from reaching ancestor handlers. Use the one that matches the behavior you need.

### Does a custom component automatically handle onClick?

No. The custom component must receive the callback and pass it to an appropriate DOM element, usually a button.

### Do I need a keydown handler on every button?

No. Native buttons already support keyboard activation. Add keyboard handlers for custom widgets only when their interaction pattern requires them.

---

## Key points

- Define an event handler and pass the function to a camel-case JSX event prop.
- Use a wrapper function to pass arguments, and do not call the handler during render.
- Handle form submission on the form and cancel the default navigation only when the app replaces it.
- Remember that events bubble; prevent default behavior and propagation for different reasons.
- Use semantic buttons, links, labels, and inputs so interactions work with a keyboard.
- Put user-triggered side effects in event handlers.

## Related chapters

- Previous: [003 - Conditional Rendering, Lists, and Keys](003-conditional-rendering-lists-and-keys.md)
- Next: [005 - Forms, Validation, and File Uploads](005-forms-and-validation.md)
- Related: [002 - Components, Props, and Composition](002-components-props-and-composition.md)
- Related: [006 - State and Immutable Updates](006-state-and-immutable-updates.md)
- Related: [010 - Fetching Data and Handling Async UI States](010-fetching-data-and-async-ui.md)
- Related: [013 - Accessibility for React Interfaces](013-accessibility-for-react-interfaces.md)

## Official references

- [Responding to Events](https://react.dev/learn/responding-to-events)
- [Adding Interactivity](https://react.dev/learn/adding-interactivity)
- [React DOM Event Handlers](https://react.dev/reference/react-dom/components/common#event-handler)
