# 033 - Uncontrolled Forms, Refs, and Default Values

> **Level:** Intermediate - **Stage:** Events and forms - **Prerequisites:** Topics 028-032
>
> **Core idea:** An uncontrolled form field keeps its live value in the browser-managed DOM. React can provide its initial value with `defaultValue` or `defaultChecked`, read the form at submission with `FormData`, and use refs for focused imperative tasks such as focusing a field.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain who owns a field's current value in a controlled and uncontrolled form.
- Set initial values for text inputs, checkboxes, radios, textareas, and selects.
- Use `name` attributes to include controls in form submission data.
- Read one or many values from a form with `FormData`.
- Explain why unchecked, disabled, unnamed, and repeated controls appear differently in submitted data.
- Use `useRef` to access a DOM node after React commits it.
- Choose when a DOM ref is useful and when an event's `currentTarget` is enough.
- Focus or select a field without taking over the DOM subtree from React.
- Reset uncontrolled controls with the browser's form reset behavior.
- Keep an uncontrolled draft when props rerender and intentionally replace it when a record changes.
- Combine browser-owned values with React state for selected previews or validation feedback.
- Test native submission, reset, default values, focus, and changing initial data.

---

## 1. The browser owns the current value

A form field is uncontrolled when React does not pass its current value through a `value` or `checked` prop. The browser maintains what the user has typed or selected. React may provide the starting value, but it does not reassert that value after every keystroke.

~~~jsx
<input name="displayName" defaultValue="Ada Lovelace" />
~~~

The browser initially shows `Ada Lovelace`. If the user edits it, the DOM input holds the edited value. A later rerender of the component does not make the input revert to `Ada Lovelace`.

A controlled text input works differently:

~~~jsx
<input
  name="displayName"
  value={displayName}
  onChange={(event) => setDisplayName(event.currentTarget.value)}
/>
~~~

React renders the current value from state. The event handler updates that state, and React renders the new value. The two approaches represent different sources of truth:

| Approach | Source of the live value | Typical read point |
| --- | --- | --- |
| Controlled | React state, supplied through `value` or `checked` | State during render or in a handler |
| Uncontrolled | The input element managed by the browser | Form submission, a ref, or a DOM event |

The distinction applies to an individual control. A form can contain a mixture of controlled and uncontrolled controls, but a single control cannot be both. Do not pass `value` and `defaultValue` together, or `checked` and `defaultChecked` together.

React's official `<input>` reference describes `defaultValue` and `defaultChecked` as initial values for uncontrolled inputs. The `value` and `checked` props instead make the current value controlled.

---

## 2. Decide whether the form needs controlled values

Uncontrolled fields are a good fit when the browser can keep the draft until a meaningful event, usually submission. They work well for:

- A contact form that reads all values only when submitted.
- A search form submitted by Enter or a button.
- A long form where typing does not need to update other visible parts of the page.
- A form that benefits from native labels, input types, required rules, and browser autofill.
- A field whose value is consumed by a DOM API or external widget.

Controlled fields are useful when the UI must render from the latest value:

- Show a live preview, character count, or calculated total.
- Enable or disable another control based on a selection.
- Apply custom formatting while preserving a clear editing model.
- Display custom validation as the user types.
- Keep a draft synchronized with an application store or parent component.
- Perform complex cross-field state transitions.

Choose based on behavior, not on a rule that every React input must use state. An uncontrolled form is still a React form: React renders its structure and event handlers, while the browser owns the changing field values.

A hybrid form is often practical. Leave most fields uncontrolled and track only the values needed for a live preview or immediate interaction. Do not add state for every field if the rendered UI does not depend on those values.

For the broader controlled-input contract, see [028 - Controlled Form Elements](028-controlled-form-elements.md). For organizing a larger state model, see [032 - Managing State for Multi-Field Forms](032-multi-field-form-state.md).

---

## 3. Provide an initial value, not a live binding

For an uncontrolled control, the default prop describes the starting value. It does not subscribe the DOM value to future prop changes.

~~~jsx
function GreetingField() {
  return <input name="greeting" defaultValue="Hello" />;
}
~~~

After the user changes the field to `Hi`, a rerender still leaves `Hi` in the input. The JSX says what to use when the control is initialized, not what value it must have on every render.

For controlled fields, use `value` or `checked` and synchronously update the backing state. For uncontrolled fields, use the corresponding default prop and do not supply the controlled prop.

