# 026 - React Forms

**Course section:** Handling browser interactions<br>
**Prerequisites:** JSX, function components, `useState`, and event handlers. See [React components](020-react-components.md), [conditional rendering in React](019-conditional-rendering-in-react.md), and [handling events in React](025-handling-events-in-react.md).<br>
**Core idea:** A controlled form stores field values in React state, updates that state when a person types, and handles submission through the form's submit event.

<hr>

<a href="025-handling-events-in-react.md"><img align="left" src="nav/previous-react-events-form.svg" alt="&#8592; Previous: Handling events in React"></a>
<a href="027-submit-forms-in-react.md"><img align="right" src="nav/next-react-submit-forms.svg" alt="Next: Submit forms in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Forms collect information such as a name, email address, or search query. React uses the same semantic HTML form elements as a regular page, but state lets a component respond to what someone enters. In this chapter, you will build a small request form, keep its fields in sync with React, and handle submission without navigating away or sending data to a server.

---

## What you will learn

- Build a form with labels and useful input types.
- Keep text field values in React state with controlled inputs.
- Update one field without overwriting the other fields.
- Handle the form's submit event and stop an unwanted page reload.
- Use built-in browser validation and give clear feedback.
- Tell the difference between controlled values and values read from the DOM.

---

## How a React form works

An HTML `<form>` groups related controls and provides a submit action. A browser form normally sends its fields to a URL and may load a new page. In a single-page React app, you can handle the `onSubmit` event yourself and use the values to update the interface or send a request to your backend.

A **controlled input** gets its current value from React state. Its `onChange` handler updates that state as the person types. React state is then the source of truth for that field.

The data flow is:

1. State supplies the input's `value`.
2. Typing fires `onChange`.
3. The handler saves the new value in state.
4. React renders the input with that updated value.
5. Submitting the form runs `onSubmit`.

---

## Build a controlled request form

Replace the contents of `src/App.jsx` with this complete component:

```jsx
import { useState } from "react";

const emptyRequest = {
  name: "",
  email: "",
};

export default function App() {
  const [request, setRequest] = useState(emptyRequest);
  const [error, setError] = useState("");
  const [submittedName, setSubmittedName] = useState("");

  function handleChange(event) {
    const { name, value } = event.currentTarget;

    setRequest((currentRequest) => ({
      ...currentRequest,
      [name]: value,
    }));
    setError("");
    setSubmittedName("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const name = request.name.trim();

    if (!name) {
      setError("Please enter at least one non-space character for the name.");
      return;
    }

    setError("");
    setSubmittedName(name);
    setRequest(emptyRequest);
  }

  return (
    <main>
      <h1>Workshop support request</h1>
      <p>Tell us who you are and where we can reply.</p>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="request-name">Your name</label>
          <input
            id="request-name"
            name="name"
            type="text"
            autoComplete="name"
            value={request.name}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="request-email">Email address</label>
          <input
            id="request-email"
            name="email"
            type="email"
            autoComplete="email"
            value={request.email}
            onChange={handleChange}
            required
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <button type="submit">Send request</button>
      </form>

      {submittedName && (
        <p role="status">
          Thanks, {submittedName}. The form was handled in this demo. No message was sent.
        </p>
      )}
    </main>
  );
}
```

The example uses two fields and one change handler. The `name` attribute tells the handler which property to update. The `id` connects each input to its `<label>`, so clicking the label focuses the matching field and assistive technology can identify it. `type="email"` and `required` ask the browser to check common input rules before it submits.

Start the development server and try the form. The browser should block an empty or invalid email address. Enter a valid name and email, then submit. The page stays in place, the fields clear, and a local confirmation appears. This example does not send the values to a server.

---

## Keep multiple fields in state

The form values are stored together in one object:

```jsx
const [request, setRequest] = useState({
  name: "",
  email: "",
});
```

Both text and email inputs provide string values. The change handler reads the changed control's `name` and `value`:

```jsx
const { name, value } = event.currentTarget;
```

This update makes a new object and keeps the field that was not changed:

```jsx
setRequest((currentRequest) => ({
  ...currentRequest,
  [name]: value,
}));
```

The square brackets create a property using the value of `name`. When the name field changes, the update is equivalent to `{ ...currentRequest, name: value }`. When the email changes, it updates `email` instead. The spread is important because replacing the object with only `{ [name]: value }` would discard the other field.

Every controlled text input has a `value` and an `onChange` that updates that value. If you provide `value` but do not update state while typing, React keeps showing the old value and the input appears read-only. Start controlled text fields with strings such as `""`, not `undefined` or `null`.

---

## Handle form submission

Put submission logic on the `<form>`:

```jsx
<form onSubmit={handleSubmit}>
  {/* fields and submit button */}
</form>
```

A form submit can happen when a person activates the submit button or presses Enter in a field. Handling `onSubmit` covers both interactions. It is usually more reliable than putting the main form logic only on a button's `onClick`.

The browser's default submit action can navigate or reload the page. Call `event.preventDefault()` in the handler when the React app will handle the result on the current page:

```jsx
function handleSubmit(event) {
  event.preventDefault();
  // Read the state and handle the request here.
}
```

This does not send the values anywhere. After preventing the default action, your code must decide what to do: update the interface, call an API, or use another submission method. The example stores a confirmation name in state to demonstrate a local result.

Use `type="submit"` for the button that submits the form. A button inside a form can submit by default, so an explicit type makes its purpose clear. Use `type="button"` for a button that performs a separate action and must not submit the form.

---

## Use browser validation and accessible labels

HTML provides useful first checks before the submit handler runs:

- `required` prevents submission when a value is empty.
- `type="email"` checks that the value resembles an email address.
- `minLength`, `maxLength`, `min`, and `max` can set limits for supported fields.
- A `<label>` with a matching `htmlFor` and input `id` explains each field and makes it easier to focus.

These checks improve the form experience, but they are not a security boundary. A person can bypass browser checks, so a real backend must validate submitted data too. Client-side validation can also check rules such as a name that contains only spaces, as the example does after the browser accepts the fields.

Give custom feedback a meaningful role. The example uses `role="alert"` for an error and `role="status"` for a successful local result, so assistive technology can announce those updates. Do not rely on placeholder text as the only label because it disappears while someone types.

---

## Controlled inputs and `FormData`

Use controlled inputs when the interface needs the current field values while the person types. For example, state can drive a live preview, enable a button, or show inline validation. The example in this chapter uses this pattern.

For a simple form that only needs its values at submit time, you can leave fields uncontrolled and read them with the browser's `FormData` API:

```jsx
function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const name = formData.get("name");
  const email = formData.get("email");

  console.log({ name, email });
}
```

Each field needs a `name` attribute for `FormData` to include it. This is a different approach from controlling each field with `value` and `onChange`; choose the approach that fits the feature instead of mixing both for the same field.

---

## Common form mistakes

| Mistake | What happens | Fix |
| --- | --- | --- |
| Setting `value` without updating state | The field cannot reflect new typing | Add an `onChange` handler that updates its state value |
| Replacing the whole state object on each keystroke | Editing one field removes the other values | Spread the current object before updating one property |
| Handling only the submit button click | Pressing Enter may not follow the same submit path | Handle the form's `onSubmit` event |
| Forgetting `preventDefault()` in a client-handled submit | The browser performs its normal navigation or reload | Call it in the submit handler |
| Reading `FormData` from a field without `name` | That field is missing from the submitted values | Give each submitted field a meaningful `name` |
| Using placeholder text instead of a label | The purpose disappears after typing and may not be announced clearly | Connect a visible `<label>` to the input |
| Assuming browser validation protects stored data | Invalid requests can still reach a server through other means | Validate again wherever the data is accepted |

---

## Practice

1. Add a `phone` field with an associated label and the correct input type. Confirm it updates without clearing the name or email.
2. Add a `maxLength` to the name field and test the browser's limit.
3. Change the confirmation so it includes the submitted email, then explain why this demo still does not send an email.
4. Add a separate `type="button"` and confirm it does not submit the form.
5. Replace the controlled values in a small copy with `FormData`. Add `name` attributes and verify the values in the browser console.

Check your work by submitting with empty fields, an invalid email, a name containing only spaces, and valid values. The browser should handle the first two cases, the custom message should handle the whitespace-only name, and valid data should show the local confirmation without reloading the page.

---

## Quick self-check

1. What makes an input controlled in React?
2. Why does the change handler spread the current form object?
3. Why should the main handler use `onSubmit` on the form?
4. What does `preventDefault()` change in this example?
5. What does a field need so `FormData` can read it by name?
6. Does a successful local confirmation mean the form sent data to a server?

**Answers:** A controlled input reads its value from React state and updates that state through `onChange`. Spreading keeps the other fields while changing only one property. `onSubmit` handles both button submission and Enter from a field. `preventDefault()` stops the browser's normal page navigation or reload so the handler can update the current interface. `FormData` needs a `name` attribute. No, the example only updates local React state.

---

## Summary

- Use semantic `<form>`, `<label>`, and input elements to collect information accessibly.
- A controlled input uses a state value and an `onChange` handler that updates it.
- Use each field's `name` to update the matching property in a shared state object.
- Handle submission with `onSubmit`, then prevent the browser default when React owns the result.
- Use browser validation for basic feedback and validate again on the server.
- Use controlled values for UI that needs live field state, or `FormData` when values are needed only on submit.
- A local demo confirmation does not mean data was sent to a backend.

You can now build a basic form whose values React controls, respond to submission, and give people clear feedback. Later form topics can build on this flow for other field types and submission behavior.

<hr>

<a href="025-handling-events-in-react.md"><img align="left" src="nav/previous-react-events-form.svg" alt="&#8592; Previous: Handling events in React"></a>
<a href="027-submit-forms-in-react.md"><img align="right" src="nav/next-react-submit-forms.svg" alt="Next: Submit forms in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
