# 005 - Create Forms That Work

**Level:** Beginner<br>
**Course section:** Core foundations<br>
**Prerequisites:** Basic JavaScript objects, functions, arrays, HTML, CSS, a terminal, and npm<br>
**Core idea:** A form collects related information. Use semantic HTML controls, choose whether the browser or React owns each field's current value, validate the submitted data, and give clear feedback while the form is being handled.

This chapter is self-contained. It does not require an earlier React lesson. It builds a workshop signup form and explains labels, inputs, controlled and uncontrolled fields, validation, pending and error feedback, reset behavior, file selection, and React form Actions.

**Version note:** The main form works with stable React function components and ordinary JavaScript. The optional `useActionState`, `useFormStatus`, and `useOptimistic` examples require React 19 or a compatible release. Examples do not use TypeScript.

---

## What you will learn

By the end of this chapter, you should be able to:

- Build forms from labels, inputs, selects, textareas, buttons, and fieldsets.
- Choose controlled or uncontrolled fields for a clear reason.
- Read submitted values with `FormData`.
- Use built-in browser constraints and add useful custom errors.
- Show pending, success, and failure feedback.
- Reset controlled and uncontrolled fields correctly.
- Handle file selection without trying to control a file input's value.
- Recognize when React form Actions can reduce manual submission code.

---

## Start a standalone practice app

If you already have a Vite React app, use it. Otherwise, create one:

```bash
npm create vite@latest openbench-signup -- --template react
cd openbench-signup
npm install
npm run dev
```

Open the local address printed by Vite. Keep the development server running while editing. Replace `src/main.jsx`, `src/App.jsx`, and `src/index.css` with the examples in this chapter. Vite already includes the page root and loads `src/main.jsx`.

A component is a capitalized function that returns JSX. JSX uses braces to insert JavaScript expressions. A component receives parent values through props. React's `useState` Hook stores information that can change and provides a setter that updates the screen. The complete example uses these basics directly and explains the form-specific details below.

---

## Build a semantic form

Use a real `<form>` for a group of related fields. Each control needs a meaningful `name` so the browser can include it in form data. Give every control a visible `<label>` connected with a matching `htmlFor` and `id`.

```jsx
<form>
  <label htmlFor="full-name">Full name</label>
  <input id="full-name" name="fullName" type="text" />

  <label htmlFor="email">Email</label>
  <input id="email" name="email" type="email" />

  <button type="submit">Join</button>
</form>
```

Clicking a connected label focuses its field, and assistive technology can announce the label with that control. A placeholder is a hint, not a replacement for a label.

Use the appropriate control for the information:

| Information | Control | Practical notes |
| --- | --- | --- |
| One-line text | `<input type="text">` | Add `name`, a label, and suitable length constraints. |
| Email address | `<input type="email">` | The browser can check basic email syntax. |
| One choice from a menu | `<select>` | Put the controlled `value` on the select, not `selected` on an option. |
| Longer text | `<textarea>` | Use `value` or `defaultValue`; do not put its value in children. |
| Yes or no | `<input type="checkbox">` | A controlled checkbox uses `checked`, not `value`. |
| One choice from a small set | Radio inputs | Give related radios the same `name` and distinct `value` values. |
| Local file | `<input type="file">` | Read the selected `File` from `files`; the field is uncontrolled. |

Group related radio controls with `<fieldset>` and explain the group using `<legend>`. Use a visible label for every individual radio option too.

A button inside a form submits by default. Use `type="submit"` for the submit action and `type="button"` for a button that does something else, such as clearing a draft. This prevents an unrelated button from submitting the form by accident.

---

## Choose controlled or uncontrolled fields

A field can be managed by React or left under the browser's control. Both approaches are useful. Choose one approach for each field and keep it consistent for that field's lifetime.

### Controlled fields

A **controlled field** gets its current value from React state. The input reports edits through `onChange`, and the handler updates that state:

```jsx
import { useState } from 'react';

function NameField() {
  const [name, setName] = useState('');

  return (
    <label>
      Your name
      <input
        name="name"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
    </label>
  );
}
```

The state value is the source of truth. React sends it to the input through `value`; the user edit comes back through `onChange`. Update the value synchronously in the change handler. Otherwise, React will put the old value back into the field.

For a text field, use a string from the first render, often `''`. For a checkbox, use a boolean with `checked`. Do not start with `undefined` and later switch to a string or boolean.

A controlled field is useful when the interface needs the current value before submission, such as to show a live character count, enable a related control, or validate as the person types. For a form that only needs values on submit, controlling every field may add state work without a practical benefit.

### Uncontrolled fields

An **uncontrolled field** keeps its live value in the browser. React can provide an initial value with `defaultValue` or `defaultChecked`, but it does not control later edits:

```jsx
<form onSubmit={handleSubmit}>
  <label htmlFor="nickname">Nickname</label>
  <input id="nickname" name="nickname" defaultValue="" />
  <button type="submit">Continue</button>
</form>
```

Read its submitted value from the form:

```jsx
function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const nickname = String(formData.get('nickname') || '').trim();

  console.log(nickname);
}
```

Use an uncontrolled form when you only need the values at submission and can rely on browser form behavior. `FormData` reads named controls without a separate state variable for every field.

Do not provide both `value` and `defaultValue` for the same field. Do not switch a field between controlled and uncontrolled while it is mounted. For a select, put `value` or `defaultValue` on `<select>`. For a textarea, use `value` or `defaultValue`, not child text.

---

## Read form data with FormData

`FormData` is a browser API that collects the successful controls in a form. A control generally needs a `name` to be included. Unchecked checkboxes and radio buttons are omitted. Checked controls contribute their values. A selected file contributes a `File` object.

```jsx
function handleSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);

  const name = String(formData.get('fullName') || '');
  const email = String(formData.get('email') || '');
  const topics = formData.getAll('topics');

  console.log({ name, email, topics });
}
```

`get(name)` returns one value or `null`. `getAll(name)` returns every value for a name, which is useful for repeated checkboxes or a multiple select. Values may be strings or `File` objects, so check the field type before treating a value as text.

For a controlled form, it is also valid to submit from the state object. For an uncontrolled form, reading `FormData` is often the simplest option. Avoid storing the same field value in state and separately treating the DOM as a second source of truth unless the UI has a clear need for both.

---

## Validate fields and show useful errors

Start with native HTML validation where it fits. Common attributes include:

- `required` for a required field.
- `type="email"` for a basic email format check.
- `minLength` and `maxLength` for text length.
- `min`, `max`, and `step` for numeric or date ranges.
- `pattern` for a simple format rule.

The browser blocks an invalid form submission and helps identify a field that needs attention. Add custom validation for rules the browser cannot know, such as whether a workshop seat is still available.

Client-side validation improves the experience but does not secure data. A server must validate submitted values again before trusting, storing, or acting on them.

If you render custom errors, connect them to their fields. Mark the field invalid and provide the error text with `aria-describedby`. A status message can announce success or a form-level result. Keep errors specific and tell the person what to fix.

The complete example below uses `noValidate` so its custom error messages run for the entire submit attempt. It still places `required`, `type`, and length attributes on controls so their meaning is clear. If you want browser-native blocking instead, remove `noValidate` and let browser validation handle those constraints before your submit handler runs.

---

## Track pending work and reset fields

When submission takes time, show that the form is working. Disable duplicate submissions, change the button label, and announce a concise status. Do not leave a button permanently disabled after a failed request.

A controlled form resets by returning React state to its initial values:

```jsx
function handleReset() {
  setForm(initialForm);
  setErrors({});
  setStatus('Form cleared.');
}
```

An uncontrolled form can use its browser reset behavior:

```jsx
event.currentTarget.reset();
```

