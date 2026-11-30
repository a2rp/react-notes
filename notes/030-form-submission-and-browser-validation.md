# 030 - Form Submission and Browser Validation

> **Level:** Beginner to intermediate - **Stage:** Events and forms - **Prerequisites:** Topics 025-029
>
> **Core idea:** A form is a browser-managed submission workflow. Use its submit event or a React form `Action` intentionally, let native constraints reject incomplete or malformed input when appropriate, and validate again on the server before trusting or saving data.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain how a form is submitted by a button, keyboard, or JavaScript.
- Handle the submit event in React without accidentally navigating or reloading the page.
- Choose between a URL-based form submission, an `onSubmit` handler, and a React form `Action`.
- Read named successful controls with `FormData` and understand repeated entries and submit buttons.
- Describe how browser constraint validation interacts with React's submit and invalid events.
- Use `required`, type, min, max, step, length, `pattern`, and `noValidate` intentionally.
- Run validation with checkValidity, reportValidity, and requestSubmit.
- Add a cross-field custom constraint with setCustomValidity and clear it correctly.
- Keep submitted values and show pending, success, and failure states.
- Distinguish client-side feedback from server-side validation and security.
- Reset controlled and uncontrolled fields deliberately.

---

## Prerequisites and scope

Read [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md), [026 - Event Objects and React's Event System](026-event-objects-and-react-event-system.md), [027 - Event Propagation and Default Actions](027-event-propagation-and-default-actions.md), [028 - Controlled Form Elements](028-controlled-form-elements.md), and [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md) first.

Topic 029 covers individual controls. This chapter follows their values through a complete submission: what causes submission, how the browser constructs form data, which built-in constraints run, and how React can handle or augment that process.

The next topics cover accessible validation messages and error summaries, state organization for large forms, and uncontrolled forms with refs. This chapter introduces errors and state only enough to build a reliable submission path.

---

## 1. A form is a semantic submission boundary

Use a real HTML form to group fields that contribute to one task:

~~~jsx
<form action="/contact" method="post">
  <label>
    Email
    <input name="email" type="email" required />
  </label>

  <label>
    Message
    <textarea name="message" required />
  </label>

  <button type="submit">Send message</button>
</form>
~~~

A form associates controls, supports keyboard submission, runs browser constraint validation, and gives assistive technology a meaningful boundary. It also gives browser APIs such as `FormData` and `reset()` a clear element to operate on.

A form can submit by activating a submit button, by pressing Enter in a field when the browser's implicit submission rules apply, or through a JavaScript submission API. A page can have several separate forms for independent tasks, such as search and account settings. Do not nest forms. Nested form markup is invalid and browsers repair it in ways that can make event behavior confusing.

### Button types inside forms

A button associated with a form submits by default unless its type says otherwise. Be explicit:

~~~jsx
<form onSubmit={handleSubmit}>
  <button type="button" onClick={addAnotherRow}>
    Add another row
  </button>

  <button type="reset">Reset</button>

  <button type="submit">Save</button>
</form>
~~~

- Use type="submit" for the main form submission.
- Use type="button" for an action that should not submit.
- Use type="reset" only when restoring the browser's initial values is the intended behavior.

A button outside the form can still be associated with it using its form attribute and the form's id. That is useful for layout, but keep the relationship understandable and test it with a keyboard.

---

## 2. Native submission or React handling

### Let the browser submit to a URL

When a form has a URL in its action attribute, the browser constructs the form data and navigates or sends a request according to method and enctype:

~~~jsx
<form action="/search" method="get">
  <label>
    Search
    <input name="q" type="search" />
  </label>
  <button type="submit">Search</button>
</form>
~~~

This works without React event code. It can be a good choice for ordinary navigation, search, and server-rendered applications. The destination must accept the submitted method and data format.

### Handle submit in React

Use `onSubmit` when the page needs to intercept a submission, perform client-side work, call an API, or keep the user on the current page:

~~~jsx
function SearchForm() {
  function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const query = String(formData.get('q') ?? '');

    console.log({ query });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Search
        <input name="q" type="search" />
      </label>
      <button type="submit">Search</button>
    </form>
  );
}
~~~

For an ordinary browser submission, the browser navigates or reloads. Calling `preventDefault()` in `onSubmit` cancels that default action. It does not validate the data, send a request, or save anything for you. The handler must perform the intended work after preventing navigation.

