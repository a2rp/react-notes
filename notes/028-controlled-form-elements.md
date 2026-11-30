# 028 - Controlled Form Elements

> **Level:** Beginner to intermediate - **Stage:** Events and forms - **Prerequisites:** Topics 014-027
>
> **Core idea:** A form element is controlled when React props determine its current `value` or `checked` state. Keep that `value` in React state, update it synchronously from `onChange`, and choose uncontrolled fields when the browser can own the `value` until submission.

## Learning objectives

By the end of this chapter, you should be able to:

- Distinguish a controlled field from an uncontrolled field.
- Choose between `value` and `defaultValue`, and between `checked` and `defaultChecked`.
- Keep controlled text inputs, text areas, selects, checkboxes, and radio buttons in sync with state.
- Keep control values stable throughout the element's lifetime.
- Preserve caret and typing behavior by updating from the DOM `value` synchronously.
- Understand why number inputs still expose a string `value` and why file inputs are special.
- Build reusable field components with clear controlled and uncontrolled APIs.
- Reset controlled state and understand how form submission affects field values.
- Decide when form state should be controlled and when browser-owned state is sufficient.
- Keep input updates responsive when other UI updates are expensive.

---

## Prerequisites

Read [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md), [026 - Event Objects and React's Event System](026-event-objects-and-react-event-system.md), and [027 - Event Propagation, Default Actions, and Cancellation](027-event-propagation-and-default-actions.md) first. You should understand event handlers, state updates, and form submission.

Topic 029 examines individual inputs, selects, checkboxes, and radio buttons in more detail. This chapter establishes their shared control model.

---

## Theory notes

### Controlled and uncontrolled describe who owns the current `value`

A field is controlled when its current `value` comes from a prop. In a typical React form, the `value` is stored in state and passed back to the field on every render:

~~~jsx
import { useState } from "react";

function NameField() {
  const [name, setName] = useState("");

  function handleChange(event) {
    setName(event.currentTarget.value);
  }

  return (
    <label>
      Name
      <input value={name} onChange={handleChange} />
    </label>
  );
}
~~~

The flow is:

1. React renders the input with the `value` from state.
2. The user edits the input.
3. React calls `onChange`.
4. The handler reads the new `value` and updates state.
5. React renders again with the updated `value`.

The handler must update the controlling state synchronously. If the state does not change, React renders the previous `value` back into the field.

An uncontrolled field lets the browser own its current `value`. React can provide an initial `value`, but it does not control subsequent edits:

~~~jsx
function UncontrolledNameField() {
  return <input name="name" defaultValue="Ada" />;
}
~~~

The `defaultValue` prop sets the initial `value`. After the user edits the field, the browser holds the current `value`. To read it later, use `FormData` or a ref.

Controlled and uncontrolled are useful descriptions, not rigid labels for an entire component. A component can control one field while leaving another field to the browser.

### `value` and `defaultValue` have different jobs

For text-like inputs and text areas:

- `value` declares the current `value` React should render.
- `defaultValue` declares the initial `value` for a browser-owned field.

Do not pass both. Choose one ownership model.

~~~jsx
function ControlledTitle({ title, onTitleChange }) {
  return (
    <label>
      Title
      <input
        value={title}
        onChange={event => onTitleChange(event.currentTarget.value)}
      />
    </label>
  );
}

function UncontrolledTitle() {
  return (
    <label>
      Title
      <input name="title" defaultValue="Draft" />
    </label>
  );
}
~~~

Changing a controlled `value` changes what the field displays. Changing an uncontrolled field's `defaultValue` is not a substitute for controlling its current `value` after it has mounted.

Use a controlled `value` when other UI needs the current `value` before submission, such as live search, character counts, conditional fields, or validation feedback. Use `defaultValue` when the form only needs to collect the current field `value` at submit time and no live React behavior depends on every edit.

### `checked` and `defaultChecked` control boolean state

For checkboxes and radio buttons, the current state is `checked` or unchecked:

- `checked` controls the current selection.
- `defaultChecked` sets the initial selection for an uncontrolled field.

~~~jsx
import { useState } from "react";

function TermsAgreement() {
  const [accepted, setAccepted] = useState(false);

  return (
    <label>
      <input
        type="checkbox"
        checked={accepted}
        onChange={event => setAccepted(event.currentTarget.checked)}
      />
      I agree to the terms
    </label>
  );
}
~~~

For a checkbox, read `currentTarget`.checked, not `currentTarget`.value. The `value` prop on a checkbox is its form-submission `value`. It does not tell React whether the checkbox is `checked`.

~~~jsx
<input type="checkbox" name="updates" value="weekly" checked={enabled} />
~~~

Here enabled determines whether the box is `checked`. If `checked`, the browser submits the string weekly under the name updates. An unchecked checkbox is not included in `FormData`.

### A controlled `value` must stay controlled

Do not switch the same field from uncontrolled to controlled or from controlled to uncontrolled during its lifetime.

~~~jsx
// Uncontrolled for the entire lifetime
<input defaultValue="Starting text" />

// Controlled for the entire lifetime
<input value={text} onChange={handleChange} />
~~~

This is unsafe when text starts undefined and later becomes a string:

~~~jsx
// Avoid: the field changes ownership when the async value arrives
<input value={profile?.name} onChange={handleChange} />
~~~

Choose a stable initial `value`:

~~~jsx
<input value={profile?.name ?? ""} onChange={handleChange} />
~~~

For controlled text inputs, `value` must be a string for the entire lifetime. Use an empty string for an empty field, not null or undefined. For checkboxes and radio buttons, `checked` should remain a boolean. For a controlled multiple select, `value` should remain an array of strings.

If the component should not render until its initial data is ready, it can instead wait to mount the field. Whichever approach you choose, keep the control model stable after mount.

### Update controlled state synchronously from the DOM

For a text input, store the `value` received from the input during `onChange`:

~~~jsx
function handleChange(event) {
  setText(event.currentTarget.value);
}
~~~

Do not delay this update, and do not put the state update that controls the input inside a Transition. React needs the latest `value` immediately so the next render matches what the user typed.

~~~jsx
function handleChange(event) {
  const nextValue = event.currentTarget.value;

  // Keep the input's own state update urgent and synchronous.
  setText(nextValue);

  // Other expensive UI may use a deferred value or a separate transition.
}
~~~

If you transform the `value` on every keystroke, the caret can jump or the browser's editing behavior can feel broken. For example, converting every character to uppercase before storing it does not preserve the exact DOM `value` the user just entered.

~~~jsx
// Avoid for a normal controlled text input:
function handleChange(event) {
  setText(event.currentTarget.value.toUpperCase());
}
~~~

If normalization is needed, consider applying it on blur or submit. If it must happen while typing, preserve the selection deliberately and test composition input, paste, and cursor movement.

Controlled state does not mean every expensive result must re-render urgently. Keep the input `value` synchronous, then defer derived rendering with `useDeferredValue` or update a separate non-urgent state.

### A text area uses `value` or `defaultValue`

React's textarea uses the same controlled model as a text input:

~~~jsx
import { useState } from "react";

function MessageEditor() {
  const [message, setMessage] = useState("");

  return (
    <label>
      Message
      <textarea
        name="message"
        value={message}
        onChange={event => setMessage(event.currentTarget.value)}
        rows={5}
      />
    </label>
  );
}
~~~

For an uncontrolled text area, use `defaultValue`:

~~~jsx
<textarea name="message" defaultValue="Write a message..." />
~~~

Do not put children inside a React textarea to set its initial text. Use `defaultValue` instead. A text area cannot be controlled and uncontrolled at the same time, and a controlled text area must update its `value` synchronously in `onChange`.

### A select is controlled at the select element

Pass `value` or `defaultValue` to the select element. React does not use selected on individual option elements.

~~~jsx
import { useState } from "react";

function CountrySelect() {
  const [country, setCountry] = useState("in");

  return (
    <label>
      Country
      <select
        name="country"
        value={country}
        onChange={event => setCountry(event.currentTarget.value)}
      >
        <option value="">Choose a country</option>
        <option value="in">India</option>
        <option value="jp">Japan</option>
        <option value="br">Brazil</option>
      </select>
    </label>
  );
}
~~~

The controlled `value` must match an option `value`. If an empty `value` means no selection, include an option whose `value` is the empty string. For an uncontrolled select, use `defaultValue` on the select.

For a multiple select, `value` is an array of selected option values:

~~~jsx
import { useState } from "react";

function LanguageSelect() {
  const [languages, setLanguages] = useState(["js"]);

  function handleChange(event) {
    const selected = Array.from(
      event.currentTarget.selectedOptions,
      option => option.value
    );
    setLanguages(selected);
  }

  return (
    <select
      multiple
      name="languages"
      value={languages}
      onChange={handleChange}
    >
      <option value="js">JavaScript</option>
      <option value="ts">TypeScript</option>
      <option value="py">Python</option>
    </select>
  );
}
~~~

All items in the array should be strings that match option values. For an uncontrolled multi-select, pass an array to `defaultValue`.

### Radio buttons form one controlled choice

Radio buttons that represent one choice should share a name. Store the selected `value`, then derive each radio button's `checked` prop from that `value`:

~~~jsx
import { useState } from "react";

function DeliveryOptions() {
  const [delivery, setDelivery] = useState("standard");

  return (
    <fieldset>
      <legend>Delivery speed</legend>
      <label>
        <input
          type="radio"
          name="delivery"
          value="standard"
          checked={delivery === "standard"}
          onChange={event => setDelivery(event.currentTarget.value)}
        />
        Standard
      </label>
      <label>
        <input
          type="radio"
          name="delivery"
          value="express"
          checked={delivery === "express"}
          onChange={event => setDelivery(event.currentTarget.value)}
        />
        Express
      </label>
    </fieldset>
  );
}
~~~

The radio `value` identifies the chosen option for form submission. The `checked` prop determines whether that option is currently selected. In a group, only one option should be `checked`.

### File inputs are browser-owned

A file input is a special case. The user selects `files` through the browser, and application code cannot set its `value` to an arbitrary local path. Treat it as uncontrolled and read its `FileList` from the change event or a ref:

~~~jsx
function FilePicker({ onFiles }) {
  function handleChange(event) {
    const files = Array.from(event.currentTarget.files ?? []);
    onFiles(files);
  }

  return (
    <label>
      Attach files
      <input type="file" name="attachments" multiple onChange={handleChange} />
    </label>
  );
}
~~~

The file input's `files` property contains File objects. A controlled string `value` cannot represent a user's local `files`. To clear the selection, reset the form, clear the element through a ref using the browser-supported empty `value`, or remount the input intentionally. Never try to assign a local file path.

### Some values are strings even when they look numeric

Text, number, date, time, and many other input values are exposed as strings. A number input's `currentTarget`.value is a string, and it can be empty while the user is editing.

~~~jsx
import { useState } from "react";

function QuantityField() {
  const [quantityText, setQuantityText] = useState("");
  const parsed = quantityText === "" ? null : Number(quantityText);

  return (
    <label>
      Quantity
      <input
        type="number"
        min="0"
        value={quantityText}
        onChange={event => setQuantityText(event.currentTarget.value)}
      />
      <output>
        {parsed === null || Number.isNaN(parsed)
          ? "Enter a quantity"
          : "Quantity: " + parsed}
      </output>
    </label>
  );
}
~~~

Keeping the editing `value` as a string preserves states such as an empty field. Convert it for calculations or validation rather than assuming every intermediate string is a valid number. The DOM also exposes valueAsNumber for numeric controls, but it is NaN when there is no valid number.

### Read-only and `disabled` fields differ

Both `readOnly` and `disabled` prevent ordinary editing, but they have different form and focus behavior:

- A read-only control can usually receive focus and is included in form submission.
- A `disabled` control cannot be interacted with and is omitted from successful form controls.

If a field is controlled by `value` or `checked` but is intentionally not editable, use the appropriate `readOnly` or `disabled` behavior for that field type. A controlled field that has no `onChange` handler and is not intentionally read-only produces a React warning and cannot be edited.

~~~jsx
<input value={accountId} readOnly />
<input value={computedCode} disabled />
~~~

Do not disable a field solely to make it look muted if the `value` still needs to be submitted. Use styling or `readOnly` when that better matches the intended behavior.

### Controlled fields and form submission

Both controlled and uncontrolled fields can be submitted with `FormData` if they have a name and are successful controls. A form submission includes current user values, not React variable names:

~~~jsx
function PreferencesForm({ onSave }) {
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSave(formData);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Display name
        <input name="displayName" defaultValue="Ada" />
      </label>
      <label>
        <input type="checkbox" name="digest" value="weekly" defaultChecked />
        Weekly digest
      </label>
      <button type="submit">Save</button>
    </form>
  );
}
~~~