| Field | Uncontrolled initial prop | Controlled prop |
| --- | --- | --- |
| Text input, email, number, date, search, textarea | `defaultValue` | `value` |
| Checkbox | `defaultChecked` | `checked` |
| Radio button | `defaultChecked` on the selected radio | `checked` on each radio |
| Single select | `defaultValue` on `<select>` | `value` on `<select>` |
| Multiple select | Array in `defaultValue` on `<select multiple>` | Array in `value` on `<select multiple>` |
| File input | Browser selection, no file-path default | Browser selection cannot be set with a normal React value |

Do not use `selected` on individual `<option>` elements in React. Set the initial selection on the parent `<select defaultValue="...">`. For a controlled select, set the parent `value`. See [React's `<select>` reference](https://react.dev/reference/react-dom/components/select).

---

## 4. Choose the correct default prop for each control

### Text-like inputs

Use a string for a text input's initial value:

~~~jsx
<input name="email" type="email" defaultValue="person@example.com" />
~~~

If the field should start blank, omit `defaultValue` or pass an empty string. The user can still edit it because the DOM owns the live value.

Number and date inputs also expose their current DOM values as strings. Read and parse those strings deliberately when your application needs a number or date. An initial text value such as `defaultValue="5"` is still read from the DOM as text, not as a JavaScript number.

### Checkboxes

A checkbox's selected state is a boolean, so use `defaultChecked`:

~~~jsx
<label>
  <input
    type="checkbox"
    name="receiveUpdates"
    value="yes"
    defaultChecked
  />
  Receive product updates
</label>
~~~

The `value` prop or attribute is the string included in form data when the box is checked. It is not the selected state. If no explicit value is provided, HTML normally submits `on` for a checked checkbox, which is rarely a useful application value. Give named checkboxes a deliberate value.

An unchecked checkbox is omitted from standard form submission data. If the payload requires an explicit false value, normalize the missing entry when reading the form.

### Radio groups

Use one `name` for all choices in a radio group. The browser enforces the one-selected-choice behavior for radios sharing that name and form owner.

~~~jsx
<label>
  <input
    type="radio"
    name="contactMethod"
    value="email"
    defaultChecked
  />
  Email
</label>

<label>
  <input type="radio" name="contactMethod" value="phone" />
  Phone
</label>
~~~

The first radio starts selected. If the user selects Phone, the browser updates the selection. A group with no selected radio contributes no value to the form data.

### Textareas

Set the initial textarea text with `defaultValue`:

~~~jsx
<textarea
  name="message"
  defaultValue="Tell us how we can help."
  rows={5}
/>
~~~

Do not use children as the initial text in React's `<textarea>`. The React component supports `defaultValue` for the uncontrolled case and `value` for the controlled case.

### Selects

Set a single select's starting option with `defaultValue` on the select:

~~~jsx
<select name="plan" defaultValue="standard">
  <option value="">Choose a plan</option>
  <option value="standard">Standard</option>
  <option value="team">Team</option>
</select>
~~~

For a multiple select, provide an array of option values:

~~~jsx
<select name="topics" multiple defaultValue={["react", "testing"]}>
  <option value="react">React</option>
  <option value="css">CSS</option>
  <option value="testing">Testing</option>
</select>
~~~

Every option that should be submitted needs a deliberate `value`. If an option has no value, the browser derives a value from its text, which may be a poor contract for stored or localized data.

### File inputs

File selection is browser-owned. Do not set a local path with `value` or `defaultValue`. Read selected files from `event.currentTarget.files` or from the form's `FormData`. A file input can be cleared by resetting the form or replacing the input node; a page cannot preselect an arbitrary local file path.

Topic [034 - File Inputs and Upload Flows](034-file-inputs-and-upload-flows.md) covers files, validation, uploads, progress, and server handling.

---

## 5. Give fields both a label and a submission name

A field's `id` and `name` do different jobs:

- `id` connects a label to a control, either with a wrapping `<label>` or `htmlFor`.
- `name` identifies a value in native submission and in `FormData`.

An input can be labeled and visible but absent from form data if it has no `name`. A `name` does not by itself create an accessible label.

~~~jsx
<label htmlFor="account-email">Email address</label>
<input
  id="account-email"
  name="email"
  type="email"
  autoComplete="email"
/>
~~~

Use stable, meaningful names because they become keys in the submitted data. Repeated names are valid and useful for checkbox groups, multiple-select values, or repeated form entries.

~~~jsx
<label>
  <input type="checkbox" name="topics" value="react" />
  React
</label>
<label>
  <input type="checkbox" name="topics" value="accessibility" />
  Accessibility
</label>
~~~

The two checked entries are submitted under the same name. Read both with `FormData.getAll("topics")`. A single `get("topics")` returns only the first matching entry.

---

## 6. Read a submitted form with FormData

For an uncontrolled form, the submit event gives access to the form element. Construct a `FormData` object from that form to read its named successful controls:

~~~jsx
function handleSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const data = new FormData(form);

  const email = data.get("email");
  const topics = data.getAll("topics");
}
~~~