The browser normally runs interactive constraint validation before dispatching the submit event. If a `required` field is empty or another constraint fails, the browser reports the invalid field and the form's submit event does not fire. Do not assume every attempted submission reaches `onSubmit`.

### Capture the form before asynchronous work

The submit event's `currentTarget` identifies the form during the event handler. Save the element and any needed data before awaiting:

~~~jsx
async function handleSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);
  const email = formData.get('email');

  await saveContact({ email });
}
~~~

The event's `currentTarget` is only meaningful while its handler is being invoked. Do not wait and then try to read `currentTarget`. Capture the form or the values first.

For most submissions, create a plain object from `FormData` before calling application code. `FormData` is an entry list, not necessarily the object shape your API expects.

---

## 3. `GET`, `POST`, action, and encoding

### Choose a method that fits the operation

`GET` puts form entries into the URL query string. It is suitable for searches and filters when a URL that can be bookmarked or shared is useful:

~~~jsx
<form action="/articles" method="get">
  <label>
    Search articles
    <input name="q" type="search" />
  </label>

  <label>
    Sort by
    <select name="sort" defaultValue="newest">
      <option value="newest">Newest</option>
      <option value="popular">Most popular</option>
    </select>
  </label>

  <button type="submit">Search</button>
</form>
~~~

Do not put passwords, private tokens, or sensitive personal data in a `GET` query. URLs can be stored in browser history, logs, analytics, referrer headers, and copied messages.

`POST` sends data in the request body. It is commonly used to create or update server-side data, but the method alone does not make data secure. Use HTTPS and validate authorization, content, and permissions on the server.

### Enctype and files

For ordinary text values, the browser uses application/x-www-form-urlencoded by default. For native file uploads, set multipart/form-data:

~~~jsx
<form action="/upload" method="post" encType="multipart/form-data">
  <label>
    Documents
    <input type="file" name="documents" multiple />
  </label>
  <button type="submit">Upload</button>
</form>
~~~

In React JSX, write `encType`. Do not manually set a multipart Content-Type header when sending a `FormData` body with fetch. The browser must add the matching boundary parameter. Topic 034 covers file selection and upload handling in detail.

The text/plain encoding exists but is rarely appropriate for ordinary application forms. Pick an encoding the server endpoint expects.

### Submitter buttons can change submission

A form may have more than one submit button. A clicked submitter can provide its own name and value and can override the form's action, method, encoding, or validation behavior with `formAction`, `formMethod`, `formEncType`, and `formNoValidate`:

~~~jsx
<form action="/article" method="post">
  <label>
    Article title
    <input name="title" required />
  </label>

  <button type="submit" name="intent" value="publish">
    Publish
  </button>

  <button
    type="submit"
    name="intent"
    value="draft"
    formAction="/drafts"
  >
    Save draft
  </button>
</form>
~~~

The activated submit button is called the submitter. If your code needs to distinguish which button was used, inspect the submit event's native submitter property. A plain `new FormData(form)` excludes the activated submit button. When supported, `new FormData(form, submitter)` includes it. Ordinary browser submission and a React function Action include the submitter value.

---

## 4. `FormData` and successful controls

### A form is not automatically a JavaScript object

The browser constructs an ordered list of name and value entries from successful controls. Common rules include:

- A control generally needs a name to contribute an entry.
- Enabled named text controls contribute an entry even when their value is empty; required affects validation, not whether FormData can be constructed.
- Disabled controls are omitted.
- Unchecked checkboxes and radios are omitted.
- Selected options contribute their option values.
- Several checked checkboxes with the same name create repeated entries.
- A multiple select can create repeated entries with the same name.
- `File` inputs contribute `File` objects.
- Only the activated submit button contributes its name and value.

These rules explain why the controls visible in a page do not always map one-to-one to fields in submitted data.

### Read `FormData`

Create `FormData` from the form in the submit handler:

~~~jsx
function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);

  const email = formData.get('email');
  const interests = formData.getAll('interest');
  const attachment = formData.get('attachment');

  console.log({ email, interests, attachment });
}
~~~

- get(name) returns the first matching entry or null.
- `getAll`(name) returns every matching entry as an array.
- entries() iterates pairs in submission order.
- `File` controls return `File` objects, not filenames alone.

If multiple values are possible, use `getAll`. Calling get('interest') on a checkbox group only returns the first matching value. Convert `FormData` to an application object deliberately, and account for values that can be `File` objects.

