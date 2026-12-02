# 056 - Accessibility Essentials for React

**Course section:** Making interfaces dependable<br>
**Prerequisites:** JSX, components, forms, events, and state. See [JSX in React](016-jsx-in-react.md), [React forms](026-react-forms.md), [Handling events in React](025-handling-events-in-react.md), and [Manage component state with useState](044-react-use-state.md).<br>
**Core idea:** Build controls with native HTML semantics first. Give every control a clear name, support keyboard use, show visible focus, and make important changes and errors understandable without relying on color or pointer input.

<hr>

<p align="left"><a href="055-test-react-components-and-user-interactions.md">Previous: Test React components and user interactions</a></p>
<p align="right"><a href="057-react-actions-for-forms-and-pending-ui.md">Next: React Actions for forms and pending UI</a></p>

<hr clear="all">

Accessibility means that people with different ways of seeing, hearing, moving, reading, and interacting can use your interface. It is part of ordinary feature work, not a final visual polish step.

React renders HTML into the page. The browser already provides reliable behavior for elements such as links, buttons, inputs, headings, lists, and forms. Start with those elements, give them clear text and labels, then add ARIA only when native HTML does not express the relationship or state you need.

---

## What you will learn

- Use semantic page structure and native controls.
- Connect visible labels, instructions, and validation messages to fields.
- Make keyboard focus visible and preserve a sensible Tab order.
- Announce success and errors with appropriate live feedback.
- Use text, icons, and styling without making color the only clue.
- Check an interface with a keyboard and a screen reader, in addition to automated tools.

---

## Prefer native HTML controls

Choose an element for its meaning and built-in behavior:

| Need | Prefer | Why |
| --- | --- | --- |
| Move to another page or location | `<a href="...">` | A link has a destination and works with browser navigation. |
| Perform an action | `<button type="button">` | A button is keyboard operable and has the expected control semantics. |
| Submit a form | `<button type="submit">` inside a form | It uses the form's submit behavior, including keyboard submission. |
| Collect text | `<input>` or `<textarea>` with a label | The browser exposes a familiar, named form control. |
| Group related choices | `<fieldset>` and `<legend>` | The group receives a shared description. |
| Mark the main page content | `<main>` | Assistive technology can navigate to the main region. |

Avoid making a clickable `<div>` or `<span>`. Adding `onClick` alone does not give it a keyboard interaction, focus behavior, or a useful role. If it is an action, use a button. If it navigates, use a link.

## Give the page a useful structure

Use headings in a logical order, and use landmarks such as `<header>`, `<nav>`, `<main>`, and `<footer>` where they describe the page. A heading gives a section a name. A landmark helps someone jump to a region without tabbing through every item.

Provide a skip link near the start of a long page so keyboard users can bypass repeated navigation:

```jsx
<a className="skip-link" href="#main-content">Skip to main content</a>
<header>
  <nav aria-label="Primary">
    <a href="/">OpenBench home</a>
    <a href="/workshops">Workshops</a>
  </nav>
</header>
<main id="main-content">
  <h1>Join a workshop</h1>
  {/* The page's main content */}
</main>
```

The page should have one clear main heading. Do not choose a heading level because of its default font size; use CSS to style headings and choose levels for the document structure.

## Build a named, keyboard-friendly form

This example uses a name field, an email field, a radio group, and a consent checkbox. Every field has a visible label. Help and error text are connected to the relevant control. The page reports validation results without sending information to a server.

Create or replace `src/App.jsx` with the complete component below.

### `src/App.jsx`

