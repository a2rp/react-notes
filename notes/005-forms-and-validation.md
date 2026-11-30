# 005 - Forms, Validation, and File Uploads

> **Level:** Beginner - **Section:** Build and interact with UI - **Prerequisites:** Chapters 001-004 and basic JavaScript objects
>
> **Goal:** Build accessible forms, choose when to use React state or browser form data, validate input, and handle file selections safely.

## What you will learn

- How to label form fields and choose useful input types.
- When to use browser-managed values and when to control an input with state.
- How to read and submit form data.
- How browser validation and custom validation work together.
- How to handle checkboxes, selects, radio groups, and file inputs.
- Which validation and upload checks must also happen on the server.

---

## 1. Start with a real HTML form

Use a form for a group of values that a user submits. A form gives you native keyboard behavior, browser validation, and a submit event. Use a label associated with each field; placeholder text is not a replacement for a label.

~~~jsx
function ContactForm() {
  function handleSubmit(event) {
    event.preventDefault();
    // Read and process the submitted values here.
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="contact-name">Name</label>
      <input id="contact-name" name="name" autoComplete="name" required />

      <label htmlFor="contact-email">Email</label>
      <input
        id="contact-email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />

      <button type="submit">Send message</button>
    </form>
  );
}
~~~

Use **onSubmit** on the form instead of handling only a button click. It runs when the user submits with the button or with Enter from a field. A button inside a form submits by default, so mark separate actions with **type="button"**. Chapter 004 explains event handlers and **preventDefault**.

---

## 2. Read simple forms with FormData

If the UI does not need to react to every keystroke, let the browser manage the field values and read them on submit. Each successful form control needs a **name**:

~~~jsx
function ContactForm({ onSend }) {
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const message = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
    };

    onSend(message);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="contact-name">Name</label>
      <input id="contact-name" name="name" autoComplete="name" required />

      <label htmlFor="contact-email">Email</label>
      <input
        id="contact-email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />

      <button type="submit">Send</button>
    </form>
  );
}
~~~

FormData reads the current values from the form. It is useful for submit-only forms and naturally includes named text fields, checked controls, and selected files. Unchecked checkboxes and radio buttons are not included. For repeated names, use **formData.getAll(name)** instead of **get(name)**.

This is an uncontrolled form: the browser owns the current field values, and React reads them when the form is submitted. Use **defaultValue** or **defaultChecked** only to set an initial value while leaving later edits to the browser.

---

## 3. Use controlled inputs when the UI depends on the current value

A controlled input gets its current value from React state. Use this when the page must respond as the user types, when one field changes another, or when you need custom validation or conditional UI before submission.

~~~jsx
import { useState } from "react";

function NamePreview() {
  const [name, setName] = useState("");

  return (
    <section>
      <label htmlFor="display-name">Display name</label>
      <input
        id="display-name"
        name="displayName"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
      <p>Preview: {name || "Your name will appear here"}</p>
    </section>
  );
}
~~~

For a controlled text input, provide **value** and update its state in **onChange**. The state update should use the current input value directly. If a value is supplied without an update handler, the field becomes read-only. Initialize text values as strings, such as an empty string, so an input does not switch between uncontrolled and controlled modes.

Use **checked** for a controlled checkbox or radio input. Use **value** for a controlled text input, select, or textarea. For uncontrolled fields, use **defaultValue** and **defaultChecked** for initial values. Do not provide both the controlled and default versions for the same field.

---

## 4. Handle checkboxes, radio groups, selects, and textareas

Use the value that matches the control. A checkbox's current value is its **checked** boolean, not its text value:

~~~jsx
import { useState } from "react";

function Preferences() {
  const [updatesEnabled, setUpdatesEnabled] = useState(false);
  const [delivery, setDelivery] = useState("standard");
  const [plan, setPlan] = useState("basic");
  const [notes, setNotes] = useState("");

  return (
    <form>
      <label>
        <input
          type="checkbox"
          name="updatesEnabled"
          checked={updatesEnabled}
          onChange={(event) => setUpdatesEnabled(event.currentTarget.checked)}
        />
        Email me product updates
      </label>

      <fieldset>
        <legend>Delivery method</legend>
        <label>
          <input
            type="radio"
            name="delivery"
            value="standard"
            checked={delivery === "standard"}
            onChange={(event) => setDelivery(event.currentTarget.value)}
          />
          Standard
        </label>
        <label>
          <input
            type="radio"
            name="delivery"
            value="express"
            checked={delivery === "express"}
            onChange={(event) => setDelivery(event.currentTarget.value)}
          />
          Express
        </label>
      </fieldset>

      <label htmlFor="account-plan">Plan</label>
      <select
        id="account-plan"
        name="plan"
        value={plan}
        onChange={(event) => setPlan(event.currentTarget.value)}
      >
        <option value="basic">Basic</option>
        <option value="team">Team</option>
      </select>

      <label htmlFor="notes">Notes</label>
      <textarea
        id="notes"
        name="notes"
        value={notes}
        onChange={(event) => setNotes(event.currentTarget.value)}
        rows={4}
      />
    </form>
  );
}
~~~