The checkbox contributes digest=weekly only when `checked`. Unnamed fields are not included. Disabled fields are not included. A radio group contributes the selected option's `value`.

Controlled state is useful when the application needs the current `value` before submit. If values are only read at submission, an uncontrolled form with `FormData` can be simpler and avoids updating React state on every keystroke.

### Resetting fields

A native form reset restores uncontrolled fields to their defaults. A controlled field is rendered from React state, so reset the state that owns its `value`:

~~~jsx
import { useState } from "react";

function ResettableNameForm() {
  const initialName = "Ada";
  const [name, setName] = useState(initialName);

  function handleReset() {
    setName(initialName);
  }

  return (
    <form onReset={handleReset}>
      <label>
        Name
        <input name="name" value={name} onChange={event => setName(event.currentTarget.value)} />
      </label>
      <button type="reset">Reset</button>
    </form>
  );
}
~~~

For more complex forms, represent the fields in one object and restore the initial object in the reset handler. Keep the state update and the browser reset behavior aligned so the next render does not restore stale controlled values.

React form Actions reset uncontrolled fields after a successful Action. Controlled fields continue to display the `value` provided by React state, so update that state if the successful submission should clear them. Form Actions are discussed in topic 078.

### Reusable components can expose controlled or uncontrolled APIs

