# 004 - Respond to User Actions

**Level:** Beginner<br>
**Course section:** Core foundations<br>
**Prerequisites:** Basic JavaScript functions, arrays, objects, HTML forms, CSS, a terminal, and npm<br>
**Core idea:** Pass functions to JSX event props so React can respond to clicks, form submissions, and other browser events. Use callbacks to connect a child control to its parent, and use state when an action must change the screen.

This chapter is self-contained. It does not require an earlier React lesson. It builds a small workshop RSVP page and explains the component, props, JSX, event, callback, and state ideas used by the example.

**Version note:** The examples use stable React function components, JSX, and ordinary JavaScript. They do not use experimental APIs or TypeScript.

---

## What you will learn

By the end of this chapter, you should be able to:

- Attach a click or form event handler to a JSX element.
- Pass a function for React to call later, rather than accidentally calling it during render.
- Pass data to a handler with a small inline callback.
- Pass an event handler from a parent to a child component.
- Use a small amount of state to show the result of a user action.
- Read the event's `target` and `currentTarget`.
- Explain event bubbling and stop it only when the interface needs that behavior.
- Prevent a form's default browser submission when handling it in React.
- Choose semantic controls that already work with a keyboard.

---

## Start a standalone practice app

If you already have a Vite React app, use it. Otherwise, create one:

```bash
npm create vite@latest openbench-rsvp -- --template react
cd openbench-rsvp
npm install
npm run dev
```

Open the local address printed by Vite. Keep the development server running while editing. Replace `src/main.jsx`, `src/App.jsx`, and `src/index.css` with the examples in this chapter. The Vite template already includes an HTML element with `id="root"` and loads `src/main.jsx`. Use the development server rather than opening a JSX file directly.

### React and JSX refresher

A **component** is a capitalized JavaScript function that returns JSX. JSX looks like HTML but lets you include JavaScript expressions inside braces. A parent can pass data and functions to a child using **props**:

```jsx
function SaveButton({ label, onSave }) {
  return <button onClick={onSave}>{label}</button>;
}

function App() {
  function handleSave() {
    console.log('Saved');
  }

  return <SaveButton label="Save changes" onSave={handleSave} />;
}
```

`SaveButton` receives the parent's `handleSave` function as a prop named `onSave`, then gives that function to the browser button's `onClick` event prop. React calls it after a click. This relationship between a browser event and the function it should call is the focus of this chapter.

The example also uses **state**, which is a component's memory for information that can change. `useState` gives a component a current value and a setter function. Calling the setter asks React to render the component again with the new value:

```jsx
import { useState } from 'react';

function LikeButton() {
  const [liked, setLiked] = useState(false);

  return (
    <button onClick={() => setLiked(true)}>
      {liked ? 'Liked' : 'Like'}
    </button>
  );
}
```

This is a short state primer so the RSVP action can update what the person sees. The next state chapter will cover state in greater depth.

---

## Attach event handlers in JSX

A browser event is a signal that something happened, such as a click, form submission, key press, or focus change. In React, pass a function to the corresponding JSX event prop:

```jsx
function HelpButton() {
  function handleClick() {
    console.log('Help requested');
  }

  return <button onClick={handleClick}>Get help</button>;
}
```

React event prop names use camel case, such as `onClick`, `onSubmit`, `onChange`, `onFocus`, and `onKeyDown`. The value is a JavaScript function.

Name handler functions to describe the event and action, often starting with `handle`. For example, `handleClick`, `handleRsvp`, and `handleSubmit` make event-related code easier to recognize.

### Pass the function, do not call it

Correct:

```jsx
<button onClick={handleClick}>Reserve a seat</button>
```

Incorrect:

```jsx
<button onClick={handleClick()}>Reserve a seat</button>
```

`onClick={handleClick}` passes the function to React. React calls it after the click. `onClick={handleClick()}` calls it immediately while React is rendering the component. The button then receives the handler's return value instead of the function it needs.

This same rule applies to other event props, including `onSubmit`.

### Pass an argument when the event occurs

Sometimes the handler needs an ID or another value from the current item. Wrap the call in a function so it runs later:

```jsx
<button onClick={() => handleRsvp(workshop.id)}>
  Reserve this workshop
</button>
```

The arrow function is the event handler. When the user clicks, it calls `handleRsvp` with this workshop's ID.

This is incorrect because it calls `handleRsvp` during render:

```jsx
<button onClick={handleRsvp(workshop.id)}>
  Reserve this workshop
</button>
```

You can also define a named wrapper inside the component:

```jsx
function WorkshopCard({ workshop, onRsvp }) {
  function handleClick() {
    onRsvp(workshop.id);
  }

  return <button onClick={handleClick}>Reserve a seat</button>;
}
```

Choose whichever form makes the action easier to understand. A short inline arrow is useful for passing an argument. A named handler is useful when the function has several steps or you want to give the action a clear name.

---

## Connect a child action to its parent with a callback

A child component should focus on its own interface. Its parent often owns the data and decides what a user action means. Pass a function down as a prop so the child can notify the parent.

```jsx
function WorkshopCard({ workshop, onRsvp }) {
  function handleRsvpClick() {
    onRsvp(workshop.id);
  }

  return (
    <article>
      <h2>{workshop.title}</h2>
      <button type="button" onClick={handleRsvpClick}>
        Reserve a seat
      </button>
    </article>
  );
}

function WorkshopList() {
  function handleRsvp(workshopId) {
    console.log('Reserve workshop:', workshopId);
  }

  return (
    <WorkshopCard
      workshop={{ id: 'layout-basics', title: 'Plan a clear page layout' }}
      onRsvp={handleRsvp}
    />
  );
}
```

`WorkshopList` owns the handler and passes it as `onRsvp`. `WorkshopCard` calls it with the selected workshop ID. This is a **callback**: a function passed to another part of the program so it can call back when an action occurs.

A custom event prop usually starts with `on` and describes the action, such as `onRsvp`, `onDelete`, or `onSelect`. The child can call it `handleRsvpClick` internally. The parent does not need to know how the child detects the click, and the child does not need to own the parent's workshop data.

Use real browser controls for the action. A `<button>` supports keyboard activation and focus by default. Avoid replacing a button with a clickable `<div>`.

---

## Use state to show the result of an action

An event handler can run JavaScript, but directly changing a normal variable does not tell React to update the screen. Store changing UI information in state and call its setter.

```jsx
import { useState } from 'react';

function RSVPExample() {
  const [reserved, setReserved] = useState(false);

  function handleClick() {
    setReserved(true);
  }

  return (
    <button type="button" onClick={handleClick} disabled={reserved}>
      {reserved ? 'Seat reserved' : 'Reserve a seat'}
    </button>
  );
}
```

`useState(false)` starts `reserved` as false. The setter `setReserved(true)` stores the new value and asks React to render again. The button label and `disabled` attribute are calculated from the current state, so they update together.

Do not mutate state directly:

```jsx
reserved = true;
```

That assignment changes only a local JavaScript variable. It does not request a React render. Use the setter React provides.

When the next state depends on the previous state, pass an updater function. For a list of reserved workshop IDs, the updater receives the most recent state:

```jsx
setReservedIds((currentIds) => [...currentIds, workshopId]);
```

Return a new array instead of calling `push()` on the existing state array. This chapter uses the updater form to prevent duplicate reservations.

---

## Read the event object

React calls an event handler with an event object. It contains information about what happened and provides methods such as `preventDefault()` and `stopPropagation()`.

Two useful properties are:

- `event.target` is the deepest element where the event originated. A click on a nested `<span>` inside a button can have that span as its target.
- `event.currentTarget` is the element whose handler is currently running. In a button's own handler, it is that button.

```jsx
function handleButtonClick(event) {
  console.log('The original target:', event.target);
  console.log('The button with this handler:', event.currentTarget);
}

<button onClick={handleButtonClick}>
  <span>Reserve a seat</span>
</button>
```

If the person clicks the text span, `event.target` may be the span, while `event.currentTarget` is still the button. Use `currentTarget` when you need the element where the handler was attached. The event object is provided automatically as the handler's first argument.