```jsx
import { useId, useState } from 'react';
import './App.css';

const initialValues = {
  name: '',
  email: '',
  attendance: 'online',
  consent: false,
};

export default function App() {
  const id = useId();
  const nameId = `${id}-name`;
  const emailId = `${id}-email`;
  const onlineId = `${id}-online`;
  const inPersonId = `${id}-in-person`;
  const consentId = `${id}-consent`;
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  function updateField(field, value) {
    setValues((currentValues) => ({ ...currentValues, [field]: value }));
    setErrors((currentErrors) => {
      if (!currentErrors[field]) return currentErrors;
      const nextErrors = { ...currentErrors };
      delete nextErrors[field];
      return nextErrors;
    });
    setStatusMessage('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    if (!values.name.trim()) {
      nextErrors.name = 'Enter your name.';
    }

    const email = values.email.trim();
    if (!email) {
      nextErrors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter an email address in a format like name@example.com.';
    }

    if (!values.consent) {
      nextErrors.consent = 'Confirm that we may use your details for this workshop.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage('');
      return;
    }

    setStatusMessage(
      `The form is valid for ${values.name.trim()}. This demo did not send your information.`
    );
  }

  const nameDescription = [
    `${nameId}-hint`,
    errors.name ? `${nameId}-error` : '',
  ].filter(Boolean).join(' ');
  const emailDescription = [
    `${emailId}-hint`,
    errors.email ? `${emailId}-error` : '',
  ].filter(Boolean).join(' ');
  const consentDescription = errors.consent ? `${consentId}-error` : undefined;

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <nav aria-label="Primary navigation">
          <a href="#main-content">OpenBench</a>
          <a href="#registration">Workshop registration</a>
        </nav>
      </header>

      <main className="page-shell" id="main-content">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">OpenBench community</p>
          <h1 id="page-title">Join a practical React workshop</h1>
          <p>Choose how you would like to attend and send us your details.</p>
        </section>

        <form
          id="registration"
          className="registration-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <p className="form-instructions">
            Fields marked required must be completed. This demonstration validates locally and does not contact a server.
          </p>

          {Object.keys(errors).length > 0 && (
            <div className="error-summary" role="alert" aria-labelledby="error-title">
              <h2 id="error-title">Check the form</h2>
              <p>Some information needs your attention before you can continue.</p>
              <ul>
                {errors.name && <li>Name: {errors.name}</li>}
                {errors.email && <li>Email: {errors.email}</li>}
                {errors.consent && <li>Consent: {errors.consent}</li>}
              </ul>
            </div>
          )}

          <div className="field">
            <label htmlFor={nameId}>Full name <span>(required)</span></label>
            <p id={`${nameId}-hint`} className="hint">Use the name you want us to use when we greet you.</p>
            <input
              id={nameId}
              name="name"
              autoComplete="name"
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              required
              aria-invalid={Boolean(errors.name)}
              aria-describedby={nameDescription}
            />
            {errors.name && <p id={`${nameId}-error`} className="field-error">{errors.name}</p>}
          </div>

          <div className="field">
            <label htmlFor={emailId}>Email address <span>(required)</span></label>
            <p id={`${emailId}-hint`} className="hint">We will use this only to contact you about the workshop.</p>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => updateField('email', event.target.value)}
              required
              aria-invalid={Boolean(errors.email)}
              aria-describedby={emailDescription}
            />
            {errors.email && <p id={`${emailId}-error`} className="field-error">{errors.email}</p>}
          </div>

          <fieldset className="choice-group">
            <legend>How would you like to attend?</legend>
            <label htmlFor={onlineId}>
              <input
                id={onlineId}
                type="radio"
                name={`${id}-attendance`}
                value="online"
                checked={values.attendance === 'online'}
                onChange={(event) => updateField('attendance', event.target.value)}
              />
              Online
            </label>
            <label htmlFor={inPersonId}>
              <input
                id={inPersonId}
                type="radio"
                name={`${id}-attendance`}
                value="in-person"
                checked={values.attendance === 'in-person'}
                onChange={(event) => updateField('attendance', event.target.value)}
              />
              In person
            </label>
          </fieldset>

          <div className="consent-field">
            <label htmlFor={consentId}>
              <input
                id={consentId}
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={(event) => updateField('consent', event.target.checked)}
                required
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={consentDescription}
              />
              I agree to be contacted about this workshop (required)
            </label>
            {errors.consent && <p id={`${consentId}-error`} className="field-error">{errors.consent}</p>}
          </div>

          <button type="submit">Check registration details</button>

          {statusMessage && <p className="success-message" role="status">{statusMessage}</p>}
        </form>
      </main>

      <footer className="site-footer">
        <p>OpenBench workshops are designed for curious learners.</p>
      </footer>
    </>
  );
}
```

## Style focus and error states

Add these rules to `src/App.css`. The focus outline is visible for keyboard users. Errors have both text and a border change, so color is not their only signal.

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
input {
  font: inherit;
}

a {
  color: #174eab;
}