A native reset does not change React state for controlled fields. If a form mixes both field types, reset the uncontrolled DOM fields and set controlled state back to its initial values. Avoid using a submit button for reset behavior.

If a real request can fail, show a useful error and preserve the entered values so the person can correct or retry. Clear success and error messages when a new submission begins, so old feedback does not look like the result of the current attempt.

In the demo, `async` lets the submit handler use `await`. Awaiting the timer pauses this handler while the browser remains usable. The `finally` block clears the pending flag even if the work later becomes a request that fails. This example's timer cannot fail and does not represent a real server.

---

## Build the complete controlled signup form

This local demo includes text, email, select, textarea, and checkbox fields. It validates values, displays field errors, shows a pending state, and resets only after success. The delay simulates a request; it does not send data to a server.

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

const initialForm = {
  fullName: '',
  email: '',
  experience: 'beginner',
  goals: '',
  wantsUpdates: false,
};

function validate(form) {
  const errors = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Enter a name with at least two characters.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(form.email.trim())) {
    errors.email = 'Enter an email address in a format like name@example.com.';
  }

  if (form.goals.trim().length > 300) {
    errors.goals = 'Keep your note to 300 characters or fewer.';
  }

  return errors;
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isPending, setIsPending] = useState(false);
  const [status, setStatus] = useState('');

  function handleChange(event) {
    const { name, type, value, checked } = event.currentTarget;
    const nextValue = type === 'checkbox' ? checked : value;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: nextValue,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: '',
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('');

    const nextErrors = validate(form);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsPending(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      setStatus('Thanks, ' + form.fullName.trim() + '. Your practice signup is ready.');
      setForm(initialForm);
    } finally {
      setIsPending(false);
    }
  }

  function handleReset() {
    setForm(initialForm);
    setErrors({});
    setStatus('Form cleared.');
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">OpenBench / Learn together</p>
        <h1>Join a workshop</h1>
        <p className="intro">
          Tell us a little about yourself and what you want to practice.
        </p>
      </header>

      <form className="signup-form" noValidate onSubmit={handleSubmit}>
        {Object.keys(errors).length > 0 && (
          <p className="field-error" role="alert">
            Please correct the highlighted fields before continuing.
          </p>
        )}

        <div className="field">
          <label htmlFor="full-name">Full name</label>
          <input
            id="full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            value={form.fullName}
            onChange={handleChange}
            disabled={isPending}
            required
            minLength={2}
            maxLength={60}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'full-name-error' : undefined}
          />
          {errors.fullName && (
            <p className="field-error" id="full-name-error">
              {errors.fullName}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            disabled={isPending}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p className="field-error" id="email-error">
              {errors.email}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="experience">Your experience</label>
          <select
            id="experience"
            name="experience"
            value={form.experience}
            onChange={handleChange}
            disabled={isPending}
          >
            <option value="beginner">I am just starting</option>
            <option value="some-practice">I have tried a few things</option>
            <option value="experienced">I have built projects before</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="goals">What would you like to practice?</label>
          <textarea
            id="goals"
            name="goals"
            rows={4}
            value={form.goals}
            onChange={handleChange}
            disabled={isPending}
            aria-invalid={Boolean(errors.goals)}
            aria-describedby={errors.goals ? 'goals-error' : 'goals-help'}
          />
          <p className="field-hint" id="goals-help">
            Optional. Use up to 300 characters.
          </p>
          {errors.goals && (
            <p className="field-error" id="goals-error">
              {errors.goals}
            </p>
          )}
        </div>

        <label className="checkbox-field" htmlFor="updates">
          <input
            id="updates"
            name="wantsUpdates"
            type="checkbox"
            checked={form.wantsUpdates}
            onChange={handleChange}
            disabled={isPending}
          />
          <span>Email me about future workshops</span>
        </label>

        <div className="form-actions">
          <button
            className="button button-secondary"
            type="button"
            onClick={handleReset}
            disabled={isPending}
          >
            Clear form
          </button>
          <button className="button" type="submit" disabled={isPending}>
            {isPending ? 'Sending...' : 'Join the workshop'}
          </button>
        </div>

        <p className="form-hint" role="status" aria-live="polite">
          {isPending ? 'Sending your signup...' : status}
        </p>
      </form>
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
    radial-gradient(ellipse at 12% 0%, #1b3154 0, transparent 42%),
    #09111f;
}

button,
input,
select,
textarea {
  font: inherit;
}

.page {
  width: min(100% - 2rem, 48rem);
  margin-inline: auto;
  padding-block: clamp(3rem, 8vw, 6rem);
}

.page-header {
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
  font-size: clamp(2.5rem, 7vw, 4.25rem);
  line-height: 1;
  letter-spacing: -0.05em;
}

.intro {
  max-width: 55ch;
  color: #bdcbe0;
  font-size: 1.1rem;
  line-height: 1.7;
}

.signup-form {
  display: grid;
  gap: 1.25rem;
  padding: clamp(1.25rem, 4vw, 2rem);
  border: 1px solid #31435d;
  border-radius: 1rem;
  background: linear-gradient(145deg, #17243a, #101a2a 72%);
  box-shadow: 0 1.25rem 3.5rem rgb(0 0 0 / 18%);
}

.field {
  display: grid;
  gap: 0.45rem;
}

.field label,
.checkbox-field {
  color: #edf3ff;
  font-weight: 650;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  min-height: 2.8rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid #465a75;
  border-radius: 0.65rem;
  background: #09111f;
  color: #edf3ff;
}

.field textarea {
  min-height: 7rem;
  resize: vertical;
}

.field input:focus-visible,
.field select:focus-visible,
.field textarea:focus-visible,
.checkbox-field input:focus-visible,
.button:focus-visible {
  outline: 3px solid #9bc4ff;
  outline-offset: 3px;
}

[aria-invalid="true"] {
  border-color: #ff9ca7;
}

.field-hint,
.field-error,
.form-hint {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.5;
}

.field-hint {
  color: #a9bad2;
}

.field-error {
  color: #ffb5bd;
}

.checkbox-field {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  line-height: 1.5;
}

.checkbox-field input {
  width: 1.1rem;
  height: 1.1rem;
  margin-block-start: 0.15rem;
  accent-color: #73adff;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
}

.button {
  min-height: 2.8rem;
  padding: 0.7rem 1rem;
  border: 1px solid #6ca9ff;
  border-radius: 0.7rem;
  background: #2866b4;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.button:hover:not(:disabled) {
  background: #347bd1;
}

.button-secondary {
  border-color: #52647e;
  background: #1a273a;
}

.button:disabled {
  opacity: 0.65;
  cursor: wait;
}

.form-hint {
  min-height: 1.4em;
  color: #a9ceff;
}

@media (max-width: 36rem) {
  .form-actions {
    flex-direction: column-reverse;
  }

  .button {
    width: 100%;
  }
}
```

The form stores text, select, textarea, and checkbox values in React state. The shared `handleChange` reads `name`, `type`, `value`, and `checked` from the field that changed. The checkbox uses `checked`; text-like inputs use `value`.

The form deliberately uses `noValidate` and calls `validate()` itself, so the person can see the custom field messages. It keeps the values after an invalid attempt. A valid demo submission shows a pending message, waits briefly, shows success, and clears state. There is no network request, account creation, or saved registration in this example.

---

## Work with checkboxes, radio groups, and multiple choices

Checkboxes represent independent yes-or-no values. A controlled checkbox uses `checked` and reads `event.currentTarget.checked`, not the string-valued `value`:

```jsx
<input
  type="checkbox"
  name="wantsUpdates"
  checked={wantsUpdates}
  onChange={(event) => setWantsUpdates(event.currentTarget.checked)}
/>
```

Radio buttons represent one choice from a group. Give them the same `name` and different values. In controlled code, each radio's `checked` value compares the selected state with that option:

```jsx
<fieldset>
  <legend>Preferred session</legend>

  <label>
    <input
      type="radio"
      name="session"
      value="morning"
      checked={session === 'morning'}
      onChange={() => setSession('morning')}
    />
    Morning
  </label>

  <label>
    <input
      type="radio"
      name="session"
      value="afternoon"
      checked={session === 'afternoon'}
      onChange={() => setSession('afternoon')}
    />
    Afternoon
  </label>
</fieldset>
```

A controlled select places its `value` and `onChange` on the `<select>`:

```jsx
<select
  name="experience"
  value={experience}
  onChange={(event) => setExperience(event.currentTarget.value)}
>
  <option value="beginner">Beginner</option>
  <option value="experienced">Experienced</option>
</select>
```

A controlled textarea uses the same value and change pattern as a text input:

```jsx
<textarea
  name="goals"
  value={goals}
  onChange={(event) => setGoals(event.currentTarget.value)}
/>
```

For a multiple select or repeated checkbox name, use an array in controlled state and read all selected values from `FormData` with `getAll(name)` when using an uncontrolled form.

---

## Handle file selection

A file input is uncontrolled. The browser owns the selected file, and scripts cannot set its value to an arbitrary local file path. Read selected files from the input's `files` property:

```jsx
function AttachmentField() {
  function handleFileChange(event) {
    const file = event.currentTarget.files?.[0];

    if (file) {
      console.log(file.name, file.size, file.type);
    }
  }

  return (
    <label>
      Optional image
      <input
        type="file"
        name="photo"
        accept="image/png,image/jpeg"
        onChange={handleFileChange}
      />
    </label>
  );
}
```

`accept` helps the file picker show likely file types, but it is not security validation. Check file size and type on the server too. A user can alter client-side values.

For form submission, `new FormData(form)` includes a selected file under its `name`. The value returned by `formData.get('photo')` is a `File` when a file was selected. An empty file control may contribute an empty `File`; if the field is absent from the form data, `get()` returns `null`. Inspect the result before uploading it.

Do not render a file field with a controlled `value` prop. To clear its selection, reset the uncontrolled form or explicitly clear the input through a ref. Keep the browser in control of which local file is selected.

---

## Optional React 19 form Actions

For a simple client-side form, a normal `onSubmit` handler is still useful: call `preventDefault()`, read the form, validate it, and manage pending and error state yourself.

React 19 also supports passing a function to a form's `action` prop. React calls the function with the submitted `FormData` inside an Action, tracks pending work when used with `useActionState`, and resets uncontrolled fields after a successful Action. This is not the same as a server endpoint. A client function still runs in the browser. Server Actions require a framework or environment that supports them.

### Use `useActionState` for result and pending state

`useActionState` calls an Action with its previous result and the submitted value. When it is used as a form action, the submitted value is `FormData`. It returns the latest result, a dispatcher to use as the form action, and an `isPending` flag:

```jsx
import { useActionState } from 'react';

async function joinAction(_previousState, formData) {
  const name = String(formData.get('name') || '').trim();

  await new Promise((resolve) => window.setTimeout(resolve, 500));
  return { message: 'Thanks, ' + name + '. Your signup is ready.' };
}

function ActionSignupForm() {
  const [state, formAction, isPending] = useActionState(
    joinAction,
    { message: '' },
  );

  return (
    <form action={formAction}>
      <label htmlFor="action-name">Your name</label>
      <input id="action-name" name="name" minLength={2} required />

      <button type="submit" disabled={isPending}>
        {isPending ? 'Sending...' : 'Join'}
      </button>

      <p role="status">{state.message}</p>
    </form>
  );
}
```

The Action must return a result on every path. This short example relies on native `required` and `minLength` checks before submission; a real Action must validate again on the server. If you pass an Action returned by `useActionState` to a form, React supplies the submitted `FormData` to it. A successful form Action resets uncontrolled fields. Controlled inputs still need their React state reset by your code.

Use this pattern when the Action result and pending status belong with that form. Do not also add an `onSubmit` handler that prevents the same submission unless you intentionally choose to handle the submit manually instead.

### Read the nearest form's pending state with `useFormStatus`

A reusable submit button can read the status of the form that contains it:

```jsx
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Sending...' : 'Send'}
    </button>
  );
}

function ContactForm({ action }) {
  return (
    <form action={action}>
      <label htmlFor="contact-email">Email</label>
      <input id="contact-email" name="email" type="email" required />
      <SubmitButton />
    </form>
  );
}
```

`SubmitButton` must render inside the form whose status it reads. Calling `useFormStatus` in the same component that returns the form will not read that form's pending state.

### Use `useOptimistic` only when immediate feedback helps

Optimistic UI temporarily shows the expected result while an Action is still running. If the Action fails or does not update the real state, React returns to the current real value. Use this when the UI can confidently predict the result, such as showing a message as "sending". Do not use it as a replacement for server confirmation or error handling.

This small pattern adds an item optimistically while a form Action saves it:

`saveMessage` is an async prop that persists the text and resolves with a saved
message object containing a stable `id` and the saved `text`.

```jsx
import { useOptimistic, useState } from 'react';

function MessageForm({ saveMessage }) {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [visibleMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (currentMessages, message) => [
      ...currentMessages,
      { ...message, pending: true },
    ],
  );

  async function sendMessage(formData) {
    const text = String(formData.get('message') || '').trim();

    if (!text) {
      return;
    }

    setError('');
    const optimisticMessage = { id: crypto.randomUUID(), text };
    addOptimisticMessage(optimisticMessage);

    try {
      const savedMessage = await saveMessage(text);
      setMessages((currentMessages) => [...currentMessages, savedMessage]);
    } catch {
      setError('The message could not be sent. Try again.');
    }
  }

  return (
    <>
      <ul>
        {visibleMessages.map((message) => (
          <li key={message.id}>
            {message.text} {message.pending && <span>Sending...</span>}
          </li>
        ))}
      </ul>

      {error && <p role="alert">{error}</p>}

      <form action={sendMessage}>
        <label htmlFor="message">Message</label>
        <input id="message" name="message" required />
        <button type="submit">Send</button>
      </form>
    </>
  );
}
```

The function passed to `action` is an Action, so it can call the optimistic setter while React tracks the pending submission. The example creates a stable ID once when a message is submitted, not while rendering the list. If saving fails, the temporary item disappears and the error message explains what happened. Keep optimistic UI simple: if the result cannot be predicted, wait for the server response instead.

---

## Common mistakes and fixes

### Passing value without a change handler

If a field has `value={name}`, React controls its value. Update `name` in `onChange`. If you only need an initial value, use `defaultValue` instead.

### Using value on a checkbox

Use `checked` for a checkbox or radio button. Use `value` for text and for the data submitted by a selected radio option.

### Forgetting name

`FormData` and normal browser submission use a control's `name`. An input with only an `id` can be labelled, but it will not be available under a name in submitted form data.

### Using a placeholder instead of a label

Placeholders disappear as the field is filled and may be hard to perceive. Keep a visible, connected label.

### Putting selected on an option

In React, select the value on `<select>` using `value` or `defaultValue`. Do not put a `selected` attribute on an `<option>`.

### Putting textarea text between its tags

Use `<textarea value={text}>` or `<textarea defaultValue="Initial note" />`. React textarea content is not supplied as children.

### Clearing a controlled field with form.reset()

The browser reset does not update the state that controls the field. Set state back to the initial form values too.

### Showing an error without connecting it to a field

Give the error an `id`, set `aria-invalid` when the field has an error, and reference the error with `aria-describedby`.

### Assuming client-side checks are secure

Client-side validation can be bypassed. Validate all important values again on the server before storing them or performing a sensitive action.

### Trying to set a file input's value

The browser must stay in control of local file selection. Read `input.files`, and do not set a file path through `value`.

### Showing a spinner but allowing duplicate submissions

Disable the submit button while pending and ensure the pending state becomes false after both success and failure.

---

## Practice

1. Add a radio group that lets a learner choose a morning or afternoon session. Use a fieldset, legend, shared name, and distinct values.
2. Add a message textarea with a visible character count. Choose a controlled field because the interface needs its live value.
3. Add a second checkbox for accessibility needs. Read its boolean from `checked`.
4. Add an optional image upload. Show the selected filename and explain why the field is uncontrolled.
5. Add a server-like failure path to the demo. Show an error and keep the entered form values so the person can retry.
6. Adapt the form to use `FormData` and uncontrolled fields. Compare the amount of state and the behavior you need.
7. If using React 19, rewrite a simple submission with `useActionState` and show a pending button label.
8. Use `useOptimistic` only for a result that can be predicted before the save finishes. Make the fallback behavior clear.

**Practice check:** Every input has a label and name. Validation errors identify the field to fix. Pending state prevents duplicate submits. A successful reset clears the right values, while a failure preserves them. File controls are never given a programmatic file path.

---

## Quick self-check

1. **When should a field be controlled?** - When React needs its current value to drive other UI or validation while the person edits.

2. **When is an uncontrolled field a good choice?** - When the browser can hold the value and the app only needs to read it at submission.

3. **What is the difference between `value` and `defaultValue`?** - `value` controls the current value from React state; `defaultValue` sets the initial value for an uncontrolled field.

4. **What prop controls a checkbox selection?** - `checked` for a controlled checkbox, or `defaultChecked` for its initial uncontrolled selection.

5. **What does `FormData.getAll()` help with?** - Reading all submitted values that share a name, such as a group of checked boxes.

6. **Why use `noValidate`?** - It disables automatic browser blocking so the app can run and display its own validation messages. Keep server validation too.

7. **How should a controlled form reset?** - Set its state back to the initial values. A native form reset alone does not change React state.

8. **Can React set a file input to a local path?** - No. Read the selected file from `files` and leave the input uncontrolled.

9. **What does `useActionState` provide?** - The latest Action result, a dispatcher to use as an action, and a pending flag.

10. **When is `useOptimistic` appropriate?** - When a likely result can be shown immediately during an Action and the app can recover if the real operation fails.

---

## Key points

- Use semantic forms, visible labels, and meaningful `name` values.
- Choose controlled fields when current values need to drive UI. Use uncontrolled fields and `FormData` when values are only needed on submit.
- Use `checked` for checkboxes and radios. Use the select's `value` or `defaultValue`; set textarea content with `value` or `defaultValue`.
- Validate in the browser for usability and on the server for trust.
- Connect custom errors to fields, announce submission feedback, and show pending state.
- Reset controlled inputs through state. Let the browser reset uncontrolled inputs.
- File inputs are uncontrolled; read selected `File` objects from `files`.
- React 19 Actions provide integrated submission patterns. `useActionState` tracks result and pending state; `useFormStatus` reads the nearest parent form; `useOptimistic` can show a temporary predicted result.
- Keep examples honest about persistence: a local demo is not a saved account or server registration.

This chapter includes the practical form patterns needed for a signup page. The next topic focuses on choosing and updating state shapes as an application grows.

---

## References

- [React input component](https://react.dev/reference/react-dom/components/input)
- [React select component](https://react.dev/reference/react-dom/components/select)
- [React textarea component](https://react.dev/reference/react-dom/components/textarea)
- [React form component](https://react.dev/reference/react-dom/components/form)
- [useActionState](https://react.dev/reference/react/useActionState)
- [useFormStatus](https://react.dev/reference/react-dom/hooks/useFormStatus)
- [useOptimistic](https://react.dev/reference/react/useOptimistic)
- [Vite guide](https://vite.dev/guide/)