---

## Understand event bubbling

Many browser events **bubble** from the element where the action started up through its ancestors. A button click inside a section runs the button's handler, then can run the section's handler:

```jsx
function ActivityPanel() {
  function handlePanelClick() {
    console.log('Panel handler');
  }

  function handleActionClick() {
    console.log('Button handler');
  }

  return (
    <section onClick={handlePanelClick}>
      <button type="button" onClick={handleActionClick}>
        Run action
      </button>
    </section>
  );
}
```

Clicking the button runs `handleActionClick` first and then `handlePanelClick`. Clicking an empty part of the section runs only the section handler.

If the child action should not reach the parent, call `event.stopPropagation()`:

```jsx
function handleActionClick(event) {
  event.stopPropagation();
  console.log('Button action only');
}
```

Stopping propagation is appropriate when the parent has a separate click behavior that should not run for this child action. Do not use it to make event flow mysterious. Often the clearer design is to avoid putting an unrelated click handler on a large parent.

React also supports capture handlers such as `onClickCapture`, which run while the event travels down toward its target. Capture handlers are useful for specific logging or coordination needs, but most interface code uses the regular bubbling event.

---

## Prevent a browser's default action when needed

Some browser events have a built-in behavior. Submitting an ordinary HTML form navigates or reloads the page. If a React handler is taking over that submission, call `event.preventDefault()`:

```jsx
function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const name = String(formData.get('guestName') || '').trim();

  console.log('Submitted RSVP for:', name);
}

<form onSubmit={handleSubmit}>
  <label htmlFor="guest-name">Your name</label>
  <input id="guest-name" name="guestName" type="text" required />
  <button type="submit">Join the RSVP list</button>
</form>
```

The browser still performs native input validation for `required` before it sends a submit event. When the form is valid, React's handler prevents the page navigation and reads the submitted form values. The full example below connects this form to an on-screen message.

A button inside a form submits the form by default. For a button that performs a separate action, write `type="button"`. For the button that submits, write `type="submit"`.

`preventDefault()` and `stopPropagation()` do different jobs:

| Method | What it changes |
| --- | --- |
| `event.preventDefault()` | Stops the browser's default behavior, such as form navigation. |
| `event.stopPropagation()` | Stops the event from reaching ancestor handlers. |

Preventing the default does not stop bubbling. Stopping bubbling does not prevent a form from submitting. Use only the method that matches the behavior you want.

---

## Build the complete RSVP page

This Vite app shows an event-driven interface from start to finish. Each workshop card receives an `onRsvp` callback. Clicking the button updates state owned by `App`, and the selected button changes to a disabled confirmation. The guest-name form prevents a page reload and also reports its result through a callback.

