# 030 - Managing Multiple Form Inputs

**Course section:** Handling browser interactions<br>
**Prerequisites:** Controlled inputs, React state, and form submission. See [React forms](026-react-forms.md), [select fields in React](029-select-fields-in-react.md), and [submit forms in React](027-submit-forms-in-react.md).<br>
**Core idea:** Store related field values in one state object and use each control's `name` to update only its matching property without losing the other values.

<hr>

<a href="029-select-fields-in-react.md"><img align="left" src="nav/previous-select-fields.svg" alt="&#8592; Previous: Select fields in React"></a>
<a href="031-react-checkboxes.md"><img align="right" src="nav/next-react-checkboxes.svg" alt="Next: React checkboxes &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A contact or request form often has several related controls: a name, an email address, a topic, and a message. Updating each field with separate code can become repetitive. This chapter builds one controlled form that uses a shared state object and a single change handler for its text input, email input, select, and textarea.

---

## What you will learn

- Keep the values for a related form together in a state object.
- Give each control a `name` that matches a state property.
- Use one `onChange` handler to update the field that changed.
- Preserve the other properties when changing one value.
- Validate and submit a snapshot of the form values.
- Know when separate state variables or a different handler are a better fit.

---

## Organize related values in an object

For a small form, a separate `useState` call for every field is valid. As the form grows, a single object can keep related values together:

```jsx
const [formValues, setFormValues] = useState({
  fullName: "",
  email: "",
  topic: "",
  message: "",
});
```

Initialize every controlled text-like field with a string. This keeps each `value` defined from the first render and makes the shape of the form easy to see. An empty string represents a field that has not been filled in yet.

React state setters replace the value you pass; they do not automatically merge a new object with the old one. To change one field while preserving the rest, copy the current object and override the property whose name matches the changed control:

```jsx
function handleChange(event) {
  const { name, value } = event.target;

  setFormValues((currentValues) => ({
    ...currentValues,
    [name]: value,
  }));
}
```

`name` is a string such as `"email"`. Brackets around `[name]` make it a computed property name, so the object key is the current value of that variable. The spread copies the other fields before the changed value is added. Without the spread, the next state object would contain only the field that changed.

---

## Build a complete request form

Replace `src/App.jsx` with this complete example:

```jsx
import { useState } from "react";

const emptyForm = {
  fullName: "",
  email: "",
  topic: "",
  message: "",
};

const topicLabels = {
  schedule: "Workshop schedule",
  materials: "Materials to bring",
  accessibility: "Accessibility",
};

export default function App() {
  const [formValues, setFormValues] = useState(emptyForm);
  const [submittedValues, setSubmittedValues] = useState(null);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
    setError("");
    setSubmittedValues(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const cleanName = formValues.fullName.trim();
    const cleanMessage = formValues.message.trim();

    if (!cleanName || !cleanMessage || !formValues.topic) {
      setError("Complete each field before sending your request.");
      return;
    }

    setError("");
    setSubmittedValues({
      ...formValues,
      fullName: cleanName,
      email: formValues.email.trim(),
      message: cleanMessage,
    });
  }

  function handleReset() {
    setFormValues(emptyForm);
    setSubmittedValues(null);
    setError("");
  }

  return (
    <main>
      <h1>Contact the workshop team</h1>
      <p>Send a question about an upcoming workshop.</p>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Your request</legend>

          <label htmlFor="contact-name">Full name</label>
          <input
            id="contact-name"
            name="fullName"
            type="text"
            autoComplete="name"
            value={formValues.fullName}
            onChange={handleChange}
            required
          />

          <label htmlFor="contact-email">Email address</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={formValues.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="request-topic">What is your question about?</label>
          <select
            id="request-topic"
            name="topic"
            value={formValues.topic}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              Choose a topic
            </option>
            <option value="schedule">Workshop schedule</option>
            <option value="materials">Materials to bring</option>
            <option value="accessibility">Accessibility</option>
          </select>

          <label htmlFor="request-message">Message</label>
          <textarea
            id="request-message"
            name="message"
            rows={5}
            value={formValues.message}
            onChange={handleChange}
            required
          />
        </fieldset>

        {error && <p role="alert">{error}</p>}

        <button type="submit">Review request</button>
        <button type="button" onClick={handleReset}>
          Reset form
        </button>
      </form>

      <section aria-live="polite">
        <h2>Request preview</h2>
        {submittedValues ? (
          <dl>
            <dt>Name</dt>
            <dd>{submittedValues.fullName}</dd>
            <dt>Email</dt>
            <dd>{submittedValues.email}</dd>
            <dt>Topic</dt>
            <dd>{topicLabels[submittedValues.topic]}</dd>
            <dt>Message</dt>
            <dd>{submittedValues.message}</dd>
          </dl>
        ) : (
          <p>Your completed request will appear here after you review it.</p>
        )}
      </section>
    </main>
  );
}
```

