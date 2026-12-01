# 025 - Handling Events in React

**Course section:** Handling browser interactions<br>
**Prerequisites:** JSX, function components, props, and basic functions. See [JSX in React](016-jsx-in-react.md), [arrow functions in React](008-arrow-functions-in-react.md), and [passing props to React components](022-passing-props-to-react-components.md).<br>
**Core idea:** An event handler is a function React calls when a browser interaction happens. Pass the function to an event prop such as `onClick` or `onSubmit`, and use the event object when you need details about that interaction.

<hr>

<a href="024-using-children-in-react-components.md"><img align="left" src="nav/previous-react-events.svg" alt="&#8592; Previous: Using children in React components"></a>
<a href="026-react-forms.md"><img align="right" src="nav/next-react-forms.svg" alt="Next: React forms &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A React screen can respond when someone clicks a button, types into a field, submits a form, or focuses a control. You connect those interactions to JavaScript functions called event handlers. This chapter shows how to attach the handler, read the interaction, and update the interface safely.

---

## What you will learn

- Attach functions to common React event props.
- Pass a handler instead of running it during rendering.
- Read a value or event detail from the event object.
- Pass an extra value to a handler.
- Pass event handler props through your own components.
- Use `preventDefault` and `stopPropagation` for their different purposes.
- Make a small interface update in response to an event.

---

## Attach a handler to JSX

Define a function and pass it to the event prop on the element:

```jsx
function NoticeButton() {
  function handleClick() {
    window.alert('The workshop details are ready.');
  }

  return (
    <button type="button" onClick={handleClick}>
      Show workshop details
    </button>
  );
}
```

`onClick={handleClick}` passes the function to the button. React calls it when the button is clicked. By convention, handler names often start with `handle` and include the event, such as `handleClick`, `handleSubmit`, or `handleEmailChange`.

Event props use camelCase in JSX. A few common ones are:

| Interaction | React prop | Common use |
| --- | --- | --- |
| Click | `onClick` | Buttons and links |
| Input value changes | `onChange` | Text inputs, checkboxes, and select controls |
| Form submission | `onSubmit` | Forms |
| Pointer enters an element | `onMouseEnter` | Optional pointer feedback |
| Keyboard key is pressed | `onKeyDown` | Keyboard-specific behavior |
| Element receives focus | `onFocus` | Focus guidance and validation |
| Element loses focus | `onBlur` | Validation after editing |

Prefer controls with the right browser meaning. Use a real `<button>` for an action and a real `<a>` for navigation. A button is keyboard-operable by default, unlike a generic `<div>` with a click handler.

---

## Pass a function, do not call it

The handler must wait until the interaction occurs. Pass its name without parentheses:

| Pass the handler | Calls it during render |
| --- | --- |
| `<button onClick={handleClick}>Save</button>` | `<button onClick={handleClick()}>Save</button>` |

The second form runs `handleClick()` while React is rendering the component. It does not wait for a click. Use this same rule when passing a function through a custom component.

For a very short action, an inline arrow function is fine:

```jsx
<button type="button" onClick={() => window.alert('Saved.')}>
  Save
</button>
```

Use a named handler when the action has multiple steps or needs a clear name. That keeps the JSX easy to scan and makes the function easier to test or reuse.

---

## Read the event object

React calls the handler with an event object. Use it when the handler needs a value from an input or information about what happened:

```jsx
function EmailField() {
  function handleChange(event) {
    const typedEmail = event.currentTarget.value;
    console.log('Current email:', typedEmail);
  }

  return (
    <label>
      Email address
      <input type="email" onChange={handleChange} />
    </label>
  );
}
```

For a form control, `event.currentTarget` is the element that has this handler, so `event.currentTarget.value` reads that control's current value. `event.target` is the element where the event began. They can differ when an event bubbles up from a nested element; use `currentTarget` when you specifically need the value of the control with the handler.

An event handler receives the event as its first argument. JavaScript allows you to name that parameter `event`, `e`, or something more specific. A descriptive name helps while learning and debugging.

---

## Pass an extra value to a handler

Sometimes the handler needs both the event and an application value, such as an item's ID. Wrap the call in an arrow function so it runs later:

```jsx
function WorkshopRow({ workshop, onChoose }) {
  return (
    <li>
      <button
        type="button"
        onClick={(event) => onChoose(workshop.id, event)}
      >
        Choose {workshop.title}
      </button>
    </li>
  );
}

function WorkshopList({ workshops, onChooseWorkshop }) {
  return (
    <ul>
      {workshops.map((workshop) => (
        <WorkshopRow
          key={workshop.id}
          workshop={workshop}
          onChoose={onChooseWorkshop}
        />
      ))}
    </ul>
  );
}
```

Here, the handler function receives the click event automatically. It then passes the workshop ID and event to the callback. If the callback only needs the ID, do not pass the event. Inside `WorkshopRow`, the button can instead be written like this:

```jsx
<button
  type="button"
  onClick={() => onChoose(workshop.id)}
>
  Choose {workshop.title}
</button>
```

The arrow function is important. Writing `onClick={onChoose(workshop.id)}` would call the function during rendering.

---

## Pass event handlers through your components

A reusable component can accept a handler from its parent and attach that handler to a browser element:

```jsx
function ActionButton({ onSave, children }) {
  return (
    <button type="button" onClick={onSave}>
      {children}
    </button>
  );
}

function Toolbar() {
  function handleSave() {
    window.alert('Your draft is saved.');
  }

  return (
    <ActionButton onSave={handleSave}>
      Save draft
    </ActionButton>
  );
}
```

`ActionButton` uses a custom prop called `onSave`, then connects it to the browser button's `onClick` event. Naming callback props with `on` followed by an action, such as `onSave` or `onRemoveItem`, makes the component's purpose clear. A component that only adds shared styling can accept a callback without deciding what the action does.

---

## Make an event update the screen

An event handler often tells React to update state. State is a value React remembers between renders. The `useState` Hook gives a component the current value and a setter function. Calling the setter requests a new render with the updated value.

This complete example responds to a button click, input changes, and a form submission:

```jsx
import { useState } from 'react';

function WorkshopSignup() {
  const [isReserved, setIsReserved] = useState(false);
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');

  function handleReservationClick() {
    setIsReserved((wasReserved) => !wasReserved);
  }

  function handleEmailChange(event) {
    setEmail(event.currentTarget.value);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmittedEmail(email.trim());
  }

  return (
    <main>
      <h1>OpenBench workshop</h1>

      <button type="button" onClick={handleReservationClick}>
        {isReserved ? 'Cancel my place' : 'Reserve a place'}
      </button>

      <form onSubmit={handleSubmit}>
        <label htmlFor="signup-email">Email address</label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={handleEmailChange}
          required
        />
        <button type="submit">Join the workshop list</button>
      </form>

      {submittedEmail && (
        <p role="status">
          Signup is ready for {submittedEmail}. This example does not send data to a server.
        </p>
      )}
    </main>
  );
}

export default WorkshopSignup;
```

The three event handlers have separate jobs:

- `handleReservationClick` asks React to change `isReserved`. The button's label then reflects the current state.
- `handleEmailChange` reads the latest input value and asks React to store it in `email`.
- `handleSubmit` prevents the browser from navigating away, then stores the trimmed value for the on-screen confirmation.

Do not assign directly to a state variable such as `isReserved = true`. Ask its setter to update it. The callback form `setIsReserved((wasReserved) => !wasReserved)` calculates the next value from the previous one, which is useful when toggling.

This small state example introduces only what event handling needs. State, forms, and validation have their own lessons. The browser checks the required email field before submitting this form, but a real application still needs server-side validation and a server request.

---

## Prevent the browser's default action

Some browser interactions have a built-in action. Submitting a form normally sends its data and may navigate or reload the page. For a client-side form, call `event.preventDefault()` inside the submit handler:

```jsx
function handleSubmit(event) {
  event.preventDefault();
  // Handle the form values in the app.
}
```

Put the handler on the form with `onSubmit`, not only on its submit button. This supports submitting with Enter and keeps the form behavior in one place.

Buttons inside forms submit the form by default. Give a button `type="button"` when it performs a separate action, and use `type="submit"` for the button that submits the form. This prevents an unrelated click from submitting the form accidentally.

`preventDefault()` stops the browser's built-in action for that event. It does not stop the event from reaching a parent handler.

---

## Understand event propagation

Some events, including clicks, bubble from the element that was clicked to its ancestors. A handler on a parent can therefore run after a handler on a nested button:

```jsx
function ActivityToolbar() {
  function handleToolbarClick() {
    console.log('Toolbar area clicked');
  }

  function handleSaveClick(event) {
    event.stopPropagation();
    console.log('Save requested');
  }

  return (
    <div onClick={handleToolbarClick}>
      <button type="button" onClick={handleSaveClick}>
        Save
      </button>
    </div>
  );
}
```

Clicking Save first runs `handleSaveClick`. Without `event.stopPropagation()`, the click then reaches the parent and runs `handleToolbarClick` too. Stop propagation only when that parent behavior should not run for this interaction. It is often simpler to avoid overlapping handlers when they make the interface hard to follow.

`stopPropagation()` and `preventDefault()` solve different problems:

| Method | Stops | Example |
| --- | --- | --- |
| `event.preventDefault()` | The browser's built-in action for the event | Keep a client-side form submission from reloading the page |
| `event.stopPropagation()` | The event from reaching ancestor handlers | Keep a nested button click from triggering its parent's click handler |

---

## Common mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Using `onclick` in JSX. | JSX event props use camelCase names. | Use `onClick`. |
| Writing `onClick={handleClick()}`. | The function runs during rendering, before a click. | Pass `onClick={handleClick}`. |
| Writing `onClick={handleSelect(id)}` to pass an ID. | The function runs immediately. | Use `onClick={() => handleSelect(id)}`. |
| Reading an input through an unrelated variable. | The handler needs the current value from the event's control. | Read `event.currentTarget.value` in the handler. |
| Changing an element's text directly in a handler. | The DOM can become out of sync with what React renders. | Store changing display data in state and render it from JSX. |
| Using a clickable `<div>` for an action. | It lacks native button keyboard and focus behavior. | Use a `<button>` or another element with the correct meaning. |
| Calling `preventDefault()` to stop a parent handler. | It only prevents the browser's default action. | Use `stopPropagation()` if the event should not reach the parent. |
| Calling `stopPropagation()` to prevent a form reload. | The browser's submit action is separate from event propagation. | Call `preventDefault()` in the form's `onSubmit` handler. |
| Omitting a button type inside a form. | A button may submit the form by default. | Mark action buttons `type="button"` and the submit control `type="submit"`. |

---

## Practice

Build a small workshop card with the following behavior:

1. Add a button that toggles between “Save workshop” and “Remove saved workshop”.
2. Add a text field with a label and an `onChange` handler that reads its current value.
3. Add a form that displays a local confirmation when submitted, without reloading the page.
4. Add a separate “More details” button that passes the workshop ID to a handler.
5. If you put a click handler on a parent container, check which handlers run when the nested button is clicked.

**Check your result:** Each event runs only after its interaction. Typing updates the value used by React, submitting does not reload the page, and the extra workshop ID is passed when the button is clicked.

---

## Quick self-check

1. What should you write to make a function run after a click: `onClick={handleClick}` or `onClick={handleClick()}`?
2. What does React pass to an event handler?
3. How can a handler use both an item ID and the event?
4. What does `preventDefault()` stop?
5. What does `stopPropagation()` stop?
6. Why should an action use a real button instead of a clickable `<div>`?
7. What button type should you use for an action inside a form that must not submit it?

**Answers:** Pass the function as `onClick={handleClick}`. React passes an event object. Wrap the handler call in an arrow function and pass both values, for example `onClick={(event) => handleSelect(item.id, event)}`. `preventDefault()` stops the browser's default action. `stopPropagation()` prevents the event reaching ancestor handlers. A real button provides built-in keyboard and focus behavior. Use `type="button"`.

---

## Summary

- Attach a function to a camelCase event prop such as `onClick` or `onSubmit`.
- Pass a handler function so React calls it after the interaction.
- Read control values from `event.currentTarget` and pass extra values with a wrapper function.
- Use event handler props to let parents decide what reusable child components do.
- Use state setters when an interaction must change what React renders.
- Use `preventDefault()` for browser defaults and `stopPropagation()` for parent handlers.
- Use semantic controls and explicit button types for predictable keyboard and form behavior.

You can now connect browser interactions to clear handlers and update a React interface without confusing event propagation with the browser's default actions.

<hr>

<a href="024-using-children-in-react-components.md"><img align="left" src="nav/previous-react-events.svg" alt="&#8592; Previous: Using children in React components"></a>
<a href="026-react-forms.md"><img align="right" src="nav/next-react-forms.svg" alt="Next: React forms &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