Use `event.currentTarget` because it is the form whose handler is running. `event.target` can be a nested element involved in event propagation. Creating the `FormData` object at submission time gives you a snapshot of the form's current browser-managed values. The browser also fires the form's `formdata` event when it constructs that data; a listener can intentionally add or modify entries, so account for that if the application uses the event.

`FormData.get(name)` returns the first matching value or `null`. A value is a string for ordinary text controls, or a `File` for file controls. `FormData.getAll(name)` returns every value for that name. Convert or validate values according to the known control and the application's data contract.

### Which controls are included?

Native form serialization follows HTML's successful-control rules. In practical terms:

- A control needs a `name` to be included.
- Disabled controls are omitted.
- An unchecked checkbox is omitted.
- An unselected radio group has no entry.
- A selected checkbox contributes its `value` string.
- Repeated names can produce several entries.
- A submit button's value is included only when that button is the submitter in the form submission. `new FormData(form)` without a submitter does not include a clicked submit button's value.
- A named read-only or hidden control can contribute a value. Hidden fields are editable through developer tools or a crafted request, so never trust them for authorization, prices, roles, or other security-sensitive facts.
- Empty text fields normally contribute an entry whose value is the empty string.
- A file control contributes `File` objects, not a local path. With no selected file, form serialization can include an empty `File` with an empty filename; check the file's name or size before treating it as an upload.

Do not infer false, empty, and absent as if they were the same state. Normalize each one deliberately when preparing the application's payload.

Most forms do not need the submit button's value. If two submit buttons intentionally represent different actions and their `name` and `value` should be included in the snapshot, pass the actual submitter as the second constructor argument:

~~~jsx
function handleSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const submitter = event.nativeEvent.submitter;
  const data = submitter
    ? new FormData(form, submitter)
    : new FormData(form);

  saveForm(data);
}
~~~

The submitter must be a submit button associated with that form. See [the `FormData()` constructor reference](https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData) for this optional argument.

~~~js
function readCheckbox(data, name) {
  return data.get(name) === "yes";
}

function readText(data, name) {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}
~~~

The checkbox reader returns false when the checkbox is absent, including when it was unchecked. If absence has a different meaning for your application, preserve that distinction rather than collapsing it.

### Parse numbers intentionally

Form controls expose text. Parse after reading, and handle a blank or invalid value:

~~~js
const rawQuantity = data.get("quantity");
const quantityText = typeof rawQuantity === "string" ? rawQuantity : "";
const quantity = quantityText.trim() === "" ? null : Number(quantityText);
const validQuantity = quantity !== null && Number.isFinite(quantity);
~~~

For money, identifiers, dates, and values with leading zeros, choose parsing rules that preserve the domain meaning. A phone number or postal code is text, not a quantity. Topic 032 covers keeping editable numeric strings in a controlled form model.

---

## 7. Complete example: browser-owned contact form

This form leaves its values in the DOM until submission. It uses native labels and constraints, reads one snapshot with `FormData`, and uses a reset button to restore each control's initial value.

~~~jsx
export default function ContactForm({ onSave }) {
  function handleSubmit(event) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const readText = (name) => {
      const value = data.get(name);
      return typeof value === "string" ? value : "";
    };

    const payload = {
      name: readText("name"),
      email: readText("email"),
      message: readText("message"),
      contactMethod: readText("contactMethod"),
      topics: data
        .getAll("topics")
        .filter((value) => typeof value === "string"),
      receiveUpdates: data.get("receiveUpdates") === "yes",
    };

    onSave?.(payload);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="contact-name">Name</label>
        <input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          defaultValue=""
        />
      </div>

      <div>
        <label htmlFor="contact-email">Email</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>

      <fieldset>
        <legend>Preferred response</legend>
        <label>
          <input
            type="radio"
            name="contactMethod"
            value="email"
            defaultChecked
          />
          Email
        </label>
        <label>
          <input
            type="radio"
            name="contactMethod"
            value="phone"
          />
          Phone
        </label>
      </fieldset>

      <fieldset>
        <legend>Topics</legend>
        <label>
          <input type="checkbox" name="topics" value="billing" />
          Billing
        </label>
        <label>
          <input type="checkbox" name="topics" value="technical" />
          Technical support
        </label>
      </fieldset>

      <div>
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          minLength={10}
          required
        />
      </div>

      <label>
        <input
          type="checkbox"
          name="receiveUpdates"
          value="yes"
          defaultChecked
        />
        Send me product updates
      </label>

      <button type="submit">Send message</button>
      <button type="reset">Clear changes</button>
    </form>
  );
}
~~~