~~~jsx
function readContactForm(form) {
  const data = new FormData(form);

  return {
    email: String(data.get('email') ?? ''),
    message: String(data.get('message') ?? ''),
    interests: data.getAll('interest').map(String),
  };
}
~~~

Only convert a `FormData` entry to a string when that field is expected to be text. Converting a `File` to a string does not upload or meaningfully serialize it.

### `FormData` events

The browser's formdata event fires when the browser constructs a form's data entry list, including when code calls `new FormData(form)`. It can be used to append or adjust data at that boundary, but prefer named native controls for ordinary fields. A React `onSubmit` handler that constructs a new `FormData` is often easier to follow.

Do not create hidden duplicate fields merely to make the JavaScript object convenient if they can become inconsistent with visible state. Derive a payload from the actual submitted values.

---

## 5. A reliable `onSubmit` handler

A typical React event handler follows a simple sequence:

1. Prevent the browser's default navigation only if the application will handle the submission itself.
2. Capture the form element and read its values.
3. Convert and validate the values needed by the application.
4. Show a pending state while asynchronous work is running.
5. Report success or failure without losing useful user input.

~~~jsx
import { useState } from 'react';

function ContactForm() {
  const [status, setStatus] = useState('idle');

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      email: String(data.get('email') ?? ''),
      message: String(data.get('message') ?? ''),
    };

    setStatus('pending');

    try {
      await sendMessage(payload);
      setStatus('success');
      form.reset();
    } catch {
      setStatus('error');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>

      <label>
        Message
        <textarea name="message" rows={5} required />
      </label>

      <button type="submit" disabled={status === 'pending'}>
        {status === 'pending' ? 'Sending...' : 'Send message'}
      </button>

      {status === 'success' && <p>Message sent.</p>}
      {status === 'error' && <p>Message was not sent. Please try again.</p>}
    </form>
  );
}
~~~

The function sendMessage stands for the application's API call. The example captures form and data before the await so it does not depend on the event after dispatch. It resets the browser-owned fields only after success. A failed request keeps the user's values available for correction or retry.

In a real interface, ensure pending, success, and failure updates are announced accessibly. Topic 031 covers accessible error messages and summaries.

---

## 6. Browser constraint validation

### What the browser checks

Constraint validation checks whether controls satisfy constraints supplied by HTML attributes and input types. Common constraints include:

- `required` for a non-empty value or `required` choice.
- type="email" and type="url" for browser-defined formats.
- min and max for numeric and date-like ranges.
- step for permitted numeric increments.
- `minLength` and `maxLength` for text.
- `pattern` for a regular expression constraint on supported inputs.
- `required` radio or checkbox choices.

~~~jsx
<form onSubmit={handleSubmit}>
  <label>
    Username
    <input
      name="username"
      minLength={3}
      maxLength={24}
      pattern="[A-Za-z0-9_]+"
      required
    />
  </label>

  <label>
    Age
    <input name="age" type="number" min="13" max="120" step="1" required />
  </label>

  <button type="submit">Continue</button>
</form>
~~~

The browser's validation rules can prevent an ordinary form submission before React's `onSubmit` handler runs. Browser length constraints are based on user-provided input and may not reject a value assigned programmatically. Validate the submitted value in application and server logic too. The browser may focus the first invalid field and show a built-in message. Exact wording and appearance vary by browser and platform.

A blank optional field usually does not fail a format constraint such as type="email"; `required` is the constraint that makes a value mandatory. A `required` checkbox requires that particular checkbox. It does not mean that at least one arbitrary checkbox in a group is selected. Use a clear group-level rule and custom handling for that requirement.

### Native feedback is useful, but limited

Native constraints are a good first layer. They are fast, work without custom JavaScript, can provide suitable mobile affordances, and expose `validity` state to the browser. However:

- Messages and styling differ across browsers.
- Cross-field rules may need application logic.
- A field can be valid in the browser and still be rejected by business rules.
- Invalid data can be sent without using the page's browser form.
- A browser's validation is not an authorization or security boundary.

Keep a server-side validation step for every value the server accepts. Client-side validation improves feedback; server-side validation protects the application and its data.

### `noValidate` and `formNoValidate`

Setting `noValidate` on a form disables the browser's automatic interactive validation during submission:

~~~jsx
<form noValidate onSubmit={handleSubmit}>
  ...
</form>
~~~

This can make sense when the application intentionally replaces native submission feedback with its own complete validation and accessible error presentation. It also means the application must handle every relevant constraint itself.

A submit button can opt out for a particular submission using `formNoValidate`:

~~~jsx
<form onSubmit={handleSubmit}>
  <label>
    Email
    <input name="email" type="email" required />
  </label>

  <button type="submit">Submit</button>
  <button type="submit" formNoValidate name="intent" value="save-draft">
    Save incomplete draft
  </button>
</form>
~~~

Use bypass behavior only when it matches the operation. For example, a draft can be allowed to be incomplete while final submission requires valid fields. The server must still understand the intent and enforce its own rules.

---

## 7. Inspect and report `validity` from JavaScript

### checkValidity and reportValidity

A form or an individual control exposes the Constraint Validation API:

- `checkValidity()` returns true if the relevant controls are valid. When false, invalid events are fired on the invalid controls.
- `reportValidity()` checks `validity` and asks the browser to present its normal validation feedback for failures.
- A control's `validity` property describes which constraint failed.
- A control's `validationMessage` contains a browser-generated message when it is invalid.

~~~jsx
function validateBeforePreview(form) {
  if (!form.reportValidity()) {
    return false;
  }

  showPreview(new FormData(form));
  return true;
}
~~~

Use reportValidity when a user action needs to validate a form without submitting it, such as a preview step. Do not call it reflexively inside every `onSubmit` handler: ordinary browser submission already checks constraints before the submit event.

The `checkValidity()` method answers whether constraints pass but does not ask the browser to display its interactive feedback. It is useful when code needs a boolean result, though an application still needs to explain failures.

### Programmatic submission: requestSubmit versus submit

Use `requestSubmit()` when JavaScript needs to request a normal form submission. It behaves like activating a submit button: it runs interactive constraint validation, dispatches the submit event, and can be canceled by the handler.

~~~jsx
function submitFromToolbar(form) {
  form.requestSubmit();
}
~~~

When the exact submit button matters, pass it to requestSubmit(submitter), if appropriate:

~~~jsx
function submitAsDraft(form, draftButton) {
  form.requestSubmit(draftButton);
}
~~~

The legacy `form.submit()` method is different. It bypasses constraint validation and does not dispatch the submit event. Calling it can skip React's `onSubmit` logic and skip the expected checks. Avoid it for normal user submission.

The JavaScript `form.reset()` method restores uncontrolled controls to their default values. Controlled fields need their React state reset too. Topic 033 covers browser-owned form values and refs.

### React `onInvalid`

The native invalid event does not bubble in the same way as submit. React's `onInvalid` event bubbles, so a form can observe invalid controls:

~~~jsx
function SignupForm() {
  function handleInvalid(event) {
    console.log('Invalid field:', event.target.name);
  }

  return (
    <form onInvalid={handleInvalid}>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <button type="submit">Join</button>
    </form>
  );
}
~~~

Use this to coordinate custom feedback if needed. Do not cancel invalid behavior unless you also provide a complete replacement. For a polished accessible error summary and field messaging, follow topic 031.

---

## 8. Custom constraints and cross-field rules

Some rules involve more than one field, such as confirming an email address, requiring an end date after a start date, or requiring one of several optional contact methods. Native single-field attributes cannot express every rule.

The Constraint Validation API lets a control receive a custom error message. A non-empty message makes it invalid; an empty string clears the custom error:

~~~jsx
function checkEmailMatch(primaryInput, confirmationInput) {
  if (primaryInput.value !== confirmationInput.value) {
    confirmationInput.setCustomValidity('The email addresses must match.');
  } else {
    confirmationInput.setCustomValidity('');
  }
}
~~~

A custom `validity` message must be cleared when the value becomes valid. If it is set once and never cleared, the form remains invalid even after the user fixes the field.

A React-controlled implementation can validate when either field changes and again before presenting custom feedback:

~~~jsx
import { useRef, useState } from 'react';

function EmailConfirmation() {
  const [email, setEmail] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const confirmationRef = useRef(null);

  function updateConfirmation(value) {
    setConfirmation(value);

    const input = confirmationRef.current;
    if (input) {
      const message =
        value !== '' && value !== email ? 'The email addresses must match.' : '';
      input.setCustomValidity(message);
    }
  }

  function updateEmail(value) {
    setEmail(value);

    const input = confirmationRef.current;
    if (input) {
      const message =
        confirmation !== '' && value !== confirmation
          ? 'The email addresses must match.'
          : '';
      input.setCustomValidity(message);
    }
  }

  return (
    <>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => updateEmail(event.currentTarget.value)}
          required
        />
      </label>

      <label>
        Confirm email
        <input
          ref={confirmationRef}
          type="email"
          value={confirmation}
          onChange={(event) => updateConfirmation(event.currentTarget.value)}
          required
        />
      </label>
    </>
  );
}
~~~