All four controls use the same `handleChange` function. Their `name` attributes match keys in `emptyForm`, and each `value` reads the corresponding property from `formValues`. When a person types or changes the selection, React saves that control's new string and keeps the rest of the object.

The select stores a short topic key, and `topicLabels` turns that key into readable text in the preview. The browser checks `required` fields and the email format before it dispatches a valid submit event. The handler prevents a page reload, trims the name and message, and creates a separate submitted snapshot for the preview. The whitespace checks catch values that contain only spaces. This example only shows a local preview; it does not send an email or contact a server.

Run the app and fill in each field. Change the topic after typing the message and confirm the text stays in place. Review the request to see the submitted values, then edit any field to clear the old preview. Reset form returns every field and message to its initial state.

---

## Match each field name to its state key

The shared handler depends on the relationship between `name` and the state object:

| Control | `name` | State value |
| --- | --- | --- |
| Full name input | `fullName` | `formValues.fullName` |
| Email input | `email` | `formValues.email` |
| Topic select | `topic` | `formValues.topic` |
| Message textarea | `message` | `formValues.message` |

If the `name` is misspelled or missing, the handler cannot update the intended property. A typo can also add a new property that the displayed `value` never reads. Keep names unique for independently stored fields and aligned with their state keys. Radio options that represent one field intentionally share a name and need group-specific handling.

The handler above is for text-like controls: text inputs, email inputs, selects, and textareas all provide a string in `event.target.value`. A checkbox is different. Its selected state is a boolean in `event.target.checked`, and a controlled checkbox uses the `checked` prop. Add that separate behavior when a form needs checkboxes.

---

## Choose one object or separate state variables

A shared object is handy when several fields belong to one form and are often reviewed or reset together. Separate state variables can be clearer when a form is tiny or its values have unrelated behavior. Both approaches work; the important part is to keep every controlled field's displayed value synchronized with its state.

When state comes from an existing record, include a string for every controlled field. For example, use `record.email ?? ""` rather than passing `undefined` to `value`. If a field should be uncontrolled, use its `defaultValue` instead of mixing it with a controlled value.

---

## Common multi-field form mistakes

| Mistake | What happens | Fix |
| --- | --- | --- |
| Replacing the object with `{ [name]: value }` | Every other field disappears from state. | Spread the current object before overriding one property. |
| Forgetting `name` or misspelling it | The handler updates the wrong key or an extra key. | Match the control's `name` to its state property. |
| Using `value={formValues.email}` with no updating handler | The field appears read-only. | Pass the shared `onChange` handler to the control. |
| Leaving a value undefined before loading data | The field can switch between uncontrolled and controlled. | Use a string fallback for each controlled text field. |
| Treating every field as a text input | Checkbox state is read from the wrong property. | Use `checked` and `event.target.checked` for a checkbox. |
| Treating a local preview as a sent request | No data has left the browser. | Connect a real submit flow to an API or server action. |

---

## Practice

1. Add a `phone` input by adding a string to `emptyForm`, a labeled input, and a preview row. Use the same handler.
2. Change the topic after entering a message and verify that only `topic` changes in state.
3. Remove the object spread temporarily. Change one field and observe how the other controlled fields lose their values, then restore the spread.
4. Change the initial state to a saved contact record. Confirm all controls display their initial values and remain editable.
5. Add a checkbox for workshop updates. Store its boolean using `checked` and `event.target.checked` rather than the text field handler.

You are ready to continue when every field can be edited without clearing its neighbors, the form blocks invalid required values, and the preview matches the trimmed submitted request.

---

## Quick self-check

1. Why does the example use an object for `formValues`?
2. How does the handler decide which property to update?
3. Why does it spread `currentValues` before adding the new value?
4. What should a controlled text-like field's initial value be?
5. Which event property should a checkbox handler read?

**Answers:** The related values can be kept and reset together. The control's `name` supplies the property key. The spread preserves fields that did not change because a state setter replaces the object. Use a string such as `""` so the field is controlled from its first render. For a checkbox, use `event.target.checked` and render its state with `checked`.

---

## Summary

- Keep related form values in an object when that makes the form easier to manage.
- Give every controlled field a unique `name` that matches its state property.
- Reuse one change handler for text-like fields by reading `name` and `value`.
- Copy the current object before updating one property.
- Use a string for controlled text values and a boolean `checked` value for checkboxes.
- Validate values, then send them to a real destination when the app needs to process the request.

You can now build a multi-field controlled form without writing a separate change handler for every text-like control. The preview is local; a real request needs a server or service to receive and validate the submitted data.

<hr>

<a href="029-select-fields-in-react.md"><img align="left" src="nav/previous-select-fields.svg" alt="&#8592; Previous: Select fields in React"></a>
<a href="031-react-checkboxes.md"><img align="right" src="nav/next-react-checkboxes.svg" alt="Next: React checkboxes &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