For a group of radio buttons, give the options the same **name** and distinct **value** values. A controlled radio group can use one state value and set **checked** by comparing that value with each option. Use a **fieldset** and **legend** when several controls form one question, such as choosing a delivery method.

In React, set a textarea's text with its **value** or **defaultValue** prop, not by putting text between its tags. Set a select's selected value on the **select** element. These patterns keep the controls consistent with React's input model.

---

## 5. Combine browser validation with clear feedback

Start with built-in HTML constraints when they fit: **required**, **type="email"**, **min**, **max**, **minLength**, **maxLength**, and **pattern**. The browser prevents an invalid form from submitting and gives the user basic feedback. These constraints improve the experience, but they do not replace server validation.

Use custom validation for rules that HTML cannot express, such as a business rule. Connect the error to the field and make its invalid state available to assistive technology:

~~~jsx
import { useState } from "react";

function WorkEmailForm({ onSubmitEmail }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim().toLowerCase().endsWith("@example.com")) {
      setError("Enter your example.com work email address.");
      return;
    }

    setError("");
    onSubmitEmail(email.trim());
  }

  function handleEmailChange(event) {
    setEmail(event.currentTarget.value);
    if (error) setError("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="work-email">Work email</label>
      <input
        id="work-email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={handleEmailChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "work-email-error" : undefined}
      />
      {error && (
        <p id="work-email-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit">Continue</button>
    </form>
  );
}
~~~

The browser checks that the field is present and has email syntax before it dispatches a normal submit. The custom check then applies the application's domain rule. An error should identify the field and explain how to fix it. Do not communicate errors only with color, and do not clear a useful error before the user has a chance to understand it.

Client-side validation helps people correct mistakes sooner, but users can bypass it. Validate again on the server before storing data or performing a protected action. Treat every value from the browser as untrusted.

---

## 6. Reset controlled and uncontrolled forms deliberately

The browser can reset uncontrolled fields with a reset button or the form's reset method. A controlled field gets its value from React state, so resetting only the browser's DOM does not reset the state. Update the state that controls those fields:

~~~jsx
import { useState } from "react";

function RenameForm() {
  const [name, setName] = useState("");

  function handleReset() {
    setName("");
  }

  return (
    <form>
      <label htmlFor="new-name">Name</label>
      <input
        id="new-name"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
      <button type="button" onClick={handleReset}>Clear</button>
    </form>
  );
}
~~~

For a real submit flow, clear fields only after the submission succeeds. Keep entered values when a request fails so the user does not have to retype them. Chapter 010 covers async success and error states.

---

## 7. Select and validate files

A file input exposes selected File objects through **event.currentTarget.files**. A file input is special: its value is controlled by the browser and cannot be set to an arbitrary local file path by React. Keep the selected File object in state only if the interface needs to preview it, validate it, or display its name.

~~~jsx
import { useState } from "react";

function DocumentPicker() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  function handleFileChange(event) {
    const selectedFile = event.currentTarget.files?.[0] ?? null;

    if (!selectedFile) {
      setFile(null);
      setError("");
      return;
    }

    const hasPdfExtension = selectedFile.name.toLowerCase().endsWith(".pdf");
    const maxSizeInBytes = 5 * 1024 * 1024;

    if (selectedFile.type !== "application/pdf" && !hasPdfExtension) {
      setFile(null);
      setError("Choose a PDF file.");
      return;
    }

    if (selectedFile.size > maxSizeInBytes) {
      setFile(null);
      setError("Choose a file of 5 MB or less.");
      return;
    }

    setFile(selectedFile);
    setError("");
  }

  return (
    <div>
      <label htmlFor="document">Choose a PDF document</label>
      <input
        id="document"
        name="document"
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileChange}
        aria-describedby={error ? "document-help document-error" : "document-help"}
        aria-invalid={Boolean(error)}
      />
      <p id="document-help">PDF only, up to 5 MB.</p>
      {error && <p id="document-error" role="alert">{error}</p>}
      {file && <p>Selected: {file.name}</p>}
    </div>
  );
}
~~~

