# 057 - React Actions for Forms and Pending UI

**Course section:** Working with forms and asynchronous updates<br>
**Prerequisites:** React 19, controlled forms, state, and API requests. See [React forms](026-react-forms.md), [Manage component state with useState](044-react-use-state.md), [Fetch API data in React](052-fetch-api-data-in-react.md), and [Send data to APIs in React](053-send-data-to-apis-in-react.md).<br>
**Core idea:** React Actions connect asynchronous work to form submission and UI state. `useActionState` stores the result and pending state, `useFormStatus` gives a nested control the parent form's status, and `useOptimistic` can show a temporary result while an Action is running.

<hr>

<p align="left"><a href="056-accessibility-essentials-for-react.md">Previous: Accessibility essentials for React</a></p>
<p align="right"><a href="../README.md#start-here">More chapters</a></p>

<hr clear="all">

Submitting a form to a server takes time. The interface should prevent duplicate actions, show that work is happening, preserve the person's input if something fails, and confirm success only after the request succeeds.

React 19 adds form Actions that help coordinate this work. This chapter builds a comment form with `useActionState` and `useFormStatus`, then adds a Like button that uses `useOptimistic` while saving.

These APIs are useful patterns, not a replacement for learning `onSubmit`, `fetch`, and state. They are available in React 19 and later. The form action in this browser-only Vite example still runs in the browser. A function passed to a form does not become a secure server function by itself.

---

## What you will learn

- Pass an async action function to a React form.
- Use `useActionState` to get returned action data, a form action, and a pending flag.
- Read the parent form's pending state inside a nested submit button with `useFormStatus`.
- Return expected validation and request errors as action state.
- Use `useOptimistic` for temporary feedback and commit the real value after success.
- Distinguish a client-side Action from a framework-provided Server Function.

---

## What React calls an Action

An Action is a function that performs an update and can be asynchronous. React can run it in a Transition so the interface can stay responsive while work is pending. In React 19, a function passed to a form's `action` prop is called when the form submits and receives a `FormData` object.

An Action can validate values, call an API, and return a result. `useActionState` connects that result to rendering. An Action does not remove the need to handle network errors or validate sensitive data on a trusted server.

## Build a comment form with `useActionState`

This example submits a comment to a practice API. The practice service returns a fake response and does not permanently save the comment. The app displays a message based on the response, and it keeps controlled field values if the action fails.

Create or replace `src/App.jsx` with the code below.

### `src/App.jsx`

```jsx
import { startTransition, useActionState, useOptimistic, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import './App.css';

const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';
const initialActionState = { status: 'idle', message: '' };

async function sendComment(_previousState, formData) {
  const name = String(formData.get('name') ?? '').trim();
  const message = String(formData.get('message') ?? '').trim();

  if (!name || !message) {
    return {
      status: 'error',
      message: 'Add your name and a comment before sending.',
    };
  }

  try {
    const response = await fetch(POSTS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify({ title: `Comment from ${name}`, body: message, userId: 1 }),
    });

    if (!response.ok) {
      return {
        status: 'error',
        message: `The comment could not be sent. Server status: ${response.status}.`,
      };
    }

    return {
      status: 'success',
      message: `Thanks, ${name}. The practice API accepted a sample response.`,
    };
  } catch {
    return {
      status: 'error',
      message: 'The request could not reach the server. Check your connection and try again.',
    };
  }
}

async function saveLike(nextValue) {
  const response = await fetch(`${POSTS_URL}/1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ liked: nextValue }),
  });

  if (!response.ok) {
    throw new Error(`The Like could not be saved. Server status: ${response.status}.`);
  }
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Sending comment...' : 'Send comment'}
    </button>
  );
}

function CommentForm() {
  const [actionState, formAction, isPending] = useActionState(
    sendComment,
    initialActionState
  );
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  return (
    <section className="panel" aria-labelledby="comment-title">
      <h2 id="comment-title">Leave a comment</h2>
      <p>Your comment will be sent to a practice endpoint. It is not stored permanently.</p>

      <form action={formAction} className="comment-form">
        <label htmlFor="comment-name">Name</label>
        <input
          id="comment-name"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={60}
          disabled={isPending}
        />

        <label htmlFor="comment-message">Comment</label>
        <textarea
          id="comment-message"
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          minLength={3}
          maxLength={500}
          rows={4}
          disabled={isPending}
        />

        <SubmitButton />
      </form>

      {isPending && <p role="status">Sending your comment...</p>}
      {actionState.status === 'error' && <p className="error-message" role="alert">{actionState.message}</p>}
      {actionState.status === 'success' && <p className="success-message" role="status">{actionState.message}</p>}
    </section>
  );
}