A reusable field should make ownership clear. A controlled component accepts a current `value` and change callback:

~~~jsx
import { useId } from "react";

function TextField({ label, value, onChange, name }) {
  const id = useId();

  return (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        name={name}
        value={value}
        onChange={event => onChange(event.currentTarget.value)}
      />
    </label>
  );
}
~~~

The parent owns the current `value`:

~~~jsx
import { useState } from "react";

function ProfileEditor() {
  const [email, setEmail] = useState("");

  return (
    <TextField
      label="Email"
      name="email"
      value={email}
      onChange={setEmail}
    />
  );
}
~~~

A reusable component may instead accept `defaultValue` and let the browser own the field until submission. Avoid APIs where a prop sometimes means the current `value` and sometimes means the initial `value`. If a component supports both models, document that clearly and do not switch models after it mounts.

Controlled components are flexible because their parent can coordinate values and validation. Uncontrolled components are easier to configure and can avoid state plumbing when a `value` is only needed at submit time.

### Keep input updates responsive

Controlled inputs need immediate state updates. If typing also causes expensive rendering, separate the state needed for the input from slower derived content:

~~~jsx
import { useDeferredValue, useState } from "react";

function SearchPage({ records }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const results = searchRecords(records, deferredQuery);

  return (
    <>
      <label>
        Search records
        <input
          value={query}
          onChange={event => setQuery(event.currentTarget.value)}
        />
      </label>
      <ResultList records={results} />
    </>
  );
}
~~~