When a valid submission occurs, the handler prevents the browser's default page navigation and passes a plain JavaScript object to `onSave`. The callback is a boundary for the next step, such as an API request. Add pending, success, and failure UI when the application needs to communicate that work; this example focuses on how an uncontrolled form supplies its values.

The browser normally blocks submission when a native constraint such as `required` or `type="email"` fails. In that case, the `submit` handler does not run until the user corrects the problem. If custom validation replaces browser messages, use a deliberate accessible error pattern. See [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md) and [031 - Accessible Validation Messages and Error Summaries](031-accessible-validation-messages.md).

The `topics` field can produce zero, one, or two values. The selected radio produces one `contactMethod` string. An unchecked `receiveUpdates` checkbox is omitted, so the handler normalizes it to `false` by comparing the entry with `"yes"`.

---

## 8. Use native validation deliberately

Uncontrolled fields work naturally with browser constraints because the browser already has their current values. Common native constraints include:

- `required` for a required control.
- `type="email"` or another suitable input type.
- `min`, `max`, and `step` for numeric or date-like values.
- `minLength` and `maxLength` for text length.
- `pattern` for a documented text format.
- `multiple` for supported multi-value controls.

Native constraints improve the first layer of feedback, but they are not a security boundary. A user can bypass client-side validation, and requests can be constructed without your page. Validate and authorize data on the server before saving or acting on it.

By default, an invalid form does not dispatch a normal submit event. The browser focuses or identifies invalid controls according to its behavior. Use `noValidate` only when the application intentionally takes responsibility for validation UI. Do not disable useful browser behavior and then leave users without equivalent, accessible errors.

If custom validity uses a DOM method such as `setCustomValidity`, clear the custom message when the value becomes valid. A stale custom message can keep a control invalid. Topic 030 covers constraint APIs, `requestSubmit`, and submission behavior in depth.

---

## 9. Reset values through the form

An uncontrolled form can use the browser's built-in reset behavior:

~~~jsx
<form>
  <input name="name" defaultValue="Ada" />
  <input type="checkbox" name="updates" defaultChecked />

  <button type="reset">Restore starting values</button>
</form>
~~~

Activating the reset button restores inputs to their default values and checkboxes to their default checked states. It does not necessarily empty the form: a field that started with a default value returns to that value.

You can also call the browser method on a form ref:

~~~jsx
import { useRef } from "react";

function ResettableForm() {
  const formRef = useRef(null);

  function resetForm() {
    formRef.current?.reset();
  }

  return (
    <form ref={formRef}>
      <input name="name" defaultValue="Ada" />
      <button type="button" onClick={resetForm}>
        Restore starting values
      </button>
    </form>
  );
}
~~~

A native `type="reset"` button is simpler when no extra work is needed. Use a ref when the reset follows another explicit action, such as a successful save or a confirmation. If you handle `onReset`, do not accidentally prevent the browser's default reset unless your handler also implements the intended behavior.

Resetting a controlled form is different. React state supplies the current value, so resetting only the DOM is temporary: a later render restores the state value. Update the state that controls the inputs, as described in [032 - Managing State for Multi-Field Forms](032-multi-field-form-state.md).

A mixed form may have both kinds of fields. Reset the uncontrolled controls with the form's reset behavior and update any controlled state in response to the same user action. Make that combination explicit so the fields do not appear to reset inconsistently.

---

## 10. Use useRef to retain a DOM reference

`useRef` creates a stable ref object whose `current` property can hold a value between renders. When you pass the ref to a built-in DOM element, React assigns the DOM node to `current` after it commits that node.

~~~jsx
import { useRef } from "react";

function SearchBox() {
  const inputRef = useRef(null);

  function focusSearch() {
    inputRef.current?.focus();
  }

  return (
    <>
      <label htmlFor="site-search">Search</label>
      <input id="site-search" name="q" ref={inputRef} />
      <button type="button" onClick={focusSearch}>
        Focus search
      </button>
    </>
  );
}
~~~

Before the input is mounted, `inputRef.current` is `null`. Once React has committed the input, it points to that DOM element. When the node is removed or replaced, React updates the ref accordingly. Check for `null` when the node may not exist, such as when a field is conditionally rendered.

The ref object persists across rerenders. Changing `inputRef.current` does not trigger a rerender. That is useful for an imperative handle such as a DOM node or timer ID, but it means a ref is not a replacement for state that needs to appear in JSX.

---

## 11. Use a ref for a focused imperative task