This example illustrates synchronization, but a production form should also explain the mismatch visibly and accessibly. Consider when to show the message: showing an error on every initial render can be noisy, while showing it after the user edits or attempts submission is more useful. Topic 031 covers that presentation.

For many forms, application-level validation that returns a list of field errors is easier to test than placing every rule in the DOM. Whether using browser `validity` or application logic, keep the rule itself in a clear, reusable function and validate again on the server.

---

## 9. Controlled fields, reset, and value retention

### Reset uncontrolled fields

A reset button or `form.reset()` restores uncontrolled controls to their initial default values. It does not mean "clear every field in every React state variable":

~~~jsx
<form>
  <input name="nickname" defaultValue="Guest" />
  <button type="reset">Restore initial values</button>
</form>
~~~

### Reset controlled fields through state

Controlled inputs receive current values from React state. Reset that state explicitly:

~~~jsx
import { useState } from 'react';

function NameForm() {
  const initialName = '';
  const [name, setName] = useState(initialName);

  function resetForm(event) {
    event.preventDefault();
    setName(initialName);
  }

  return (
    <form onReset={resetForm}>
      <label>
        Name
        <input
          name="name"
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
        />
      </label>
      <button type="reset">Clear name</button>
    </form>
  );
}
~~~

If a form mixes controlled and uncontrolled fields, define one reset path that resets both React state and browser-owned values. A reset should return to intentional defaults, which may differ from empty strings.

### Keep values after a failed request

Do not clear fields before the request succeeds. Preserve values if a network error or server validation failure occurs so the user can retry or fix the data.

For controlled forms, state already owns the values. For uncontrolled forms, read `FormData` before waiting and only call `form.reset()` after success. If you need to preserve a value after changing server state, update the controlled value or defaultValue intentionally.

React 19 function-valued form Actions reset uncontrolled fields after the `Action` completes without throwing. Returning an error result does not by itself prevent that reset. If validation fails and the values should remain, store and reapply the submitted values as defaults or use a controlled form. `Action` behavior is described in the next section.

---

## 10. React form Actions

React 19 supports passing a function to the form's action prop. React calls the function with `FormData` when the form is submitted:

~~~jsx
async function saveProfile(formData) {
  const displayName = String(formData.get('displayName') ?? '');
  await saveToServer({ displayName });
}

function ProfileForm() {
  return (
    <form action={saveProfile}>
      <label>
        Display name
        <input name="displayName" defaultValue="" required />
      </label>
      <button type="submit">Save profile</button>
    </form>
  );
}
~~~

When a function is used as the action, React runs it as an `Action` in a `Transition` and provides integration for pending states. The form can use uncontrolled fields; the action receives their named values without manually creating `FormData` in `onSubmit`.

A form action may also be a URL, which preserves the browser's native submission model. A function-valued action is a React feature and is not the same thing as setting an HTML action URL. React Server Functions can be used as actions in server-capable setups, but require the corresponding framework and server configuration. A function-valued action uses POST regardless of the form method prop. If the form has both an onSubmit handler and a function action, React runs the Action after onSubmit unless the handler calls preventDefault(); avoid accidentally sending the same request twice.

Do not mix a function action and an `onSubmit` handler without a clear reason. They represent different submission paths. An `onSubmit` handler is useful when code needs the submit event, when working in older React versions, or when the application owns fetch, validation, and result handling. An action function is convenient for `FormData`-based submission and React's `Action` lifecycle.

### Pending state with `useFormStatus`

A descendant component can read whether its parent form is pending with `useFormStatus` from react-dom:

~~~jsx
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save'}
    </button>
  );
}
~~~

The component calling `useFormStatus` must be rendered inside the form it tracks. It cannot read the status of a form rendered by that same component above it.

~~~jsx
function ProfileForm() {
  return (
    <form action={saveProfile}>
      <label>
        Display name
        <input name="displayName" required />
      </label>
      <SubmitButton />
    </form>
  );
}
~~~

Pending state should prevent confusing duplicate actions when appropriate, but do not make a form unusable without explaining why. Keep labels stable enough that users understand which operation is running.

---

## 11. Client and server validation work together

Browser constraints are a user experience aid. They can be bypassed by:

- Disabling JavaScript or changing the page in developer tools.
- Sending a request directly without the page.
- Calling an endpoint with a script or another client.
- Replaying a request with changed values.
- Submitting a value that passes syntax checks but violates business rules.

Validate all untrusted input on the server before storing it or taking an action. The server must enforce authorization, ownership, uniqueness, allowed values, limits, and business rules. A valid email-shaped string does not establish identity. A hidden field is still user-controlled input.

Use the same conceptual rules on client and server when it improves consistency, but do not assume a client result is authoritative. The server response is the final decision. Return field-level errors where possible so the page can show the user how to correct the submission.

For uploads, validate file size, type, and content on the server. The file input's accept attribute and browser-side checks are only convenience. Topic 034 covers upload-specific handling.

---

## 12. Common mistakes and how to fix them

### The page reloads when I click submit

**Cause:** The browser's default form submission navigates to the action URL.

**Fix:** If the application owns the submission, call `preventDefault()` in `onSubmit` and perform the request. If navigation is intended, keep the native action behavior.

### My `onSubmit` handler never runs for invalid fields

**Cause:** Browser constraint validation stops the submission before dispatching submit.

**Fix:** Provide valid values, or deliberately use `noValidate` and implement the complete validation experience yourself. Do not assume a missing submit event means the handler is broken.

### Required fields are skipped by an API request

**Cause:** Code called `form.submit()`, which bypasses constraint validation and the submit event.

**Fix:** Prefer `requestSubmit()` for normal programmatic submission, or call `reportValidity()` if validating a step without submitting.

### `FormData` is missing a field

**Cause:** The control has no name, is disabled, is unchecked, or has no selected value.

**Fix:** Inspect the control name and successful-control rules. Read repeated values with `getAll`().

### Only one checkbox value appears

**Cause:** Code used get() for a repeated name.

**Fix:** Use `getAll`() for checkbox groups and multiple selects.

### The submit button's value is missing

**Cause:** `new FormData(form)` does not automatically represent every possible activated submitter.

**Fix:** Inspect the native submitter on the submit event or use the browser `FormData` constructor form-plus-submitter overload where supported.

### Calling `preventDefault()` stopped everything

**Cause:** `preventDefault()` canceled native navigation but the handler did not replace it with a request or other result.

**Fix:** Treat prevention and the application action as two separate steps. After preventing the default, perform the intended work and present its outcome.

### A draft button still requires every field

**Cause:** Native validation runs for every submit button by default.

**Fix:** Use `formNoValidate` for the draft submitter when incomplete drafts are allowed, and verify that the server treats that intent appropriately.

### Custom `validity` keeps failing after the value is corrected

**Cause:** A prior non-empty `setCustomValidity()` message was not cleared.

**Fix:** Call setCustomValidity('') when the custom rule passes.

### The form clears even though the server returned validation errors

**Cause:** An `Action` completed normally, so React reset uncontrolled fields.

**Fix:** Preserve and reapply submitted values, or control fields with state when values must remain after a failed attempt.

### Controlled fields do not clear on reset

**Cause:** Native reset restored the DOM, but React state still supplies the old value.

**Fix:** Reset the state that controls each field in onReset or in the reset action.

### A pending submit happens twice

**Cause:** The user can submit again before the first request completes, or the request handler does not guard against repeated activation.

**Fix:** Use a pending state, disable or otherwise guard the submit action, and make server operations safe against duplicate requests when needed.

### Client validation is treated as security

**Cause:** The server trusts data because a browser form marked it valid.

**Fix:** Validate and authorize on the server for every request.

---

## 13. A complete API-backed submission example

This example demonstrates native `required` and email constraints, `FormData` parsing, pending state, asynchronous submission, success handling, failure retention, and deliberate reset:

~~~jsx
import { useState } from 'react';

async function sendFeedback(payload) {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('The feedback request failed.');
  }
}

function FeedbackForm() {
  const [status, setStatus] = useState('idle');

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      email: String(data.get('email') ?? ''),
      message: String(data.get('message') ?? ''),
      topics: data.getAll('topic').map(String),
    };

    setStatus('pending');

    try {
      await sendFeedback(payload);
      form.reset();
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </label>

      <label>
        Feedback
        <textarea name="message" rows={5} maxLength={2000} required />
      </label>

      <fieldset>
        <legend>Related topics</legend>
        <label>
          <input type="checkbox" name="topic" value="performance" />
          Performance
        </label>
        <label>
          <input type="checkbox" name="topic" value="accessibility" />
          Accessibility
        </label>
      </fieldset>

      <button type="submit" disabled={status === 'pending'}>
        {status === 'pending' ? 'Sending...' : 'Send feedback'}
      </button>

      {status === 'success' && <p>Thank you. Your feedback was sent.</p>}
      {status === 'error' && (
        <p role="alert">
          Your feedback could not be sent. Your entries are still here; try again.
        </p>
      )}
    </form>
  );
}
~~~