The input state updates synchronously. The expensive result rendering can lag behind using a deferred `value`. Do not wrap the state update that controls a text input in `startTransition`; React does not support Transition updates for controlling text inputs.

Before adding performance tools, keep the state close to the field and avoid making unrelated large parts of the application depend on each keystroke. Then measure whether deferred rendering or another design is needed.

---

## Example walkthrough

### A profile form with controlled fields and a browser-owned file

This example controls text, select, and checkbox values because the preview needs them immediately. The file input remains uncontrolled because the browser owns the selected `files`.

~~~jsx
import { useState } from "react";

function ProfileForm({ onSave }) {
  const [profile, setProfile] = useState({
    displayName: "",
    timezone: "Asia/Kolkata",
    publicProfile: false
  });

  function updateField(field, value) {
    setProfile(current => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSave({
      displayName: profile.displayName,
      timezone: profile.timezone,
      publicProfile: profile.publicProfile,
      avatarFiles: formData.getAll("avatar")
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Display name
        <input
          name="displayName"
          value={profile.displayName}
          onChange={event => updateField("displayName", event.currentTarget.value)}
          required
        />
      </label>

      <label>
        Time zone
        <select
          name="timezone"
          value={profile.timezone}
          onChange={event => updateField("timezone", event.currentTarget.value)}
        >
          <option value="Asia/Kolkata">India</option>
          <option value="Europe/London">United Kingdom</option>
          <option value="America/New_York">United States, Eastern</option>
        </select>
      </label>

      <label>
        <input
          type="checkbox"
          name="publicProfile"
          value="yes"
          checked={profile.publicProfile}
          onChange={event => updateField("publicProfile", event.currentTarget.checked)}
        />
        Make my profile public
      </label>

      <label>
        Avatar
        <input type="file" name="avatar" accept="image/*" />
      </label>

      <button type="submit">Save profile</button>
    </form>
  );
}
~~~

Each controlled field has one source of truth in the profile state. Its `onChange` updates that state synchronously. The file picker is read from `FormData` at submit time and is not given a controlled `value`.

### An uncontrolled form read with `FormData`

If the page does not need live field values, a browser-owned form can be concise:

~~~jsx
function FeedbackForm({ onSend }) {
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSend({
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? "")
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Email
        <input name="email" type="email" defaultValue="" required />
      </label>
      <label>
        Feedback
        <textarea name="message" defaultValue="" required />
      </label>
      <button type="submit">Send feedback</button>
    </form>
  );
}
~~~

The browser owns the current input values while the user edits. React reads them at submission time. This is still a React form; it simply does not mirror each keystroke into component state.

---

## Common mistakes and debugging

### Passing `value` without updating it

**Problem:** The input appears read-only or every keystroke disappears.

**Fix:** If the field is controlled, update its state from `currentTarget`.value synchronously in `onChange`. If it should only have an initial `value`, use `defaultValue`.

### Reading `value` from a checkbox

**Problem:** Checkbox state never reflects whether the box is `checked`.

**Fix:** Read `currentTarget`.checked. The checkbox `value` is the string submitted when the box is `checked`.

### Starting with undefined and later passing a string

**Problem:** React warns that an input is changing from uncontrolled to controlled.

**Fix:** Initialize the controlled text `value` to an empty string or normalize with `value` ?? "". Keep `checked` a boolean for the full lifetime.

### Passing both `value` and `defaultValue`

**Problem:** It is unclear whether the browser or React owns the field, and React may warn.

**Fix:** Pick controlled `value` or uncontrolled `defaultValue`. Do the same with `checked` and `defaultChecked`.

### Updating the controlled `value` asynchronously

**Problem:** Typing is reverted, delayed, or produces caret problems.

**Fix:** Store the exact DOM `value` during `onChange`. Run async work using the captured `value` after the input state has updated.

### Transforming every keystroke without preserving selection

**Problem:** The caret jumps when uppercasing, trimming, or formatting text during each input change.

**Fix:** Prefer normalizing on blur or submit. If live formatting is a requirement, preserve the selection and test typing, cursor movement, paste, and IME composition.

### Using a Transition for input state

**Problem:** A text input does not update as expected when its state update is marked non-urgent.

**Fix:** Update the controlling `value` synchronously. Defer expensive derived rendering with `useDeferredValue` or a separate state variable.

### Using children to initialize a textarea

**Problem:** A React textarea contains child text or does not behave as expected.

**Fix:** Use `defaultValue` for an uncontrolled textarea or `value` for a controlled textarea. Do not pass children.

### Putting selected on an option

**Problem:** An option does not stay selected under React control.

**Fix:** Put `value` or `defaultValue` on the parent select. For a multi-select, pass an array of selected values.

### Using number state without an empty `value`

**Problem:** The field cannot represent an empty or intermediate editing `value`.

**Fix:** Keep the editing `value` as a string. Parse it for calculations and handle the empty string explicitly.

### Trying to control a file picker

**Problem:** The application attempts to assign a local file path to an input `value`.

**Fix:** Leave the file input uncontrolled and read its `files`. Browsers do not let a page set a user's local file selection.

### Resetting a controlled form only in the DOM

**Problem:** A native reset occurs, but the next React render restores the old `value`.

**Fix:** Reset the state that controls the fields. A controlled `value` is determined by React state, not the DOM reset alone.

### Disabling a field that must be submitted

**Problem:** A `disabled` `value` is missing from `FormData`.

**Fix:** Disabled controls are omitted from successful form controls. Use `readOnly` where supported if the `value` should remain focusable and submitted, or add the needed data separately.

### Controlling fields that do not need live state

**Problem:** A simple form has extensive state plumbing even though values are used only after submission.

**Fix:** Use `defaultValue`, `defaultChecked`, and `FormData` when browser-owned editing is enough. Control only the fields whose current `value` needs to drive UI behavior.

---

## Q&A review

### 1. What is a controlled form element?

It is a field whose current `value` or `checked` state comes from React props, usually backed by component state.

### 2. What makes an input uncontrolled?

The browser owns its current `value`. React may provide an initial `value` through `defaultValue` or `defaultChecked`.

### 3. What is the difference between `value` and `defaultValue`?

`value` controls the current text `value`. `defaultValue` provides only the initial `value` for an uncontrolled field.

### 4. What is the difference between `checked` and `defaultChecked`?

`checked` controls whether a checkbox or radio is selected now. `defaultChecked` sets its initial selection.

### 5. Which event `value` should a controlled text input store?

Store `currentTarget`.value synchronously from `onChange`.

### 6. Which event property should a controlled checkbox read?

Read `currentTarget`.checked, not `currentTarget`.value.

### 7. What does a checkbox `value` prop mean?

It is the form-submission string included when that checkbox is `checked`. It does not determine whether the box is `checked`.

### 8. Can a field switch between controlled and uncontrolled?

No. Choose an ownership model and keep it for the field's lifetime.

### 9. What should an empty controlled text field use?

Use an empty string. Do not use null or undefined as the controlled `value`.

### 10. How is a controlled textarea initialized?

Use its `value` prop and synchronously update it in `onChange`. Use `defaultValue` for an uncontrolled textarea. Do not pass children.

### 11. How do I control a select?

Pass `value` to the select and update that `value` in `onChange`. For an uncontrolled select, use `defaultValue`.

### 12. Where does React expect select selection to be specified?

On the select element, not through a selected prop on an option.

### 13. How is a multiple select `value` represented?

As an array of strings matching the selected option values.

### 14. How should a radio group be controlled?

Store the selected `value`, give the radios a shared name, and set each `checked` prop by comparing its `value` to the selected `value`.

### 15. Can a file input be controlled with `value`?

No. Keep it browser-owned and read File objects from its `files` property or `FormData`.

### 16. Why keep a number input's editing state as a string?

The field exposes a string and may temporarily be empty or contain an intermediate `value` that is not a valid number.

### 17. Why can a controlled input's caret jump?

The handler may transform or delay the `value` instead of synchronously storing the exact current DOM `value`.

### 18. Can the controlling input state use a Transition?

No. Update text input state synchronously. Defer expensive derived rendering separately.

### 19. What is the difference between `readOnly` and `disabled`?

Read-only fields remain generally focusable and are included in form data. Disabled fields cannot be interacted with and are omitted from submission.

### 20. How do I read an uncontrolled form at submit time?

Use `FormData` with the form element from the submit event's `currentTarget`. Fields need names to be included.

### 21. Does a native form reset clear controlled state?

No. Update the state that owns the controlled values as part of the reset behavior.

### 22. When should I choose uncontrolled fields?

Use them when the current values are only needed at submission and the UI does not need to react to every edit.

---

## Practice task

Build a profile settings form with a display name, numeric age, country select, notification checkbox, contact preference radios, biography text area, and avatar file picker.

1. Make the display name and biography controlled because a live preview displays them.
2. Update controlled text state synchronously from each field's `currentTarget`.value.
3. Keep the number field's editing `value` as a string and handle its empty state.
4. Control the country select from a string state `value` and put selection on the select.
5. Control the checkbox with a boolean `checked` `value` and read `currentTarget`.checked.
6. Control the radio group from one selected `value` and give its options a shared name.
7. Leave the file input uncontrolled and read its File objects on submission.
8. Give each field a label and each control a name where form submission needs it.
9. Submit the form with `FormData` and compare its values with the React state used by the live preview.
10. Add a reset action that restores controlled state as well as browser-owned fields.
11. Ensure no field switches between controlled and uncontrolled as initial data loads.
12. If the preview is expensive, keep the field update urgent and defer the preview work.

The task is complete when each control has one clear owner, the controlled fields stay in sync while editing, file selection remains browser-owned, and submission and reset behave as intended.

---

## Related topics

- [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md)
- [026 - Event Objects and React's Event System](026-event-objects-and-react-event-system.md)
- [027 - Event Propagation, Default Actions, and Cancellation](027-event-propagation-and-default-actions.md)
- [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md)
- [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md)
- [037 - State with `useState`](037-state-with-usestate.md)
- [038 - State as a Render Snapshot](038-state-as-a-render-snapshot.md)
- [078 - React form Actions and asynchronous submissions](078-react-form-actions.md)
- [097 - Semantic HTML and Accessible React Components](097-semantic-html-and-accessible-components.md)

---

## Official references

- [React: input](https://react.dev/reference/react-dom/components/input)
- [React: textarea](https://react.dev/reference/react-dom/components/textarea)
- [React: select](https://react.dev/reference/react-dom/components/select)
- [React: Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React: useTransition](https://react.dev/reference/react/useTransition)
- [React: form](https://react.dev/reference/react-dom/components/form)