A ref is appropriate when code needs an action the declarative JSX does not express directly:

- Focus an input after the user activates a button.
- Focus the first invalid field after custom validation.
- Select text or move a caret in response to a deliberate action.
- Scroll a field or summary into view.
- Call a browser method such as `reportValidity()`.
- Connect a DOM node to a library that requires one.

For example, after a successful validation check, focus the field that needs correction:

~~~jsx
import { useRef } from "react";

function NameField() {
  const nameRef = useRef(null);

  function focusName() {
    nameRef.current?.focus();
    nameRef.current?.select();
  }

  return (
    <>
      <label htmlFor="name">Name</label>
      <input id="name" name="name" ref={nameRef} />
      <button type="button" onClick={focusName}>
        Edit name
      </button>
    </>
  );
}
~~~

In a larger form, use one ref for the form and query its invalid controls when needed, or keep explicit refs for fields that need targeted focus. Do not create a separate ref for every ordinary value just so the values can be read at submission; `FormData` is usually clearer for that job.

A ref makes the DOM node available. It does not make the node's current value reactive. If a displayed preview depends on an input, update React state for the preview or use a controlled field.

---

## 12. A form ref is optional for submission

A submit handler already receives the form as `event.currentTarget`. This is usually enough:

~~~jsx
function handleSubmit(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  saveDraft(data);
}
~~~

A form ref is useful for imperative form methods, such as `reset()`, `checkValidity()`, `reportValidity()`, or passing the form to an external integration:

~~~jsx
import { useRef } from "react";

function LeaveForm({ children, continueNavigation }) {
  const formRef = useRef(null);

  function checkBeforeLeaving() {
    const form = formRef.current;
    if (form && !form.reportValidity()) {
      return;
    }

    continueNavigation();
  }

  return (
    <>
      <form ref={formRef}>{children}</form>
      <button type="button" onClick={checkBeforeLeaving}>
        Continue
      </button>
    </>
  );
}
~~~

Do not keep both a form ref and a second state object containing every uncontrolled field value without a clear reason. Each extra copy creates another value that can drift from the browser-managed form.

If the form is submitted asynchronously, create the `FormData` snapshot before awaiting work. This makes it clear which values the user submitted even if they keep editing while the request is pending:

~~~jsx
async function handleSubmit(event) {
  event.preventDefault();

  const data = new FormData(event.currentTarget);
  await saveDraft(data);
}
~~~

If the user may edit during submission, decide whether to disable the form, keep editing a new draft, or show that the submitted snapshot is being saved. Do not assume that later reads from the live DOM represent the earlier submitted values.

---

## 13. Combine uncontrolled fields with a small amount of state

A field can remain uncontrolled while React observes edits for an extra UI behavior. For example, keep the input value in the DOM but mirror it to state for a live character count:

~~~jsx
import { useState } from "react";

function MessageField() {
  const [length, setLength] = useState(0);

  function handleChange(event) {
    setLength(event.currentTarget.value.length);
  }

  return (
    <label>
      Message
      <textarea
        name="message"
        defaultValue=""
        maxLength={500}
        onChange={handleChange}
      />
      <span>{length} of 500 characters</span>
    </label>
  );
}
~~~

The textarea has no `value` prop, so React does not control its current text. The state stores only a derived display value. If the component starts with a non-empty `defaultValue`, initialize the counter consistently, or derive the count from the source used to initialize the form.

For a more complex preview, it may be clearer to make only the relevant field controlled. A form does not need one ownership model for every field. Avoid maintaining an unnecessary full-form mirror of uncontrolled DOM values.

When a component must render errors or status, React state can still hold that metadata. The choice to leave values uncontrolled does not require the entire form to avoid state.

---

## 14. Changing initial data is a product decision

The initial default is applied when the control is initialized. If a parent later rerenders with a different `defaultValue`, the user's current uncontrolled edit is not automatically replaced.

~~~jsx
function ProfileForm({ profile }) {
  return <input name="displayName" defaultValue={profile.displayName} />;
}
~~~

If `profile.displayName` changes while this same input remains mounted, do not expect the input to load the new value. Choose what should happen when the record changes:

- **Preserve the draft:** Keep the same form instance so a background refresh does not erase the user's edits.
- **Replace the draft:** Remount the editor with a key based on the record ID.
- **Confirm before replacement:** Ask before discarding unsaved edits, then replace or reset intentionally.

If the form should retain the exact values that were loaded when it opened, preserve a normalized snapshot for the lifetime of that form instance. This is especially useful if a parent receives background updates for the same record:

~~~jsx
import { useState } from "react";