function LikeButton() {
  const [liked, setLiked] = useState(false);
  const [optimisticLiked, setOptimisticLiked] = useOptimistic(liked);
  const [isPending, startAction] = useTransition();
  const [errorMessage, setErrorMessage] = useState('');

  function handleClick() {
    const nextValue = !optimisticLiked;
    setErrorMessage('');

    startAction(async () => {
      setOptimisticLiked(nextValue);

      try {
        await saveLike(nextValue);
        startTransition(() => setLiked(nextValue));
      } catch {
        startTransition(() => {
          setErrorMessage('Your Like was not saved. The displayed value has been restored.');
        });
      }
    });
  }

  return (
    <section className="panel" aria-labelledby="like-title">
      <h2 id="like-title">Support this workshop</h2>
      <p>The Like changes immediately while the request is in progress.</p>
      <button
        type="button"
        className="like-button"
        aria-pressed={optimisticLiked}
        onClick={handleClick}
        disabled={isPending}
      >
        {isPending ? 'Saving...' : optimisticLiked ? 'Liked' : 'Like this workshop'}
      </button>
      {errorMessage && <p className="error-message" role="alert">{errorMessage}</p>}
    </section>
  );
}

export default function App() {
  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">OpenBench community</p>
        <h1>Share your workshop feedback</h1>
        <p>Send a comment or let the team know that this topic was useful.</p>
      </header>

      <div className="feature-grid">
        <CommentForm />
        <LikeButton />
      </div>
    </main>
  );
}
```

## Style the example

Replace `src/App.css` with these responsive styles:

### `src/App.css`

```css
:root {
  font-family: system-ui, sans-serif;
  color: #1b2638;
  background: #f3f6fb;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  margin: 0;
}

button,
input,
textarea {
  font: inherit;
}

button {
  min-height: 2.75rem;
  padding: 0.6rem 0.9rem;
  border: 0;
  border-radius: 0.55rem;
  color: white;
  background: #2459c4;
  cursor: pointer;
}

button:disabled {
  cursor: wait;
  opacity: 0.65;
}

button:focus-visible,
input:focus-visible,
textarea:focus-visible {
  outline: 3px solid #91b7ff;
  outline-offset: 2px;
}

.page-shell {
  width: min(100% - 2rem, 64rem);
  margin: 0 auto;
  padding: 3rem 0;
}

.page-heading {
  margin-bottom: 1.5rem;
}

.page-heading h1,
.page-heading p,
.panel h2 {
  margin-top: 0;
}

.eyebrow {
  color: #425f94;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.feature-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(15rem, 1fr);
  align-items: start;
  gap: 1rem;
}

.panel {
  padding: 1.25rem;
  border: 1px solid #d6deec;
  border-radius: 0.9rem;
  background: white;
  box-shadow: 0 0.4rem 1.3rem rgb(21 40 75 / 6%);
}

.comment-form {
  display: grid;
  gap: 0.6rem;
}

.comment-form label {
  margin-top: 0.5rem;
  font-weight: 650;
}

.comment-form input,
.comment-form textarea {
  width: 100%;
  padding: 0.7rem;
  border: 1px solid #aebbd0;
  border-radius: 0.5rem;
  color: inherit;
  background: white;
}

.error-message,
.success-message {
  padding: 0.75rem;
  border-radius: 0.5rem;
}

.error-message {
  color: #7e2028;
  background: #fff0f0;
}

.success-message {
  color: #16542e;
  background: #e3f5e9;
}