a:focus-visible,
button:focus-visible,
input:focus-visible {
  outline: 3px solid #174eab;
  outline-offset: 3px;
}

.skip-link {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  z-index: 1;
  padding: 0.7rem 1rem;
  transform: translateY(-150%);
  border-radius: 0.5rem;
  color: white;
  background: #173764;
}

.skip-link:focus {
  transform: translateY(0);
}

.site-header,
.site-footer {
  padding: 1rem max(1rem, calc((100% - 50rem) / 2));
  background: white;
}

.site-header nav {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
}

.page-shell {
  width: min(100% - 2rem, 50rem);
  margin: 0 auto;
  padding: 2.5rem 0;
}

.intro {
  margin-bottom: 1.5rem;
}

.eyebrow {
  color: #425f94;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.registration-form {
  display: grid;
  gap: 1.25rem;
  padding: 1.5rem;
  border: 1px solid #d6deec;
  border-radius: 0.9rem;
  background: white;
}

.form-instructions,
.hint,
.field-error,
.success-message {
  margin: 0.35rem 0 0;
  line-height: 1.5;
}

.field {
  display: grid;
  gap: 0.35rem;
}

.field label,
.choice-group legend {
  font-weight: 700;
}

.field label span {
  font-weight: 400;
}

.hint {
  color: #46546b;
}

.field input {
  width: 100%;
  min-height: 2.75rem;
  padding: 0.65rem;
  border: 1px solid #71819a;
  border-radius: 0.5rem;
  color: inherit;
  background: white;
}

.field input[aria-invalid="true"],
.consent-field input[aria-invalid="true"] {
  border-color: #a2212b;
  outline-color: #a2212b;
}

.field-error {
  color: #8b1e27;
  font-weight: 650;
}

.choice-group {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 1rem;
  border: 1px solid #b7c3d5;
  border-radius: 0.55rem;
}

.choice-group label,
.consent-field label {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
}

.choice-group input,
.consent-field input {
  width: 1.1rem;
  height: 1.1rem;
  margin: 0.15rem 0 0;
  accent-color: #174eab;
}

button[type="submit"] {
  width: fit-content;
  min-height: 2.75rem;
  padding: 0.65rem 1rem;
  border: 0;
  border-radius: 0.55rem;
  color: white;
  background: #174eab;
  cursor: pointer;
}

.error-summary {
  padding: 1rem;
  border-left: 4px solid #a2212b;
  background: #fff0f0;
}

.error-summary h2 {
  margin-top: 0;
}