function ProfileEditor({ profile }) {
  const [initialProfile] = useState(() => normalizeProfile(profile));

  return (
    <form>
      <label>
        Display name
        <input
          name="displayName"
          defaultValue={initialProfile.displayName}
        />
      </label>
      <button type="reset">Restore loaded values</button>
    </form>
  );
}
~~~

Here, `normalizeProfile` should return a stable, complete form snapshot. When a different record should replace the draft, use a new key based on its identity. The key controls the form instance; the snapshot controls which defaults that instance uses.

A keyed boundary makes replacement explicit:

~~~jsx
<ProfileEditor key={profile.id} profile={profile} />
~~~

When `profile.id` changes, React treats the editor as a new component instance and creates new controls with new defaults. Do not use a changing key on every render, because that destroys the form nodes, user edits, focus, and selection.

For a reset button that should restore the record loaded when the editor opened, keep that initial record policy stable for the form instance. Topic 032 covers state snapshots and resetting controlled edit forms.

---

## 15. Refs do not replace state

Use state for information that determines what React should render. Use a ref for a value or node that must persist but does not itself need to cause a render.

| Need | Prefer |
| --- | --- |
| Render a character count or validation result | State |
| Submit the current values of an uncontrolled form | `FormData` |
| Focus or select a DOM input | DOM ref |
| Keep a timer ID between handlers | Ref |
| Keep all form values synchronized with dependent UI | State, usually a controlled model |
| Read a single field inside that field's event handler | `event.currentTarget` |

Do not write `ref.current` during rendering to try to synchronize a field. React may render more than once, and refs are not part of the render data flow. Read or update refs from event handlers or effects when appropriate.

Do not use a ref as a hidden way to update visible content. If changing a value should change JSX, use state. A ref update will not ask React to render again.

---

## 16. Keep React in charge of the DOM structure

Refs are an escape hatch for focused DOM operations, not permission to take over the node tree. Safe examples generally ask the browser to focus, scroll, select, or measure a node. Avoid manually removing React-rendered controls, inserting children into a managed container, or repeatedly assigning input values behind React's back.

~~~jsx
// Focus is a focused imperative action.
inputRef.current?.focus();
~~~

If a form's structure should change, render that change with React. If an input's value should change as part of the application state, use a controlled value and state update. Direct DOM writes can conflict with a later React commit and make the visible UI disagree with the rendered component tree.

When integrating a non-React widget, give it a dedicated DOM container and define which system owns each part of the DOM. Keep React-managed children and widget-managed children from competing for the same nodes.

---

## 17. Custom field components and refs

A small field component can expose ordinary props such as `name`, `defaultValue`, and `autoComplete` without exposing a DOM ref:

~~~jsx
function UncontrolledTextField({
  id,
  label,
  name,
  defaultValue = "",
  type = "text",
}) {
  return (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue}
      />
    </label>
  );
}
~~~

Use a custom component only when it makes a real reusable boundary. Ensure it forwards the attributes callers need, preserves a visible label, and does not silently turn an uncontrolled field into a controlled one.

Expose a ref only when consumers need a documented imperative capability such as focus. In React 19, a function component can receive `ref` as a prop and pass it to a DOM element. Earlier React versions commonly used `forwardRef` for this boundary. The exact component-ref pattern is version-sensitive; see [127 - React Refs in React 19](127-react-refs-in-react-19.md) and [059 - Refs and Imperative Handles](059-refs-and-imperative-handles.md).

Avoid exposing an unrestricted DOM node when a narrow API such as `focus()` is enough. Refs couple callers to DOM details, so keep them local unless a component genuinely needs an imperative public interface.

---

## 18. Common mistakes and fixes

### Passing both a default and a controlled value

**Problem:** `value` and `defaultValue` express competing ownership models for one input.

**Fix:** Use one model for that control. Remove the unused prop.

### Expecting defaultValue to track a prop

**Problem:** The user edits the field, a parent rerenders with a new default, and the input preserves its current DOM value.

**Fix:** This is expected. Decide whether to preserve the draft, reset deliberately, control the value with state, or remount the form with a meaningful key.

### Using value as if it were an initial value

**Problem:** An input with `value="Ada"` is controlled and may be read-only without an updating `onChange` handler.

**Fix:** Use `defaultValue="Ada"` when only an initial value is intended, or use state plus `value` and `onChange` for controlled behavior.

### Reading values from a ref when FormData is clearer

**Problem:** A ref per field creates repetitive extraction and makes repeated names awkward.

**Fix:** Use `new FormData(form)` for a form snapshot. Use individual refs for focus or another imperative need.

### Omitting name attributes

**Problem:** The label works, but the control is missing from native form data.