Create or replace `src/main.jsx`:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('The page is missing its #root element.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Create or replace `src/App.jsx`:

```jsx
import { useState } from 'react';

const workshops = [
  {
    id: 'layout-basics',
    title: 'Plan a clear page layout',
    description: 'Arrange a heading, key details, and actions into a page people can scan.',
    date: 'Saturday, 10:00 AM',
    topic: 'Design',
  },
  {
    id: 'react-first-screen',
    title: 'Build your first React screen',
    description: 'Turn a small set of workshop details into a useful interface.',
    date: 'Sunday, 1:00 PM',
    topic: 'Frontend',
  },
  {
    id: 'accessible-forms',
    title: 'Make a friendly signup form',
    description: 'Use labels and clear instructions to make registration easier.',
    date: 'Saturday, 2:00 PM',
    topic: 'Accessibility',
  },
];

function WorkshopCard({ workshop, isReserved, onRsvp }) {
  function handleRsvpClick() {
    onRsvp(workshop.id);
  }

  return (
    <article className="workshop-card">
      <p className="topic">{workshop.topic}</p>
      <h3>{workshop.title}</h3>
      <p className="description">{workshop.description}</p>
      <p className="date">{workshop.date}</p>
      <button
        className="rsvp-button"
        type="button"
        onClick={handleRsvpClick}
        disabled={isReserved}
      >
        {isReserved ? 'Seat reserved' : 'Reserve a seat'}
      </button>
    </article>
  );
}

function GuestNameForm({ onGuestSubmit }) {
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const guestName = String(formData.get('guestName') || '').trim();

    if (guestName.length < 2) {
      return;
    }

    onGuestSubmit(guestName);
    event.currentTarget.reset();
  }

  return (
    <form className="guest-form" onSubmit={handleSubmit}>
      <label htmlFor="guest-name">Add your name to the guest list</label>
      <div className="form-row">
        <input
          id="guest-name"
          name="guestName"
          type="text"
          autoComplete="name"
          minLength={2}
          required
          placeholder="Your name"
        />
        <button className="rsvp-button" type="submit">
          Join the list
        </button>
      </div>
      <p className="form-hint">This demo keeps the RSVP in this browser session only.</p>
    </form>
  );
}

export default function App() {
  const [reservedIds, setReservedIds] = useState([]);
  const [message, setMessage] = useState('Choose a workshop to reserve a seat.');

  function handleRsvp(workshopId) {
    const workshop = workshops.find((item) => item.id === workshopId);

    if (!workshop) {
      return;
    }

    setReservedIds((currentIds) => {
      if (currentIds.includes(workshopId)) {
        return currentIds;
      }

      return [...currentIds, workshopId];
    });

    setMessage('Your seat is reserved for ' + workshop.title + '.');
  }

  function handleGuestSubmit(guestName) {
    setMessage('Thanks, ' + guestName + '. You are on the guest list.');
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">OpenBench / Learn together</p>
        <h1>Save a seat</h1>
        <p className="intro">
          Choose a practical session, or add your name to the guest list.
        </p>
      </header>

      <p className="announcement" role="status" aria-live="polite">
        {message}
      </p>

      <section aria-labelledby="workshops-heading">
        <h2 id="workshops-heading">Upcoming workshops</h2>
        <ul className="workshop-list">
          {workshops.map((workshop) => (
            <li key={workshop.id}>
              <WorkshopCard
                workshop={workshop}
                isReserved={reservedIds.includes(workshop.id)}
                onRsvp={handleRsvp}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="guest-section" aria-labelledby="guest-heading">
        <h2 id="guest-heading">Guest list</h2>
        <GuestNameForm onGuestSubmit={handleGuestSubmit} />
      </section>
    </main>
  );
}
```

Create or replace `src/index.css`:

```css
:root {
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  color: #edf3ff;
  background: #09111f;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
  background:
    radial-gradient(ellipse at 14% 0%, #1b3154 0, transparent 42%),
    #09111f;
}

button,
input {
  font: inherit;
}

.page {
  width: min(100% - 2rem, 68rem);
  margin-inline: auto;
  padding-block: clamp(3rem, 8vw, 6rem);
}

.page-header {
  max-width: 46rem;
  margin-block-end: 2rem;
}

.eyebrow {
  margin: 0;
  color: #9bc4ff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0.8rem 0 1rem;
  font-size: clamp(2.5rem, 7vw, 4.5rem);
  line-height: 1;
  letter-spacing: -0.05em;
}

.intro,
.description,
.form-hint {
  color: #bdcbe0;
  line-height: 1.7;
}

.intro {
  max-width: 55ch;
  font-size: 1.1rem;
}

.announcement {
  margin: 0 0 2rem;
  padding: 0.9rem 1rem;
  border: 1px solid #3c5475;
  border-radius: 0.8rem;
  background: #14243a;
  color: #c5ddff;
  line-height: 1.5;
}

h2 {
  margin-block: 0 1.1rem;
  font-size: 1.45rem;
}

.workshop-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.workshop-list li {
  min-width: 0;
}

.workshop-card {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  align-items: flex-start;
  padding: clamp(1.2rem, 3vw, 1.6rem);
  border: 1px solid #31435d;
  border-radius: 1rem;
  background: linear-gradient(145deg, #17243a, #101a2a 72%);
  box-shadow: 0 1.25rem 3.5rem rgb(0 0 0 / 18%);
}

.topic {
  margin: 0;
  color: #a9ceff;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.workshop-card h3 {
  margin: 0.85rem 0 0.45rem;
  font-size: 1.25rem;
  line-height: 1.3;
}

.description {
  margin: 0;
}

.date {
  margin-block: 1rem;
  color: #aebdd2;
  font-size: 0.9rem;
}

.rsvp-button {
  min-height: 2.75rem;
  margin-block-start: auto;
  padding: 0.7rem 1rem;
  border: 1px solid #6ca9ff;
  border-radius: 0.7rem;
  background: #2866b4;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.rsvp-button:hover:not(:disabled) {
  background: #347bd1;
}

.rsvp-button:focus-visible,
.guest-form input:focus-visible {
  outline: 3px solid #a9ceff;
  outline-offset: 3px;
}

.rsvp-button:disabled {
  border-color: #365b50;
  background: #18392f;
  color: #b7ebd2;
  cursor: default;
}

.guest-section {
  margin-block-start: 3rem;
  padding: clamp(1.2rem, 3vw, 1.75rem);
  border: 1px solid #31435d;
  border-radius: 1rem;
  background: #101a2a;
}

.guest-form label {
  display: block;
  margin-block-end: 0.65rem;
  font-weight: 650;
}

.form-row {
  display: flex;
  gap: 0.75rem;
}

.guest-form input {
  width: min(100%, 24rem);
  min-height: 2.75rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid #465a75;
  border-radius: 0.7rem;
  background: #09111f;
  color: #edf3ff;
}

.guest-form input::placeholder {
  color: #90a1b8;
}

.form-row .rsvp-button {
  margin: 0;
  white-space: nowrap;
}

.form-hint {
  margin: 0.65rem 0 0;
  font-size: 0.85rem;
}

@media (max-width: 54rem) {
  .workshop-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 38rem) {
  .workshop-list {
    grid-template-columns: 1fr;
  }

  .form-row {
    align-items: stretch;
    flex-direction: column;
  }

  .guest-form input {
    width: 100%;
  }

  .form-row .rsvp-button {
    align-self: flex-start;
  }
}
```

The RSVP demo stores reserved IDs and the guest-list message in React state. It does not contact a server or persist data after the page is refreshed. The `onRsvp` and `onGuestSubmit` props let child components report a user action to `App`, which owns the state. The RSVP button uses `type="button"` so it cannot accidentally submit a surrounding form. The guest form uses `type="submit"` and `preventDefault()` because React handles its submission.

---

## Follow an RSVP interaction

A click travels through this sequence:

1. A person activates the `Reserve a seat` button.
2. React calls `WorkshopCard`'s `handleRsvpClick`.
3. That handler calls the parent's `onRsvp` callback with the workshop ID.
4. `App` finds the workshop and updates `reservedIds` and `message`.
5. React renders `App` again with the new state.
6. The selected card receives `isReserved={true}`, so its button shows `Seat reserved` and becomes disabled.

The card does not directly edit `App`'s state. It reports the action through a callback. The parent decides how to update its data, then React updates the UI from the new state.

---

## Common mistakes and fixes

### Calling a handler during render

Wrong:

```jsx
<button onClick={handleClick()}>Save</button>
```

Correct:

```jsx
<button onClick={handleClick}>Save</button>
```

Add parentheses only when calling a function from inside the handler or when you intentionally create a wrapper:

```jsx
<button onClick={() => handleClick(item.id)}>Save</button>
```

### Mutating a normal variable and expecting the page to update

Changing a local variable does not schedule a React render. Use a state setter for information that affects visible UI.

### Mutating state in place

Do not call `reservedIds.push(workshopId)` and then set the same array. Return a new array from the state updater, as the complete example does.

### Using a div instead of a button

A clickable `<div>` has no built-in keyboard activation or button semantics. Use `<button>` for an action. Keep links for navigation and buttons for actions.

### Forgetting a form button's type

A `<button>` inside a form defaults to submit. Write `type="button"` for an independent action and `type="submit"` for the form's submit control.

### Confusing target and currentTarget

Use `event.target` to inspect where the event started. Use `event.currentTarget` for the element whose handler is running. They may differ when a nested child was clicked.

### Using stopPropagation to prevent a form submit

`stopPropagation()` affects parent event handlers. It does not cancel form submission. Use `preventDefault()` to stop the browser's default submit navigation.

### Using preventDefault to stop a parent handler

`preventDefault()` affects browser behavior. It does not prevent the event from bubbling. Use `stopPropagation()` only when ancestor handlers truly should not run.

### Forgetting native form validation

The browser checks required fields and supported input constraints before dispatching a valid submit event. Keep useful HTML constraints such as `required` and `type="email"` when they fit the form.

### Assuming an RSVP was saved to a server

State in this example only lasts while the app is open. A real reservation needs a server request, error handling, pending feedback, and server confirmation. Those topics appear later in the course.

---

## Practice

1. Add a fourth workshop with its own unique `id` and confirm the same `WorkshopCard` renders it.
2. Add a `Cancel reservation` action. Pass a new callback from `App` to the card and use a state setter to remove that workshop ID.
3. Add a `type="email"` field to `GuestNameForm`. Keep a visible label and use native validation.
4. Temporarily add an `onClick` handler to the list item and click the card button. Observe that the parent handler runs after the button handler. Remove the extra handler when done.
5. Use `event.target` and `event.currentTarget` in a button containing a nested `<span>`. Compare the two values when you click the text.
6. Add a parent click handler to the example panel, then use `stopPropagation()` only if clicking the button should not trigger that parent action.
7. Change the `message` text after a reservation and ensure the button's disabled state and label remain tied to `reservedIds`.

**Practice check:** Clicking a workshop reserves that workshop once, updates its button and the live message, and leaves other workshop buttons usable. Submitting a valid guest name does not reload the page, and the resulting message is announced.

---

## Quick self-check

1. **What does `onClick={handleClick}` do?** - It gives React a function to call when the click happens.

2. **Why is `onClick={handleClick()}` usually wrong?** - It calls the function while rendering instead of waiting for the click.

3. **How can a child tell its parent that a specific workshop was selected?** - Receive a callback prop such as `onRsvp` and call it with the workshop ID.

4. **What is state used for in the RSVP example?** - It stores information that changes and drives the updated label, disabled button, and message.

5. **What is the difference between `target` and `currentTarget`?** - `target` is where the event began; `currentTarget` is where the currently running handler is attached.

6. **What does event bubbling mean?** - The event can run handlers on the target and then on its ancestors.

7. **What does `stopPropagation()` do?** - It stops the event from continuing to ancestor handlers.

8. **What does `preventDefault()` do in the submit handler?** - It prevents the browser's default form navigation or reload.

9. **Does `preventDefault()` stop an event from bubbling?** - No. It only prevents the default browser behavior.

10. **Why should an action use a real button?** - A button already supports focus, keyboard activation, and button semantics.

---

## Key points

- JSX event props such as `onClick` and `onSubmit` receive functions.
- Pass a handler function without calling it during render.
- Wrap a handler in a callback when it needs an argument from the current item.
- Pass callback props from a parent when a child needs to report an action.
- Store changing UI data in state and use its setter to request an update.
- Use `event.target` for the originating element and `event.currentTarget` for the element with the active handler.
- Events can bubble to ancestor handlers. Stop propagation only when that parent behavior should not happen.
- Use `preventDefault()` when React takes over a browser default, such as a form navigation.
- Use semantic buttons and forms, with the right button `type`.
- The example stores reservations locally. A production reservation needs server-side handling and confirmation.

This chapter contains the React and JavaScript needed to wire clicks and form submissions to clear UI behavior. The next topic looks more deeply at building forms, validating them, and managing their fields.

---

## References

- [Responding to events](https://react.dev/learn/responding-to-events)
- [React form component](https://react.dev/reference/react-dom/components/form)
- [React input component](https://react.dev/reference/react-dom/components/input)
- [Quick Start](https://react.dev/learn)
- [Vite guide](https://vite.dev/guide/)