.success-message {
  padding: 0.8rem;
  border-radius: 0.5rem;
  color: #16542e;
  background: #e3f5e9;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## How the form supports more people

- **Visible labels:** A `label` points to its control with `htmlFor` and the control's `id`. Clicking the label also activates or focuses its field.
- **Instructions:** The short hint explains what each field is for. `aria-describedby` connects that text to the field so it can be announced with the label.
- **Error identification:** Invalid fields receive `aria-invalid`. The error text is connected with `aria-describedby`, and the summary uses `role="alert"` to announce that the form needs attention.
- **Grouped choices:** A `fieldset` and `legend` identify the radio group as one question. Each option still has its own label.
- **Success feedback:** A `role="status"` message politely announces the result without moving focus.
- **Unique IDs:** `useId` creates IDs for labels and descriptions. This matters if the same form component appears more than once on a page.
- **No misleading submit:** The example states that it only validates locally. It does not claim that a server saved a registration.

The regular expression checks only a simple email shape. Real email rules vary, and the server must validate important data before accepting it. Browser validation and React state are user-interface help, not security boundaries.

## Keyboard and focus basics

Use Tab to move forward through links and controls, and Shift+Tab to move backward. Use Enter to follow a focused link or submit a form when appropriate. Use Space or Enter to activate a focused button. Radio groups have native arrow-key behavior when built from labeled radio inputs.

Keep the browser's focus indicator visible. Do not remove `outline` without replacing it with a clear indicator. Make sure focused controls are not hidden under a sticky header, modal, or other page content. A visible focus state helps people understand where keyboard input will go.

Do not add positive `tabIndex` values to force a custom order. Arrange the document in a logical order and let native controls participate in the natural Tab sequence. Use `tabIndex="-1"` only when code needs to focus a programmatic target that should not be in the normal Tab order.

## Use ARIA only when native HTML is not enough

ARIA attributes can add a name, state, or relationship to an existing element, but they do not add all of a control's behavior. `role="button"` on a `<div>` does not automatically make it keyboard operable. The native `<button>` already provides its role, focus behavior, and activation keys.

Use `aria-label` when a control has no visible text that can name it, such as an icon-only button. If an icon is decorative beside visible button text, hide only the decorative icon from assistive technology and keep the visible text as the name. Never hide a focusable control from the accessibility tree.

## Images, color, motion, and zoom

- Give an informative image a short `alt` description that communicates its purpose in context. Use `alt=""` for a purely decorative image so it does not add noise.
- Do not use color alone to mark an error, required value, active state, or chart category. Add text, shape, or another visible signal.
- Check that text, controls, and focus indicators remain distinguishable from their backgrounds. Do not rely on a pale color difference to communicate an important state.
- Keep text resizable and layouts usable when zoomed. Avoid fixed heights that clip content when text grows or wraps.
- Respect reduced-motion preferences when adding non-essential animation. Do not make motion the only way to understand a change.

## A quick accessibility review

Before calling a feature ready, check it in more than one way:

1. Use only the keyboard. Tab forward and backward, activate each control, and make sure the focus indicator stays visible.
2. Check that every text field has a visible label and that errors and instructions are connected to the right field.
3. Inspect the page headings and landmarks. The structure should make sense without relying on visual styling.
4. Zoom the browser and check that content remains visible and usable.
5. Try a screen reader or ask someone who uses one to review an important user journey.
6. Run an automated accessibility checker to find common issues, then inspect the findings manually.

Automated tools can catch issues such as missing names, but they cannot tell whether a label is understandable, whether a keyboard flow makes sense, or whether an announcement is useful. Accessibility review combines tools with human evaluation.

## Common mistakes

- **Using placeholder text instead of a label:** a placeholder can disappear and may not provide a lasting name.
- **Clicking a styled `<div>`:** native links and buttons provide keyboard behavior and expected semantics.
- **Removing the focus outline:** provide a clear replacement if the browser's outline is changed.
- **Showing an error only with red color:** include an explanatory text message and connect it to the affected field.
- **Adding ARIA without behavior:** a role or label does not implement keyboard handling for a custom widget.
- **Using duplicate IDs:** labels and descriptions may point to the wrong field. Generate IDs when reusable components can appear more than once.
- **Assuming one tool proves accessibility:** a clean automated scan does not replace keyboard and screen-reader checks.
- **Claiming a form was submitted when it was not:** success feedback must match what the application actually did.

## Practice

1. Complete this form using only the keyboard. Note every point where you cannot see the current focus.
2. Remove the label from the email field and observe what the error and accessibility tools report. Restore the visible label.
3. Render two copies of the form on one page. Confirm that each label still activates its own field.
4. Change the error styling so the message is clear without color. Keep the error text connected to the input.
5. Add a decorative logo and an informative workshop photograph. Choose appropriate alternative text for each use.

## Check your understanding

1. Why should a navigation action use a link and an action use a button?
2. What do `htmlFor`, `aria-describedby`, and `aria-invalid` communicate?
3. Why is a fieldset useful for related radio buttons?
4. What should a keyboard user be able to see while moving through a page?
5. Why is an automated accessibility scan not enough on its own?

You are ready to continue when you can build a small form with visible labels, useful instructions, understandable errors, and a complete keyboard path.

---

## Summary

- Prefer semantic HTML and native controls. They already provide useful browser and keyboard behavior.
- Give each form field a visible label, connect relevant instructions and errors, and describe invalid fields.
- Use headings, landmarks, and fieldsets to make the page structure understandable.
- Keep focus visible and preserve a logical keyboard order.
- Announce important updates with concise status or alert messages, and never rely on color alone.
- Use ARIA to add missing relationships or names, not to imitate native controls without implementing their behavior.
- Test with a keyboard, assistive technology, zoom, and automated tools. Each method finds different problems.

<hr>

<p align="left"><a href="055-test-react-components-and-user-interactions.md">Previous: Test React components and user interactions</a></p>
<p align="right"><a href="057-react-actions-for-forms-and-pending-ui.md">Next: React Actions for forms and pending UI</a></p>

<hr clear="all">