The browser prevents this handler from running when `required` or email constraints fail. The request still needs server validation. The response should be handled in a way that preserves useful input when it fails, and success feedback should be announced to assistive technology.

This example resets uncontrolled fields after a successful response. If the fields were controlled, reset their state instead. If the server returns specific field errors, keep values and connect those errors to their controls as described in topic 031.

---

## 14. Testing submission and validation

Test the user-visible behavior and the request data, not just whether a function was called:

1. Submit an empty form and confirm the first invalid field receives useful browser feedback.
2. Enter a malformed email or URL and confirm the format constraint behaves as expected.
3. Use keyboard submission from a text field.
4. Confirm a non-submit button inside the form does not submit it.
5. Check that `onSubmit` prevents navigation only when the application replaces the default action.
6. Inspect `FormData` for names, empty values, repeated checkbox values, selected options, files, and submitter details.
7. Confirm `requestSubmit()` follows validation and submit handling.
8. Confirm `form.submit()` is not used accidentally to bypass validation and React handlers.
9. Test the draft submitter separately from the normal submitter.
10. Cause a network failure and verify the user's values remain available.
11. Confirm a successful submission resets uncontrolled or controlled fields according to the design.
12. Test the page at narrow widths and with keyboard-only navigation.
13. Verify server errors are announced and associated with the correct field.
14. Submit malformed requests directly to the server endpoint in security tests.

Automated browser tests should submit real forms and observe validation, focus, pending state, request payload, and recovery behavior. Unit tests for a parser or validation function are useful, but they do not replace a browser-level check of native constraints.

---

## 15. Practice exercise

Build a registration form with these requirements:

- A `GET` search form and a separate `POST` registration form.
- Name, email, age, and password fields with suitable native types and autocomplete.
- A `required` radio group and an optional checkbox group.
- A draft action that can save an incomplete form.
- A final submit that requires valid data.
- A React submit handler or React 19 form `Action`, chosen intentionally.
- A pending state that prevents confusing duplicate submissions.
- `FormData` conversion that keeps repeated choices and file values correctly typed.
- A server response path that preserves values and shows accessible errors.
- A reset action that restores all controlled and uncontrolled fields as intended.

Test the form with an empty submission, valid submission, invalid server response, network failure, keyboard navigation, and the draft button.

---

## 16. Frequently asked questions

### Does React automatically prevent a form from navigating?

No. An `onSubmit` handler can call `preventDefault()` to stop the browser's default navigation. A function-valued React form `Action` is a separate React submission mechanism. A URL-valued action uses browser navigation or request behavior.

### Why did the browser stop my React submit handler from running?

Interactive constraint validation happens before the submit event. If a field is invalid, the browser reports the error and does not dispatch submit. The handler runs once constraints pass, or when validation is intentionally bypassed.

### Does `preventDefault()` validate the form?

No. It only cancels a browser default action. Native validation runs as part of ordinary submission before submit is dispatched. Use browser constraints or explicit validation logic for correctness.

### Does type="email" prove an address is real?

No. It checks a browser-defined syntax constraint. It does not confirm the mailbox exists, belongs to the user, or is authorized for an action.

### Why does an unchecked checkbox not appear in `FormData`?

Unchecked checkboxes are omitted by native successful-control rules. If the server needs an explicit false value, interpret the missing entry accordingly or construct an explicit data object.

### Why does get() miss selected checkbox values?

get() returns only the first entry with that name. Use `getAll`() for repeated names.

### Why is the submit button's name missing from my `FormData`?

The activated button is the submitter. A `FormData` constructed only from the form may omit its name and value. Read the submitter from the submit event or use the `FormData` constructor overload that accepts the submitter when supported.

### What is the difference between `noValidate` and `formNoValidate`?

`noValidate` disables automatic interactive validation for the whole form. `formNoValidate` bypasses it for one submit button. Use either only when the corresponding code and server path supply the needed validation.

### What is the difference between `checkValidity()` and `reportValidity()`?