**Fix:** Give every submitted control a meaningful `name`. Keep `id` for label association.

### Assuming unchecked means the value "false" is submitted

**Problem:** An unchecked checkbox is omitted rather than submitted as a false string.

**Fix:** Normalize absence to boolean false, or use an explicit application payload rule.

### Using get for a repeated name

**Problem:** `FormData.get` returns only the first matching value.

**Fix:** Use `getAll` for checkbox groups and multiple selections.

### Reading a ref before the node exists

**Problem:** A DOM ref starts at `null` and can return to `null` when a conditional node is removed.

**Fix:** Access it from a user event after mount and guard optional nodes.

### Expecting ref changes to rerender

**Problem:** The DOM node or ref value changes, but the JSX still shows old content.

**Fix:** Use state for rendered output. A ref update does not schedule a render.

### Resetting only one ownership model

**Problem:** An uncontrolled field resets while a controlled field keeps its state value, or vice versa.

**Fix:** Reset the browser-owned fields and update any React-owned values in one coordinated action.

### Directly changing React-managed DOM

**Problem:** A manual DOM change conflicts with React's later update.

**Fix:** Ask React to render structural or value changes. Limit refs to focused imperative tasks.

### Using a field ref as storage for a value needed in JSX

**Problem:** React does not know that the ref changed and does not rerender.

**Fix:** Store render-relevant data in state, or read the uncontrolled form only at the event where it is needed.

---

## 19. Testing uncontrolled forms

Test what the user and browser can observe:

- Confirm that a text input, textarea, checkbox, radio, and select receive the intended initial defaults.
- Edit an uncontrolled value, trigger an unrelated rerender, and confirm the typed value remains.
- Submit the form and inspect the payload created by `FormData`.
- Verify that a missing `name` is detected during review or tests.
- Confirm that unchecked checkboxes and unselected radios are absent and normalized correctly.
- Select several options with the same name and verify `getAll` returns all selected values.
- Confirm disabled controls are omitted and empty text values remain distinguishable from missing entries.
- Submit invalid native fields and confirm the browser prevents the normal submit handler from running.
- Reset a partially edited form and verify fields return to their defaults, not always to empty strings.
- Change a parent prop without remounting and confirm the uncontrolled draft remains.
- Change a record key and confirm the form starts with that record's defaults.
- Activate a focus button and verify the intended field receives keyboard focus.
- Remove a conditionally rendered field and verify ref code handles `null` safely.
- If asynchronous saving is used, verify the saved snapshot matches values at submit time.

Use browser-based tests for native focus, validity UI, autofill-sensitive behavior, and reset interactions. Unit tests can cover the payload normalization function. Avoid tests that only duplicate a helper's implementation without asserting the rendered or submitted behavior.

---

## 20. Practice exercises

### Exercise 1: Build an uncontrolled contact form

Create a form with name, email, message, a response-method radio group, and an updates checkbox. Use defaults where helpful and build a payload from `new FormData(form)`.

**Check your work:** Values appear under the intended names, and the updates flag is false when the box is unchecked.

### Exercise 2: Read repeated entries

Create a checkbox group with a shared `name` and explicit option values. Submit none, one, and several selections.

**Check your work:** `getAll` returns an empty, one-item, or multi-item array as appropriate; `get` is not used when all values are required.

### Exercise 3: Add native constraints

Add required, email, minimum length, and a select with an initial default. Submit invalid and valid data.

**Check your work:** Native constraints block the normal submit event when invalid. The custom handler receives the form only after native checks pass.

### Exercise 4: Add focus behavior

Add a button that focuses and selects a search input by using `useRef`.

**Check your work:** The input receives focus only after the button action, and the component safely handles a missing node.

### Exercise 5: Reset to a record's starting values

Build an edit form with defaults from a profile. Add a reset button and test changing the profile ID.

**Check your work:** Reset restores the expected initial values. A deliberate new-record boundary replaces the old draft, while an unrelated rerender does not erase it.

### Exercise 6: Add one live preview without controlling every field

Keep a message textarea uncontrolled and use its change event to update a character count in React state.

**Check your work:** The textarea has no `value` prop, the counter rerenders correctly, and the textarea's own value remains intact.

### Exercise 7: Compare a controlled and uncontrolled field

Implement a simple search field both ways. In the uncontrolled version, read at submit. In the controlled version, show a live result preview.

**Check your work:** Each version's source of truth is clear and the displayed behavior explains why that ownership choice was made.

---

## 21. Questions and answers

### Does uncontrolled mean React does not render the field?

No. React renders the input element and can attach props and event handlers. The browser owns the live value because React is not supplying a current `value` or `checked` prop.