The **accept** attribute is a picker hint, not a security check. A file's browser-reported MIME type can be missing or misleading, so client checks only improve feedback. The server must enforce allowed types, size limits, authorization, and any content-specific rules.

For multiple files, add **multiple** and handle the FileList as a collection. Validate each file and show which ones were accepted or rejected. Do not assume the user selected a file just because the input is present.

---

## 8. Send a file as multipart form data

Use FormData to send a File along with ordinary fields:

~~~jsx
async function uploadDocument(file, title) {
  const formData = new FormData();
  formData.append("document", file);
  formData.append("title", title);

  const response = await fetch("/api/documents", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("The document could not be uploaded.");
  }

  return response.json();
}
~~~

When sending FormData with fetch, do not manually set the **Content-Type** header to multipart/form-data. The browser adds the required boundary to that header. A real upload UI should also prevent duplicate submissions while an upload is pending and show progress or a clear success and failure message. Those async UI patterns are covered in chapter 010.

---

## 9. Common mistakes and their fixes

| Mistake | Better approach |
| --- | --- |
| Using a placeholder instead of a label | Associate a visible label with each input. |
| Forgetting a name and expecting FormData to include the field | Give submitted form controls a name. |
| Using value without updating it in onChange | Update the controlling state, or use defaultValue for a browser-managed field. |
| Using value for a checkbox | Use checked for its boolean state. |
| Mixing value with defaultValue on the same input | Choose controlled or uncontrolled behavior for that field. |
| Starting a controlled text field as undefined | Initialize it to an empty string and keep its type consistent. |
| Using a click handler instead of the form submit event | Handle onSubmit so keyboard submission works too. |
| Assuming accept validates an uploaded file | Validate on the server; the client hint can be bypassed. |
| Trying to set a file input to a local path | Let the user select the file and work with the File object. |
| Setting multipart Content-Type manually for FormData | Let the browser include the correct multipart boundary. |
| Clearing controlled fields before the server accepts the form | Clear state only after success; preserve values after an error. |

---

## 10. Practice: build a profile update form

Build a profile form with a name, email, notification checkbox, plan select, and optional profile image. Then:

1. Give every field a label, a name, and an appropriate type.
2. Use browser constraints for required fields and email syntax.
3. Use controlled state for fields that affect a preview or conditional UI.
4. Read submit-only fields with FormData when state is not needed.
5. Show a field-specific, accessible message for a custom validation error.
6. Check the selected file's type and size in the interface, then recheck it on the server.
7. Keep values after a failed request and clear them only after success.

---

## Questions beginners often ask

### Do all form fields need React state?

No. For a simple form that only needs its values on submit, the browser can manage the fields and FormData can read them. Use state when the UI needs the current value before submission.

### What is the difference between value and defaultValue?

Value makes the field controlled by React and must be kept in sync by an update handler. DefaultValue sets an initial value while the browser manages later edits.

### Does required replace server validation?

No. It is useful browser feedback, but requests can be sent without the page's form. Validate and authorize data on the server as well.

### Can React control a file input?

React cannot set the selected local file value. The user selects a file, and the application reads the resulting File object from the change event or FormData.

### Why must a file upload use FormData?

FormData packages file data and other fields in a format browsers can send as multipart form data. The server endpoint must also be built to accept that format.

---

## Key points

- Use real forms, labels, meaningful input types, and explicit button types.
- Choose browser-managed fields with FormData for simple submit-only forms.
- Use controlled state when the interface needs to respond to current values.
- Use value for text-like controls and checked for checkboxes and radio buttons.
- Combine native constraints with clear custom feedback and server-side validation.
- Treat accept and client file checks as guidance, never as security enforcement.
- Send files with FormData and let the browser set the multipart boundary.

## Related chapters

- Previous: [004 - Events and User Interactions](004-events-and-user-interactions.md)
- Next: [006 - State and Immutable Updates](006-state-and-immutable-updates.md)
- Related: [008 - Refs, the DOM, and Focus](008-refs-dom-and-focus.md)
- Related: [010 - Fetching Data and Handling Async UI States](010-fetching-data-and-async-ui.md)
- Related: [013 - Accessibility for React Interfaces](013-accessibility-for-react-interfaces.md)
- Related: [019 - Security and Untrusted Data](019-security-and-untrusted-data.md)

## Official references

- [React input](https://react.dev/reference/react-dom/components/input)
- [React form](https://react.dev/reference/react-dom/components/form)
- [React select](https://react.dev/reference/react-dom/components/select)
- [React textarea](https://react.dev/reference/react-dom/components/textarea)
- [MDN file input](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file)
- [MDN FormData guide](https://developer.mozilla.org/en-US/docs/Web/API/FormData/Using_FormData_Objects)