@media (max-width: 42rem) {
  .page-shell {
    padding: 1.5rem 0;
  }

  .feature-grid {
    grid-template-columns: 1fr;
  }
}
```

## Read the form action state

The first value from `useActionState` is the latest value returned by `sendComment`. The second is the action function passed to the form. The third is a boolean that stays true while this Action is pending:

```js
const [actionState, formAction, isPending] = useActionState(
  sendComment,
  { status: 'idle', message: '' }
);
```

When connected to `<form action={formAction}>`, React sends the submitted `FormData` to the action and runs it in a Transition. The action function receives the previous action state first, then `FormData`. The returned object becomes the next action state and drives the success or error message.

The example returns expected failures as normal state instead of throwing. A missing field or unavailable API is something the interface can explain and let the person retry. Unexpected programming errors can be thrown and handled by an Error Boundary.

## Read form pending state with `useFormStatus`

`SubmitButton` calls `useFormStatus` and reads the `pending` value of its nearest parent form. It must be a child rendered inside that form. Calling the Hook in `CommentForm` itself would not read the form that `CommentForm` is about to return, because the Hook can only see a parent form above the component that calls it.

The example also uses `isPending` from `useActionState` to disable the controlled inputs and show a status message. Both pending values describe the same form submission, but they are available at different places:

- Use `isPending` in the component that called `useActionState`.
- Use `useFormStatus` in a nested submit button or other child that needs its parent form's status.

Do not create a second form around the submit button. A nested HTML form is invalid and would make the status Hook read the wrong form.

## Use controlled fields when you need to keep their values

React resets uncontrolled form fields after a function Action succeeds. An Action that resolves with an error object still completed as a function, so do not depend on uncontrolled-field reset behavior to distinguish a server validation error from a successful save.

The example uses controlled fields with `value` and `onChange`. Their values stay in component state after a failed request. You can clear them deliberately after a confirmed success if that is what the feature needs. Keep field names on the inputs: React uses those names to include values in the submitted `FormData`.

## Show a temporary result with `useOptimistic`

The Like button displays the next value immediately while the API request is pending. `useOptimistic` holds that temporary value during the Action. If saving succeeds, the component updates its real `liked` state. If saving fails, the Action ends without changing that real state, so React returns the display to the last confirmed value.

The Like handler uses `useTransition` to start an async Action and get a pending flag. Inside that Action it calls `setOptimisticLiked`. After the network request finishes, the real state update is wrapped in `startTransition` so it remains part of transition work after the `await`.

Use optimistic updates only when you can explain what appears immediately and what the user sees if the server rejects the change. For purchases, destructive operations, or changes that must be confirmed before display, waiting for success may be clearer.

## Client Actions and Server Functions are different

In this Vite project, `sendComment` and `saveLike` are ordinary JavaScript functions that run in the browser. The browser sends a request to an API. Anyone can inspect browser code and requests, so private credentials and trusted validation belong on a server.

Some React frameworks support **Server Functions** that execute on a server. Their setup, serialization rules, authentication, and security requirements depend on the framework. A form action function in an ordinary client component is not automatically a Server Function.

## Common mistakes

- **Calling `useActionState` or `useOptimistic` outside the component's top level:** call Hooks unconditionally at the top of a function component or custom Hook.
- **Calling the action without an Action context:** pass the `useActionState` result to a form `action` prop or call it inside a Transition.
- **Calling `useFormStatus` in the form's own component:** place it in a component rendered inside the form.
- **Forgetting `name` on an input:** named controls are included in the `FormData` passed to a form action.
- **Throwing for expected validation errors:** return a state object for failures the UI can explain; reserve thrown errors for unexpected failures handled by an Error Boundary.
- **Assuming optimistic state is saved data:** it is temporary. Update the real source of truth only after the server confirms success.
- **Leaving the source value unchanged after optimism:** the optimistic value will revert to the unchanged prop or state when the Action ends.
- **Assuming a client Action is private server code:** client code and its network requests are visible to the person using the browser.
- **Treating a fake API response as persistent storage:** the practice endpoint does not keep writes after a reload.

## Practice

1. Add a maximum comment length and return a clear validation message when it is exceeded.
2. Keep the form fields disabled while pending, then remove that restriction and explain whether repeated submissions should be allowed in your design.
3. Simulate an API rejection in `sendComment`. Confirm that the error appears and the controlled input values remain.
4. Make `saveLike` fail once. Confirm that the optimistic label reverts and an error message appears.
5. Replace the practice endpoint with your own API. Check that authentication and validation happen on the server.

## Check your understanding

1. What are the three values returned by `useActionState`?
2. What arguments does the action receive when dispatched by a form?
3. Why must a component using `useFormStatus` be rendered inside the form?
4. What is the difference between optimistic state and confirmed application state?
5. Does passing a browser function to `<form action>` make it run securely on a server?

You are ready to continue when you can use an Action for a form, show its pending and result states, and explain when an optimistic update should return to the last confirmed value.

---

## Summary

- React 19 form Actions run an async function with submitted `FormData` and coordinate submission work in a Transition.
- `useActionState` provides the latest action result, a form action function, and an `isPending` flag.
- `useFormStatus` reads the pending state of a parent form from a child component inside that form.
- Return expected validation and request failures as displayable state; use an Error Boundary for unexpected rendering or programming failures.
- `useOptimistic` displays a temporary result during an Action. Update the real source of truth after the server confirms the change.
- Keep controlled values when failures should preserve user input.
- A client-side form Action remains browser code. Use a trusted server for private secrets and important validation.

<hr>

<p align="left"><a href="056-accessibility-essentials-for-react.md">Previous: Accessibility essentials for React</a></p>
<p align="right"><a href="../README.md#start-here">More chapters</a></p>

<hr clear="all">