### Does defaultValue update when props change?

No. It supplies the initial value for an uncontrolled input. Later prop changes do not continuously replace the user's current value.

### Do I need useRef to submit an uncontrolled form?

Usually not. The submit event's `currentTarget` is the form. Create `new FormData(event.currentTarget)` to read its values. Use a form ref for methods such as reset or reportValidity.

### When should a field use defaultChecked?

Use `defaultChecked` to select an uncontrolled checkbox or radio initially. Use `checked` with state when React must control its current selected state.

### Why is my checkbox missing from FormData?

An unchecked checkbox is omitted. A checkbox also needs a `name` to be included. A checked checkbox contributes its `value`, or the browser's default checkbox value if none was supplied.

### What does FormData.get return?

It returns the first matching entry or `null`. Values are commonly strings, but a file input can produce a `File`. Use `getAll` when repeated names are intentional.

### Why does the value stay after a parent rerender?

The browser owns the live DOM value, and a rerender does not reinitialize a still-mounted uncontrolled control. This preserves drafts. Use an explicit reset or a meaningful remount when replacement is intended.

### Does changing ref.current rerender the component?

No. Refs persist between renders, but changing `current` does not schedule a render. Use state if the changed information needs to appear in JSX.

### Is it okay to update an input's DOM value through a ref?

Use DOM methods for focused actions such as focus, selection, or validity checks. Do not use manual value assignment as a second source of truth for an input React is rendering. Choose controlled state if application logic must set the live value.

### Can one form mix controlled and uncontrolled fields?

Yes. Ownership is decided per control. Keep the reset, submit, and validation logic clear for both groups, and avoid passing both controlled and uncontrolled value props to the same control.

### How can I reset an uncontrolled form after saving?

Call the form's native `reset()` method or use a `type="reset"` button. This restores defaults. If the form should instead become blank or reflect a newly saved record, define that new starting-value policy explicitly.

### Should every field have a ref?

No. Use a ref only when code needs a DOM node or another mutable value that does not drive rendering. Use FormData for a submission snapshot and state for values that drive visible UI.

### Are native browser constraints enough to trust submitted data?

No. They improve user feedback but can be bypassed. The server must validate and authorize data before accepting it.

---

## 22. Key takeaways

- An uncontrolled field keeps its current value in the browser-managed DOM.
- Use `defaultValue` for an initial text-like value and `defaultChecked` for an initial checkbox or radio selection.
- A default prop does not continuously track later prop changes.
- Give submitted controls meaningful `name` attributes; use `id` for labels.
- Use `FormData` and `getAll` to read the form snapshot, including repeated names.
- Normalize absent checkbox and radio values deliberately.
- Use refs for focus, selection, validity methods, reset, and integrations, not as hidden render state.
- A ref starts with `current` set to its initial value and does not trigger rendering when changed.
- The submit event's `currentTarget` is often enough; a form ref is optional.
- Browser reset restores defaults, while controlled values must be reset through React state.
- Use a meaningful key or an intentional reset policy when switching records should replace a draft.
- Validate on the server even when the browser performs native checks.
- Choose controlled, uncontrolled, or hybrid behavior based on what the interface needs to render.

---

## Further reading

- [React: The `<input>` component](https://react.dev/reference/react-dom/components/input)
- [React: The `<textarea>` component](https://react.dev/reference/react-dom/components/textarea)
- [React: The `<select>` component](https://react.dev/reference/react-dom/components/select)
- [React: `useRef`](https://react.dev/reference/react/useRef)
- [React: Referencing Values with Refs](https://react.dev/learn/referencing-values-with-refs)
- [React: Manipulating the DOM with Refs](https://react.dev/learn/manipulating-the-dom-with-refs)
- [MDN: FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData)
- [MDN: FormData() constructor and submitter](https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData)
- [MDN: The formdata event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/formdata_event)
- [MDN: Using FormData Objects](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API/Using_FormData_Objects)
- [MDN: HTML form controls and form submission](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms)

---

## Related topics

- [028 - Controlled Form Elements](028-controlled-form-elements.md)
- [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md)
- [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md)
- [031 - Accessible Validation Messages and Error Summaries](031-accessible-validation-messages.md)
- [032 - Managing State for Multi-Field Forms](032-multi-field-form-state.md)
- [034 - File Inputs and Upload Flows](034-file-inputs-and-upload-flows.md)
- [059 - Refs and Imperative Handles](059-refs-and-imperative-handles.md)
- [127 - React Refs in React 19](127-react-refs-in-react-19.md)
- [134 - React DOM Imperative APIs](134-react-dom-imperative-apis.md)