Both check constraints and return whether they pass. `reportValidity()` additionally asks the browser to show its interactive feedback. Ordinary submission normally performs interactive validation already.

### What is the difference between `requestSubmit()` and `submit()`?

`requestSubmit()` follows normal submit behavior, including constraint validation and the submit event. `submit()` bypasses validation and does not dispatch submit.

### Should I call `reportValidity()` inside every `onSubmit` handler?

Usually not. A normal browser submission has already run interactive validation before it dispatched submit. `reportValidity()` is useful when validating outside an ordinary submit attempt.

### Does React's `onInvalid` bubble?

React's `onInvalid` event bubbles, which allows a form-level handler to observe invalid descendants. Native invalid event behavior differs, so use React's documented handler behavior rather than assuming every browser event bubbles.

### Why does custom `validity` stay invalid after correction?

A custom message persists until cleared. Call setCustomValidity('') when the rule passes.

### Should I use native validation or build everything myself?

Use native constraints for appropriate individual-field rules. Add custom application validation for cross-field or domain rules. If replacing browser feedback, provide complete accessible field-level messages and summaries.

### Does client-side validation make the server safe?

No. Requests can be sent without the page. Validate, authorize, and constrain every submitted value on the server.

### Should I send passwords in a `GET` form?

No. `GET` values appear in URLs and can be logged or copied. Use HTTPS and an appropriate `POST` flow for sensitive data.

### Should every button inside a form submit?

No. Use type="button" for independent actions and type="submit" for submission. Otherwise a button may submit by default.

### How do I keep values after a failed fetch?

Do not call reset before success. For uncontrolled fields, keep the DOM values and reset only after success. For controlled fields, leave state unchanged on failure.

### Why did a React form `Action` clear my fields after an error response?

React resets uncontrolled fields when the `Action` completes without throwing. Returning an ordinary error object is still a normal completion. Preserve and reapply values or use controlled state when they must remain.

### Does `form.reset()` clear React state?

No. It resets browser-owned field values. Controlled values come from React state, so reset that state too.

### Should I use an `onSubmit` handler or a function-valued action?

Use `onSubmit` when you need the event and own the client request path, or when supporting React versions without function Actions. Use a function-valued action in React 19 when `FormData`-based `Action` behavior and its `Transition` integration fit the task. Avoid running two competing submission paths.

### When should a failed submission reset the form?

Usually only after a successful operation. If validation or a network request fails, preserve the entries so the user can correct or retry them.

---

## 17. Key takeaways

- A form provides semantic grouping, keyboard submission, native validation, and a standard data boundary.
- Use `onSubmit` and `preventDefault()` when the React application replaces browser navigation with its own submission flow.
- A URL form action and a function-valued React `Action` are different mechanisms. React function Actions are supported in React 19.
- `FormData` contains named successful controls. Disabled and unchecked controls are omitted, repeated values need `getAll`(), and files are `File` objects.
- Native validation normally runs before the submit event. Required, type, range, length, and `pattern` constraints are useful first-line feedback.
- `checkValidity()`, `reportValidity()`, `requestSubmit()`, and `submit()` have different effects.
- Clear custom `validity` messages when a value becomes valid.
- Keep user input after errors and reset fields only at the right point.
- Client validation helps users. The server must still validate and authorize every request.

---

## Further reading

- [React form component reference](https://react.dev/reference/react-dom/components/form)
- [React input component reference](https://react.dev/reference/react-dom/components/input)
- [React requestFormReset reference](https://react.dev/reference/react-dom/requestFormReset)
- [MDN: Form validation](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation)
- [MDN: `FormData`](https://developer.mozilla.org/en-US/docs/Web/API/`FormData`)
- [MDN: HTMLFormElement.requestSubmit](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/requestSubmit)
- [WHATWG HTML Standard: Form control infrastructure](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html)

---

## Related topics

- [027 - Event Propagation and Default Actions](027-event-propagation-and-default-actions.md)
- [028 - Controlled Form Elements](028-controlled-form-elements.md)
- [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md)
- [031 - Accessible Validation Messages and Error Summaries](031-accessible-validation-messages.md)
- [032 - Managing State for Multi-Field Forms](032-multi-field-form-state.md)
- [033 - Uncontrolled Forms, Refs, and Default Values](033-uncontrolled-forms-and-refs.md)
- [034 - `File` Inputs and Upload Flows](034-file-inputs-and-upload-flows.md)
