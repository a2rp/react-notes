# 032 - Managing State for Multi-Field Forms

> **Level:** Intermediate - **Stage:** Events and forms - **Prerequisites:** Topics 028-031
>
> **Core idea:** Treat the form's editable values as one coherent model. Keep the state shape close to the data the user is editing, update it immutably from the latest state, and derive anything that can be calculated instead of storing duplicate values.

## Learning objectives

By the end of this chapter, you should be able to:

- Choose when several related fields belong in one object state value.
- Model text, number, select, checkbox, radio, and repeated values with appropriate JavaScript types.
- Use a shared change handler safely without losing other field values.
- Update objects and nested objects immutably.
- Add, edit, and remove repeated field rows with stable identity.
- Keep derived values out of state when they can be calculated during render.
- Separate form values from touched state, validation errors, and submission status.
- Decide when a reducer is clearer than several state setters.
- Reset controlled inputs and handle new initial data intentionally.
- Keep state at the component that owns the form task and pass explicit props to fields.
- Preserve intermediate input strings and avoid controlled-to-uncontrolled transitions.
- Test updates, dependent fields, reset behavior, and dynamic rows.

---

## 1. Why multi-field state needs a deliberate shape

A form with one field can use one state variable. A form with several related fields needs a model that makes it clear which values belong to the same task and how an edit affects the rest.

For a small sign-in form, separate variables are easy to read:

~~~jsx
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
~~~

As related fields grow, an object can make the form values easier to pass, reset, validate, and submit as one unit:

~~~jsx
const [values, setValues] = useState({
  email: "",
  password: "",
});
~~~

Neither shape is automatically better. Prefer the smallest shape that keeps updates understandable. A group of unrelated toggles in a toolbar may deserve separate state. A profile editor with name, email, and address usually benefits from a form values object.

The state model should represent the user's current editable values. It should not become a second copy of every fact the application already knows. Keep the object readable and make each update's intent obvious.

This chapter focuses on editing state. [028 - Controlled Form Elements](028-controlled-form-elements.md) explains the controlled input contract, [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md) explains each control's DOM behavior, and [031 - Accessible Validation Messages and Error Summaries](031-accessible-validation-messages.md) covers how to present validation state.

---

## 2. Start by listing what the form owns

Before choosing state variables, list the information the form must remember while the user edits it. A profile editor might own:

~~~js
const initialValues = {
  displayName: "",
  email: "",
  country: "",
  region: "",
  receiveUpdates: false,
  interests: [],
};
~~~

These values have clear types and purposes:

- Text inputs use strings.
- A single checkbox uses a boolean.
- A radio group or single select uses one selected string, or an empty string when nothing is selected.
- A group of checkboxes uses an array or set of selected values.
- Repeated rows use an array of records with stable IDs.
- Optional data should have a deliberate empty value such as `""`, `false`, or `[]`.

Keep UI-only information separate from submitted field values. For example, which disclosure is open, whether the submit request is pending, and which field has been touched are not profile data. They may still be state, but name them separately or place them in a separate state object so the submission payload is not accidentally mixed with interface metadata.

### Make the empty state explicit

Define a complete initial value for every controlled input. Do not start a text value at `undefined` and later assign a string, or start a checkbox as `undefined` and later assign a boolean. React treats that as changing from uncontrolled to controlled.

~~~jsx
const initialValues = {
  name: "",
  age: "",
  enabled: false,
  topics: [],
};
~~~

If the server data can omit a field, normalize it when building the initial form model:

~~~js
function toFormValues(record) {
  return {
    name: record.name ?? "",
    age: record.age == null ? "" : String(record.age),
    enabled: Boolean(record.enabled),
    topics: Array.isArray(record.topics) ? [...record.topics] : [],
  };
}
~~~

Normalize at the data boundary. A controlled text field should receive a string for its entire lifetime; a controlled checkbox should receive a boolean.

---

## 3. Choose separate state variables or one object

### Separate variables work for a short form

~~~jsx
function LoginFields() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <>
      <label>
        Email address
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.currentTarget.value)}
        />
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.currentTarget.value)}
        />
      </label>
    </>
  );
}
~~~

This is explicit and easy to follow. It becomes repetitive if a larger form needs to pass, reset, submit, or validate the whole set of values together.

### An object groups values with a shared lifecycle

~~~jsx
const [values, setValues] = useState({
  email: "",
  password: "",
});
~~~

An object makes it natural to pass one value snapshot to a save function, restore all fields from a saved draft, or create a copy with a single changed property. It does not mean every input in the application belongs in one global object. Keep state local to the task and component that owns it.

### Split state when it has a different lifecycle

Do not make a single enormous object just to avoid having multiple Hook calls. Field values, a disclosure's open state, a request status, and a selected tab may change for different reasons and have different owners. Separate state can make those lifecycles easier to see.

### Avoid duplicated state

Do not store the same value in both a field state variable and a form object. If `values.email` is the source of truth, an additional `email` state variable can fall out of sync. Similarly, do not store a full name when it can be calculated from first and last name unless the full name is independently editable data.

The [React guide to choosing state structure](https://react.dev/learn/choosing-the-state-structure) recommends avoiding redundant and duplicated state. A form object is useful because related editable values share a lifecycle, not because all values should be copied everywhere.

---

## 4. Match JavaScript state to the control

The DOM event fields differ by control. Use the property that represents the user's edit.

| Control | Controlled prop | Value to store | Typical empty value |
| --- | --- | --- | --- |
| Text, email, textarea | `value` | String | `""` |
| Number input | `value` | Usually a string while editing | `""` |
| Single select | `value` | String option value | `""` |
| Radio group | `checked` on each radio | Selected string | `""` |
| Boolean checkbox | `checked` | Boolean | `false` |
| Checkbox group | `checked` on each checkbox | Array of selected strings | `[]` |
| Multiple select | `value` | Array of selected strings | `[]` |
| File input | Browser-owned `files` | File objects or a deliberate reference | No selected file |

File inputs are browser-owned and cannot be controlled by setting a file path into `value`. Topic 029 and [034 - File Inputs and Upload Flows](034-file-inputs-and-upload-flows.md) cover their behavior.

### Text and textarea values

For text-like fields, read `event.currentTarget.value` and update the state synchronously:

~~~jsx
<textarea
  value={values.message}
  onChange={(event) => {
    const message = event.currentTarget.value;
    setValues((current) => ({ ...current, message }));
  }}
/>
~~~

Do not store a transformed string in place of the exact value during the input event unless the interaction intentionally formats text and preserves the selection. Converting to uppercase or trimming on every keystroke can move the caret or prevent the user from entering intermediate text.

### Number and date values

An `<input type="number">` still exposes its editable value as text. Keeping the form value as a string allows the user to temporarily clear it or enter an intermediate value before it is a valid number.

~~~jsx
const [values, setValues] = useState({ quantity: "" });

function handleQuantityChange(event) {
  const quantity = event.currentTarget.value;
  setValues((current) => ({ ...current, quantity }));
}
~~~

Convert at the point where numeric meaning is required, such as calculating a preview or preparing a payload:

~~~js
const quantityNumber = values.quantity === ""
  ? null
  : Number(values.quantity);

const quantityIsNumeric =
  quantityNumber !== null && Number.isFinite(quantityNumber);
~~~

Do not convert every edit to a number immediately if that destroys useful intermediate states. A blank field is not the same as zero, and an invalid or partial value may need to remain visible until the user finishes editing.

Date and time controls also have string values in the DOM, with a browser-defined format for the input type. Store the entered string consistently and parse it only when a rule or submission needs a date value. Be careful about time zones and locale-specific display; do not assume the string is already a universally formatted date.

### Checkboxes and radios

A controlled checkbox uses `checked`, and its edit comes from `event.currentTarget.checked`. Its `value` attribute is the string submitted when selected, not the boolean selection state.

~~~jsx
<label>
  <input
    type="checkbox"
    checked={values.receiveUpdates}
    onChange={(event) => {
      const receiveUpdates = event.currentTarget.checked;
      setValues((current) => ({ ...current, receiveUpdates }));
    }}
  />
  Receive product updates
</label>
~~~

A radio group stores one selected value. Each radio's `checked` value is derived by comparing its option value with the form state:

~~~jsx
{plans.map((plan) => (
  <label key={plan.id}>
    <input
      type="radio"
      name="plan"
      value={plan.id}
      checked={values.plan === plan.id}
      onChange={(event) => {
        const plan = event.currentTarget.value;
        setValues((current) => ({ ...current, plan }));
      }}
    />
    {plan.label}
  </label>
))}
~~~

For a group of checkboxes, use a collection of selected values. The next section covers adding and removing one selected value immutably.

### Selects

A single-select control stores one string:

~~~jsx
<select
  name="country"
  value={values.country}
  onChange={(event) => {
    const country = event.currentTarget.value;
    setValues((current) => ({ ...current, country }));
  }}
>
  <option value="">Choose a country</option>
  <option value="ca">Canada</option>
  <option value="in">India</option>
</select>
~~~

A multiple select uses an array of selected option values. Read `selectedOptions`:

~~~jsx
<select
  multiple
  value={values.topics}
  onChange={(event) => {
    const topics = Array.from(
      event.currentTarget.selectedOptions,
      (option) => option.value
    );

    setValues((current) => ({ ...current, topics }));
  }}
>
  <option value="react">React</option>
  <option value="css">CSS</option>
  <option value="testing">Testing</option>
</select>
~~~

Do not save a DOM collection such as `selectedOptions` as if it were a plain array. Copy the selected values into the form model.

---

## 5. Update one field without discarding the others

State objects should be treated as read-only snapshots. This code is incorrect:

~~~jsx
function handleEmailChange(event) {
  values.email = event.currentTarget.value;
  setValues(values);
}
~~~

It mutates the existing object and then passes the same object reference back to React. That can prevent the expected update and changes a past render's snapshot.

Instead, create a new object and copy the unchanged fields:

~~~jsx
function handleEmailChange(event) {
  const email = event.currentTarget.value;
  setValues({
    ...values,
    email,
  });
}
~~~

Object spread is shallow. It copies the top-level properties, and the later `email` property replaces the copied value for that key. Other top-level properties remain in the new object.

### Use a computed property name for a shared handler

When each input has a `name` that matches a field in the state object, one handler can update the matching property:

~~~jsx
function handleTextChange(event) {
  const { name, value } = event.currentTarget;

  setValues((current) => ({
    ...current,
    [name]: value,
  }));
}
~~~

The square brackets mean that the property name is computed from `name`. If the field is named `email`, the next object gets an `email` property. This pattern is convenient, but make sure `name` is a known field name and use a control-appropriate value. A checkbox needs `checked`, a checkbox group needs a membership update, and a multi-select needs an array.

~~~jsx
<input
  name="displayName"
  value={values.displayName}
  onChange={handleTextChange}
/>

<input
  name="email"
  type="email"
  value={values.email}
  onChange={handleTextChange}
/>
~~~

This version uses a functional state updater. React may batch updates and event handlers see a render snapshot. Using `current` means the update copies the most recent state value when React applies the updater, rather than relying on a possibly older `values` variable from the closure. The update function must remain pure.

### Capture event values before an updater

Read the field values from the event synchronously, before passing an updater function. Do not wait for a timer or an async request to read the event object.

~~~jsx
function handleChange(event) {
  const { name, value } = event.currentTarget;

  setValues((current) => ({
    ...current,
    [name]: value,
  }));
}
~~~

This keeps the updater small, deterministic, and independent of the event object. React's input guidance also requires controlled input state to be updated synchronously to the current DOM value during `onChange`.

### Generic handler with scalar checkbox support

If a form uses only text-like fields and single boolean checkboxes, a generic handler can distinguish their values:

~~~jsx
function handleChange(event) {
  const { name, type, value, checked } = event.currentTarget;
  const nextValue = type === "checkbox" ? checked : value;

  setValues((current) => ({
    ...current,
    [name]: nextValue,
  }));
}
~~~

Do not use this handler unchanged for a set of checkboxes, a multi-select, or a file input. Those controls represent collections or browser-owned objects, not a scalar string or boolean.

---

## 6. Update nested values immutably

Because spread is shallow, copying the outer object does not copy a nested object. This is not enough when changing `address.city`:

~~~jsx
setValues((current) => ({
  ...current,
  address: current.address,
}));
~~~

The nested `address` still points to the old object. Create a new copy at every level from the changed value back to the state root:

~~~jsx
function handleCityChange(event) {
  const city = event.currentTarget.value;

  setValues((current) => ({
    ...current,
    address: {
      ...current.address,
      city,
    },
  }));
}
~~~

For a field path `address.city`, the update creates a new outer form object and a new address object. Other address properties and other form properties are copied forward.

### Prefer a manageable shape over deep nesting

Deeply nested state requires a copy at every level and can make generic handlers hard to reason about. Keep a form model as flat as the domain allows:

~~~js
const values = {
  shippingStreet: "",
  shippingCity: "",
  shippingPostalCode: "",
  billingStreet: "",
  billingCity: "",
  billingPostalCode: "",
};
~~~

Grouping into `shipping` and `billing` objects may be clearer when those groups are edited, validated, or reused as units. The goal is not to flatten everything. The goal is to avoid nesting that makes ordinary updates unnecessarily difficult.

### Update dependent fields in one state transition

Suppose changing a country invalidates the selected region. Update both fields in the same immutable state update:

~~~jsx
function handleCountryChange(event) {
  const country = event.currentTarget.value;

  setValues((current) => ({
    ...current,
    country,
    region: "",
  }));
}
~~~

The next render shows the new country and a cleared region together. This is clearer than storing extra synchronization state and trying to fix it later in an effect. If a region is still valid for both countries, use the actual domain rule to decide whether it should be retained.

---

## 7. Model checkbox groups and selected collections

A set of checkbox values is a collection. Toggling one choice should preserve the other choices and avoid mutating the old array.

~~~jsx
function toggleTopic(topic) {
  setValues((current) => {
    const alreadySelected = current.topics.includes(topic);
    const topics = alreadySelected
      ? current.topics.filter((item) => item !== topic)
      : [...current.topics, topic];

    return { ...current, topics };
  });
}
~~~

Use the current state inside the updater because the new collection depends on its previous contents. `filter` creates a new array when removing; array spread creates a new array when adding.

~~~jsx
const interestOptions = [
  { id: "react", label: "React" },
  { id: "design", label: "Design systems" },
  { id: "testing", label: "Testing" },
];

{interestOptions.map((option) => (
  <label key={option.id}>
    <input
      type="checkbox"
      checked={values.topics.includes(option.id)}
      onChange={() => toggleTopic(option.id)}
    />
    {option.label}
  </label>
))}
~~~

Each checkbox's state comes from whether its option ID appears in the selected collection. Its label remains a visible string. Keep the option's stable ID as the value; do not store a label whose wording may change due to localization.

For a large selection model, a JavaScript `Set` may be convenient for membership checks. A Set is still state and must be copied before changing:

~~~js
setSelected((current) => {
  const next = new Set(current);
  next.add(optionId);
  return next;
});
~~~

Arrays are often simpler for form payloads and JSON serialization. Choose the representation that makes the update and submission behavior clear.

---

## 8. Manage repeated field rows with stable identity

Forms can let users add multiple phone numbers, addresses, dependents, or line items. Store these rows in an array. Give each row a stable ID that is created when the row is added and use that ID as the React key.

~~~js
const initialValues = {
  contacts: [
    { id: "contact-a", label: "", value: "" },
  ],
};
~~~

Append a new row immutably:

~~~jsx
function addContact() {
  const contact = {
    id: crypto.randomUUID(),
    label: "",
    value: "",
  };

  setValues((current) => ({
    ...current,
    contacts: [...current.contacts, contact],
  }));
}
~~~

`crypto.randomUUID()` is used here only as an example of generating a stable client-side ID. It is available in modern browsers in secure contexts and is not an authorization or security token. If the target runtime does not support it, use an established ID utility or a stable ID supplied by the data layer. Create the ID in the event handler or data preparation step, not during rendering.

Update one row by mapping to a new array and copying the matching row:

~~~jsx
function updateContact(contactId, field, value) {
  setValues((current) => ({
    ...current,
    contacts: current.contacts.map((contact) =>
      contact.id === contactId
        ? { ...contact, [field]: value }
        : contact
    ),
  }));
}
~~~

Remove a row with `filter`:

~~~jsx
function removeContact(contactId) {
  setValues((current) => ({
    ...current,
    contacts: current.contacts.filter(
      (contact) => contact.id !== contactId
    ),
  }));
}
~~~

Render rows with the stable ID:

~~~jsx
{values.contacts.map((contact) => (
  <ContactFields
    key={contact.id}
    contact={contact}
    onChange={updateContact}
    onRemove={removeContact}
  />
))}
~~~

Do not use the array index as the key when rows can be added, removed, or reordered. React uses keys to preserve component identity. An index key can cause focus, local component state, or typed values to appear on the wrong row after a removal.

Do not use `useId` to generate list keys. `useId` creates accessibility IDs; the domain record's stable ID should identify a row. See [019 - Rendering Collections and Stable Keys](019-rendering-collections-and-stable-keys.md).

---

## 9. Derive values instead of storing duplicates

If a value can be calculated from current form values during render, calculate it rather than storing a second copy that must be kept synchronized.

~~~jsx
const fullName = `${values.firstName} ${values.lastName}`.trim();
const canSubmit = values.email.trim() !== "" && values.acceptedTerms;
~~~

This avoids a state update for `fullName` every time either name field changes. It also avoids an effect that watches the inputs and sets a derived value after another render.

For a numeric preview, keep the editable value as text and derive only when it is parseable:

~~~jsx
const quantityNumber = values.quantity.trim() === ""
  ? null
  : Number(values.quantity);

const subtotal = quantityNumber !== null && Number.isFinite(quantityNumber)
  ? quantityNumber * unitPrice
  : null;
~~~

Then render a preview only when it has a meaningful result:

~~~jsx
{subtotal !== null && <p>Estimated subtotal: ${subtotal.toFixed(2)}</p>}
~~~

Do not store `subtotal`, `fullName`, `canSubmit`, or `isComplete` as independent state if they always follow from `values`. Derive them on render. If the calculation is genuinely expensive, first measure the cost; memoization is a performance tool, not a substitute for sound state design.

Some values are not derived. A server response, a submission snapshot, a draft timestamp, or whether the user has interacted with a field can be independent information. Keep it only when its separate meaning matters.

---

## 10. Keep values separate from interaction metadata

A practical form often needs more than editable values:

~~~jsx
const [values, setValues] = useState(initialValues);
const [touched, setTouched] = useState({});
const [errors, setErrors] = useState({});
const [status, setStatus] = useState("idle");
~~~

These state values represent different concerns:

- `values` are the current editable data.
- `touched` records whether a field has been interacted with, if the UI needs that history.
- `errors` contains validation feedback currently shown or returned from a server.
- `status` can represent a submission lifecycle such as `idle`, `pending`, `success`, or `failure`.

Do not store every possible flag by default. If the UI can derive whether a field is invalid from `errors[name]`, do not also keep a separate `isInvalid[name]` boolean. If `canSubmit` can be derived from values and current rules, calculate it. Redundant state gives contradictory combinations such as `status === "success"` with a visible server failure.

Use booleans or a small status union with deliberate meanings. A single `isLoading` boolean may be ambiguous if the form can be loading initial data and also submitting. Name state for the process it represents, such as `isLoadingRecord` and `isSubmitting`, or use one status enum when the states are mutually exclusive.

### Track touched state only when the UI needs it

A blur handler can mark a field as touched:

~~~jsx
function handleBlur(event) {
  const name = event.currentTarget.name;
  setTouched((current) => ({ ...current, [name]: true }));
}
~~~

Touched state records interaction history; it is not a replacement for the current value. It is useful if error messages should appear after a field is left or after the form is submitted. Topic 031 discusses choosing a validation timing policy.

If a validation error is a pure function of current values and rules, derive it when needed. If the application intentionally stores server errors or a snapshot of errors to display, keep those errors separate from values and clear or update them when their underlying values change.

---

## 11. Choose one change handler or field-specific handlers

### One shared handler

A generic text handler reduces repeated code when several fields share the same value type and state shape:

~~~jsx
function handleTextChange(event) {
  const { name, value } = event.currentTarget;

  setValues((current) => ({
    ...current,
    [name]: value,
  }));
}
~~~

This works well for text inputs and textareas whose `name` maps to a string value. It can also work for single selects, which provide a string value.

The handler assumes `name` is a key in the form model. If fields are generated from configuration or receive arbitrary names, validate that name or use an explicit mapping. Do not spread unknown request data into a trusted application object without checking the allowed fields.

### Field-specific handlers

Use field-specific handlers when the update has domain behavior:

~~~jsx
function handleCountryChange(event) {
  const country = event.currentTarget.value;

  setValues((current) => ({
    ...current,
    country,
    region: "",
  }));
}
~~~

Named handlers can make dependencies and normalization rules visible. They are also useful when different controls produce different state types.

### A practical hybrid

Many forms use one handler for plain text and select values, plus a few dedicated functions for checkboxes, arrays, dependent fields, and repeated rows. Prefer clear behavior over forcing every control through a single clever abstraction.

---

## 12. Update state from the latest value

React event handlers see the values from the render that created them. Calling a setter does not change the local state variable immediately. If a next value depends on the current value, use a functional updater.

~~~jsx
setValues((current) => ({
  ...current,
  topics: [...current.topics, newTopic],
}));
~~~

This is safer than:

~~~jsx
setValues({
  ...values,
  topics: [...values.topics, newTopic],
});
~~~

The second form can be fine for one simple event, but repeated updates made before a render can each start from the same captured `values` snapshot and overwrite one another. The functional form asks React to apply the change to the latest state.

An updater must be pure. Do not make a network request, mutate another object, or write to a module-level variable inside the updater. The updater calculates and returns a next state value; perform side effects in event handlers or an appropriate effect, not inside it.

---

## 13. Keep the form state with its owner

The component that coordinates the form's values should usually own them. A parent may own state when it needs to coordinate multiple sibling components or persist the form across routes. A child field can own local state only when that value is not part of the parent form's data model.

### Pass values and handlers to field components

~~~jsx
function EmailField({ value, onChange }) {
  return (
    <label>
      Email address
      <input type="email" value={value} onChange={onChange} />
    </label>
  );
}

function ProfileForm() {
  const [values, setValues] = useState({ email: "" });

  function handleEmailChange(event) {
    const email = event.currentTarget.value;
    setValues((current) => ({ ...current, email }));
  }

  return (
    <EmailField
      value={values.email}
      onChange={handleEmailChange}
    />
  );
}
~~~

The parent owns the value and passes a specific value and callback. The field remains reusable without knowing the shape of the whole form.

Do not define a component function inside another component's render body when it would be recreated on every render. Doing so can reset local component state and input identity. Define reusable field components at module scope and pass the data they need.

### Avoid global form state without a sharing need

Placing every draft form in a global store adds coordination work and can make unrelated forms share data accidentally. Lift state to the nearest common owner that needs it. Use a context or external store only when several distant components genuinely need the same live form state.

---

## 14. Reset a controlled form deliberately

For controlled fields, React state is the source of truth. Calling the DOM `form.reset()` alone does not update that state, so the next render can put the old value back into the controls.

~~~jsx
const initialValues = {
  name: "",
  email: "",
};

function resetForm() {
  setValues(initialValues);
  setTouched({});
  setErrors({});
  setStatus("idle");
}
~~~

Use a button with `type="button"` if the reset action is implemented in React state:

~~~jsx
<button type="button" onClick={resetForm}>
  Clear form
</button>
~~~

Using a native `type="reset"` button can be appropriate for browser-owned uncontrolled fields. For controlled fields, handle the reset event and update the React state as well, or provide a clear action that resets the state directly.

### Reset to a saved starting point

An edit form may begin with server data rather than empty strings. Keep a normalized initial snapshot when the user should be able to restore the loaded record. Do not mutate that snapshot when fields change.

~~~jsx
const [initialValues] = useState(() => toFormValues(record));
const [values, setValues] = useState(initialValues);

function resetToLoadedRecord() {
  setValues(initialValues);
}
~~~

The initializer above captures the loaded record once for this form instance, so a rerender does not replace the reset snapshot. If a parent can switch the form from record A to record B, `useState(initialValues)` alone does not automatically reset the editable values when the prop changes. React uses the initial value on the first mount. Choose an explicit policy:

- Render a keyed form component using the record ID when changing records should create a fresh form instance.
- Expose an intentional reset or load action that updates the form state when a new record arrives.
- Preserve the current draft and ask before replacing it if unsaved edits matter.

Do not mirror changing props into state with an effect unless synchronization is a deliberate requirement. A keyed child can make the reset boundary explicit:

~~~jsx
<ProfileEditor key={record.id} record={record} />
~~~

Changing the key tells React to treat this as a different component instance and reset its local state. See [024 - Component Identity, Position, and Keys](024-component-identity-position-and-keys.md).

### Clear all state that belongs to the reset

Resetting values but retaining errors can leave an empty form marked invalid based on a previous attempt. Resetting values but keeping `touched` can make old inline feedback reappear. Decide which interaction metadata returns to its initial state and update it with the values in one intentional transition.

---

## 15. Use a reducer when transitions become complex

`useState` is a good default. If updates are spread across many handlers, several pieces of metadata must change together, or the form has a clear set of named transitions, `useReducer` can centralize the transition rules.

A reducer receives the current state and an action, then returns the next state. It must be pure and must not mutate its state argument.

~~~jsx
const initialState = {
  values: {
    name: "",
    email: "",
    receiveUpdates: false,
  },
  touched: {},
  errors: {},
  status: "idle",
};

function formReducer(state, action) {
  switch (action.type) {
    case "fieldChanged":
      return {
        ...state,
        values: {
          ...state.values,
          [action.name]: action.value,
        },
        status: "idle",
      };

    case "fieldBlurred":
      return {
        ...state,
        touched: {
          ...state.touched,
          [action.name]: true,
        },
      };

    case "validationFailed":
      return {
        ...state,
        errors: action.errors,
        status: "idle",
      };

    case "submitStarted":
      return {
        ...state,
        errors: {},
        status: "pending",
      };

    case "submitSucceeded":
      return {
        ...state,
        errors: {},
        status: "success",
      };

    case "submitFailed":
      return {
        ...state,
        errors: action.errors ?? {},
        status: "failure",
      };

    case "reset":
      return action.initialState;

    default:
      return state;
  }
}
~~~

Use the reducer in the component:

~~~jsx
import { useReducer } from "react";

function SignupForm() {
  const [state, dispatch] = useReducer(formReducer, initialState);

  function handleNameChange(event) {
    dispatch({
      type: "fieldChanged",
      name: "name",
      value: event.currentTarget.value,
    });
  }

  return (
    <input
      name="name"
      value={state.values.name}
      onChange={handleNameChange}
      onBlur={() => dispatch({ type: "fieldBlurred", name: "name" })}
    />
  );
}
~~~

In a real file, import `useReducer` with the other React imports and define the reducer outside the component. Each action describes an event in the form lifecycle, such as `fieldChanged`, `validationFailed`, or `submitSucceeded`. This vocabulary is useful when transitions have coordinated effects on values, errors, and status.

Do not create a reducer just because a form has several fields. A single object with one clear update handler can be easier to understand. Use a reducer when it reduces complexity, not to move straightforward code into a switch statement.

### Keep side effects outside the reducer

Do not call `fetch`, update a ref, or generate a random ID from the reducer. Reducers should return the same result for the same state and action. Perform async work in an event handler, then dispatch a success or failure action with the result.

### Reset with a fresh initial state when needed

The `reset` action above accepts an initial state payload. If that payload contains nested objects or arrays that might later be changed, ensure each reset receives fresh data rather than reusing a mutated object. State must never be mutated, so reusing a constant immutable initial object can be safe; a factory function can make the creation boundary clearer.

---

## 16. Keep validation and submit status coherent

Topic 031 covers accessible errors in depth. For state design, the important rule is to make the source of each value clear:

- Editable field data belongs in `values`.
- Current field feedback belongs in `errors` if it is being stored.
- Whether a field has been visited belongs in `touched` only when the display policy needs it.
- Submission state belongs in a status field or clearly named booleans.
- A derived `canSubmit` value can usually be calculated from current values and rules.

When an edit invalidates an earlier error, update the error state intentionally. Do not clear every error on any input change if unrelated server or cross-field errors still apply. Revalidate the affected field and its dependencies.

An explicit status can avoid impossible combinations:

~~~js
const [submitStatus, setSubmitStatus] = useState("idle");
// "idle" | "pending" | "success" | "failure"
~~~

Use a status enum when these states are mutually exclusive. If you use several booleans, write down which combinations are valid and ensure updates cannot accidentally leave both success and failure true.

After a server error, preserve the user's values. After success, reset only if the product behavior calls for it. For an editor, keeping the saved values on screen is often correct. For a one-time invitation form, clearing values after a successful response may be appropriate.

---

## 17. Full example: a controlled preferences form

This example combines a form object, scalar checkbox state, a checkbox group, a select, a derived preview, and an explicit reset. It demonstrates form state, not a production validation or API implementation.

~~~jsx
import { useState } from "react";

const initialValues = {
  displayName: "",
  plan: "standard",
  receiveUpdates: false,
  topics: [],
  quantity: "1",
};

const planOptions = [
  { value: "standard", label: "Standard" },
  { value: "team", label: "Team" },
  { value: "enterprise", label: "Enterprise" },
];

const topicOptions = [
  { value: "react", label: "React" },
  { value: "accessibility", label: "Accessibility" },
  { value: "testing", label: "Testing" },
];

const unitPrices = {
  standard: 10,
  team: 20,
  enterprise: 35,
};

export default function PreferencesForm({ onSave }) {
  const [values, setValues] = useState(initialValues);
  const [message, setMessage] = useState("");

  function handleTextOrSelectChange(event) {
    const { name, value } = event.currentTarget;

    setValues((current) => ({
      ...current,
      [name]: value,
    }));
    setMessage("");
  }

  function handleUpdatesChange(event) {
    const receiveUpdates = event.currentTarget.checked;

    setValues((current) => ({
      ...current,
      receiveUpdates,
    }));
    setMessage("");
  }

  function toggleTopic(topic) {
    setValues((current) => {
      const isSelected = current.topics.includes(topic);
      const topics = isSelected
        ? current.topics.filter((item) => item !== topic)
        : [...current.topics, topic];

      return { ...current, topics };
    });
    setMessage("");
  }

  function resetForm() {
    setValues(initialValues);
    setMessage("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave?.(values);
    setMessage("Submit handler ran. Add validation and save feedback for production.");
  }

  const quantity = values.quantity.trim() === ""
    ? null
    : Number(values.quantity);

  const total = quantity !== null && Number.isFinite(quantity)
    ? quantity * unitPrices[values.plan]
    : null;

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="display-name">Display name</label>
        <input
          id="display-name"
          name="displayName"
          value={values.displayName}
          onChange={handleTextOrSelectChange}
        />
      </div>

      <div>
        <label htmlFor="plan">Plan</label>
        <select
          id="plan"
          name="plan"
          value={values.plan}
          onChange={handleTextOrSelectChange}
        >
          {planOptions.map((plan) => (
            <option key={plan.value} value={plan.value}>
              {plan.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="quantity">Seats</label>
        <input
          id="quantity"
          name="quantity"
          type="number"
          min="1"
          value={values.quantity}
          onChange={handleTextOrSelectChange}
        />
      </div>

      <label>
        <input
          type="checkbox"
          checked={values.receiveUpdates}
          onChange={handleUpdatesChange}
        />
        Receive product updates
      </label>

      <fieldset>
        <legend>Topics of interest</legend>
        {topicOptions.map((topic) => (
          <label key={topic.value}>
            <input
              type="checkbox"
              checked={values.topics.includes(topic.value)}
              onChange={() => toggleTopic(topic.value)}
            />
            {topic.label}
          </label>
        ))}
      </fieldset>

      {total !== null && (
        <p>Estimated total: ${total.toFixed(2)}</p>
      )}

      <button type="submit">Save preferences</button>
      <button type="button" onClick={resetForm}>Reset</button>

      <p role="status">{message}</p>
    </form>
  );
}
~~~

### Read the example as a state model

- `initialValues` contains every controlled value with the correct type.
- Plain text and select controls share one handler because both produce strings.
- The scalar checkbox reads `checked`, not `value`.
- The topics group adds or removes one option without changing the other selected values.
- `quantity` stays a string while the user edits it. The total is calculated during render and is not copied into state.
- The reset handler restores React state, so the controlled controls update together.
- `onSave` receives the current values as one snapshot. A production save function should handle validation, pending state, server errors, and success behavior explicitly.
- The feedback message here is only a demonstration. In a real application, use an accurate success or failure message and the accessible patterns from topic 031.

The demo uses hard-coded IDs because each field appears once in this isolated example. A reusable field component should generate unique accessibility IDs, as explained in [031](031-accessible-validation-messages.md).

---

## 18. Common mistakes and fixes

### Mutating the form object

**Problem:** Changing `values.email` directly modifies a past state snapshot and does not reliably trigger a render.

**Fix:** Create a new object with spread and pass it to the setter.

### Replacing the object with only one field

**Problem:** `setValues({ email })` discards every other form value.

**Fix:** Copy the previous object first: `setValues((current) => ({ ...current, email }))`.

### Reading `value` for a checkbox

**Problem:** The `value` is the checkbox's submitted string, not whether it is selected.

**Fix:** Read `event.currentTarget.checked` and control it with the `checked` prop.

### Treating a checkbox group as one boolean

**Problem:** Each option needs an independent selected state, but a shared boolean cannot identify which option is selected.

**Fix:** Store selected option IDs in an array or Set and update membership immutably.

### Converting numeric text on every change

**Problem:** The user cannot temporarily clear or partially edit the input without the state changing into `0`, `NaN`, or another unwanted value.

**Fix:** Store the control's text while editing and parse at the point where numeric meaning is needed.

### Using `undefined` as a controlled value

**Problem:** The field starts uncontrolled and later becomes controlled, or vice versa.

**Fix:** Normalize text to `""`, booleans to `false`, and collections to `[]` before rendering.

### Using one generic handler for every control

**Problem:** A handler that always reads `.value` stores the wrong type for checkboxes and multi-selects.

**Fix:** Use shared handlers only for controls with the same state representation. Write focused handlers for special controls.

### Updating from a stale closure

**Problem:** Several updates based on the same render snapshot can overwrite one another.

**Fix:** Use a functional updater whenever the next state depends on the current state.

### Deep copying everything

**Problem:** Manual deep cloning can be expensive, discard special object types, and obscure the intended change.

**Fix:** Copy only the object or array levels that change. Do not mutate any object or array already held in state.

### Keeping derived totals in state

**Problem:** Stored totals can be out of sync with the inputs that determine them.

**Fix:** Calculate values such as totals, full names, and `canSubmit` from current state during render.

### Putting all UI state in the values object

**Problem:** A submission status or open-panel flag may be sent to the server as if it were user data.

**Fix:** Separate editable values from interaction metadata and build a deliberate submission payload.

### Resetting only the DOM

**Problem:** A controlled input's DOM value resets temporarily, but React restores the value from state.

**Fix:** Reset the state that controls the fields. Reset errors and touched metadata according to the intended behavior.

### Using an array index as a repeated field key

**Problem:** Removing an earlier row can make React associate a later row's component state with the wrong record.

**Fix:** Give each row stable identity and use it as the key.

### Duplicating values between parent and child state

**Problem:** Parent and child can disagree about the current field value.

**Fix:** Let the component that owns the form task own its values. Pass a field value and change callback to reusable field components.

---

## 19. Testing multi-field state

### State update checks

- Edit each field and verify that its state value updates immediately.
- Change one property in an object and verify all other values remain intact.
- Change a nested property and verify sibling properties remain unchanged.
- Toggle one checkbox and verify other selections are preserved.
- Add and remove repeated rows, then edit the remaining rows.
- Change a parent value such as country and verify dependent fields follow the chosen rule.

### Type and control checks

- Clear a text field and verify it remains controlled with an empty string.
- Clear a numeric field and verify it does not unexpectedly become zero.
- Select and deselect checkboxes and verify state uses booleans or the intended collection shape.
- Change radio options and confirm exactly one value is selected.
- Select multiple options and verify state receives an array of strings.
- Load missing or null server values and confirm the controls still receive valid initial types.

### Derived state and reset checks

- Change each value that feeds a preview and verify the preview updates without a second stored copy.
- Reset an untouched form, a partially edited form, and a form with visible errors.
- Switch between two records and verify the chosen preserve-or-reset policy.
- Submit and verify the handler receives only the intended form values, not unrelated UI metadata.

### Interaction checks

- Use the keyboard to navigate through every control.
- Confirm focus and selection remain stable as repeated fields are added or removed.
- Check labels, help, validation errors, and status messages using the guidance in topic 031.
- Make rapid consecutive updates and verify no update overwrites a more recent value.
- Check that a change handler does not transform the value in a way that unexpectedly moves the caret.

Automated tests are useful for asserting the rendered value and callback payload. A browser test is useful for keyboard behavior and focus. A unit test for a reducer or normalization function can cover many transitions without duplicating the implementation in the test.

---

## 20. Practice exercises

### Exercise 1: Combine a profile form model

Build a profile form with first name, last name, email, and country. Begin with separate state variables, then compare it with an object model that is submitted and reset as one unit.

**Check your work:** Every field has an explicit initial value, an edit preserves the other values, and the submission callback receives the expected shape.

### Exercise 2: Write a safe shared handler

Use a shared `name` and `value` handler for text fields. Add an allowlist so unknown field names cannot modify arbitrary properties.

**Check your work:** Known names update the expected property, unrelated fields remain unchanged, and checkbox state does not accidentally become a string.

### Exercise 3: Model an option group

Create a checkbox group whose selected option IDs are stored as an array. Add and remove selections without mutating the old array.

**Check your work:** Removing one selection leaves all other selections in the same order. A rerender does not reset the selected values.

### Exercise 4: Keep numbers editable

Create a quantity input with a calculated subtotal. Keep the input state as a string and derive the subtotal only when the value is parseable.

**Check your work:** Clearing the input does not display `NaN` or silently become zero. Typing updates the preview when the numeric value is valid.

### Exercise 5: Add dependent fields

Create country and region selects. When the country changes, clear the region unless the currently selected region remains valid according to your rules.

**Check your work:** Both values update as one state transition, and the region select reflects only valid options.

### Exercise 6: Add repeated contact rows

Allow a user to add, edit, remove, and reorder contact rows. Give each row a stable ID and keep it as the React key.

**Check your work:** After removing a row, focus and entered values stay with the correct remaining record.

### Exercise 7: Replace duplicated state with derived values

Store first and last name, but do not store full name separately. Calculate a preview during render. Do the same for a boolean such as `canSubmit` when it is derived from current values.

**Check your work:** Changing any source value immediately changes the preview and no effect is needed to synchronize a second state variable.

### Exercise 8: Reset a loaded record intentionally

Load an edit form with initial data. Demonstrate how switching from one record ID to another resets the child form, and how a deliberate reset restores the loaded values and clears interaction metadata.

**Check your work:** The form never switches between undefined and string control values, and unsaved edits are not silently overwritten without a chosen policy.

---

## 21. Questions and answers

### Should every field have its own `useState` call?

No. Separate state variables are fine for a small or independent set of values. An object is convenient when fields belong to one form lifecycle and are updated, reset, or submitted together. Pick the simpler representation for the current form.

### Is a single object always better for forms?

No. A single object can become an unrelated bag of values and UI flags. Group data that belongs together, and keep values with different ownership or lifecycles separate.

### Why does setting one object property erase the others?

State setters replace the state value; they do not merge objects automatically. Copy the old properties with spread and then override the changed property.

### Why should I use a functional updater?

Use it when the next value depends on the latest state, such as appending a selection or updating one property of a form object. The updater receives the current state React is applying and should return a new immutable value.

### Can I mutate an object I just created?

Yes. Local mutation of a newly created object that is not yet in state is safe. Do not mutate an object or array that is already held in state or was created by a previous render.

### Should a number input be stored as a number?

Usually keep the editable input as a string. This preserves empty and intermediate text values. Convert to a number for calculations or submission after handling blank and invalid values.

### Why do checkboxes use `checked` instead of `value`?

`checked` describes whether a checkbox is selected. `value` is the string that a selected checkbox contributes to form submission. A single checkbox often maps to a boolean; a checkbox group maps to a collection of selected values.

### Is it okay to store validation errors in the same object as values?

It is clearer to keep errors separate. Values are user data; errors are feedback derived from validation or returned by the server. Separate state makes it less likely to submit error strings as form data.

### Should I store `isDirty` and `canSubmit`?

Only if they represent independent information that cannot be derived affordably from the current values. Often both can be calculated. Avoid storing duplicates that can become inconsistent.

### When should I use `useReducer`?

Use it when many handlers coordinate several parts of state or when actions such as `fieldChanged`, `reset`, and `submitFailed` make the transition rules easier to review. Do not use it just because a form has many fields.

### How can I reset a controlled form?

Update the React state that supplies the `value` and `checked` props. Calling only the DOM's `reset()` method does not update controlled state.

### Why does a prop change not update my initial form state?

The initial argument to `useState` is used on the first render only. Decide whether to preserve the draft, explicitly load new values, or remount the editor with a key based on the record identity.

### Can I use `useId` for repeated row keys?

No. Use a stable ID from each data row for its React key. `useId` is for accessibility relationships such as labels and descriptions.

### What is wrong with using array indexes as row keys?

Indexes change meaning when a row is inserted, removed, or reordered. React can then preserve component state on the wrong row. Use a stable record ID.

### Should a child input own its own state?

If the input value is part of a parent form, the form owner should usually own that value and pass it with a change callback. Local child state is suitable for transient UI that is not part of the form data.

### Should I use an effect to calculate a total?

No. Calculate a total from current values during render. An effect introduces an extra update and can leave a stale render between the input change and the effect.

### How do I handle a checkbox list with many values?

Store selected IDs in an array or Set. Create a new collection when adding or removing a value. Use stable IDs and keep labels separate from values.

### What if data from the server has missing fields?

Normalize it before rendering controlled inputs. Convert nullable text to an empty string, booleans to booleans, and list fields to arrays. Keep a consistent value type for the lifetime of each controlled field.

### Does a reducer perform the save request?

No. Reducers are pure state transition functions. An event handler or another appropriate async layer performs the request and dispatches a success or failure action when it completes.

### Do form values need to match a JSON payload exactly?

Not necessarily. The form model should make editing clear. At submission, create a deliberate payload from the form values, converting types and omitting UI-only metadata as required by the API.

---

## 22. Key takeaways

- Group related form values when they share a lifecycle, but keep independent state separate.
- Give every controlled field a complete initial value with a stable type.
- Text inputs and selects use `value`; checkboxes and radios use `checked`.
- Copy an object or array before changing it. Copy every nested level that contains a changed value.
- Use functional updaters when the next value depends on current state.
- Use a collection for checkbox groups and stable IDs for repeated rows.
- Keep number and date text editable, then parse deliberately where needed.
- Derive totals, names, and other calculable values during render instead of storing duplicates.
- Keep user values separate from errors, touched flags, and submission status.
- Reset controlled fields by updating React state and choose how new record data affects an existing draft.
- Use `useReducer` when it clarifies coordinated transitions, not as ceremony.
- Test that fast edits, dependencies, resets, and row operations preserve the correct state.

---

## Further reading

- [React: Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [React: Updating Objects in State](https://react.dev/learn/updating-objects-in-state)
- [React: Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)
- [React: Managing State](https://react.dev/learn/managing-state)
- [React: Reacting to Input with State](https://react.dev/learn/reacting-to-input-with-state)
- [React `useState` reference](https://react.dev/reference/react/useState)
- [React `useReducer` reference](https://react.dev/reference/react/useReducer)
- [React `<input>` reference](https://react.dev/reference/react-dom/components/input)
- [React `<select>` reference](https://react.dev/reference/react-dom/components/select)
- [React `<textarea>` reference](https://react.dev/reference/react-dom/components/textarea)

---

## Related topics

- [028 - Controlled Form Elements](028-controlled-form-elements.md)
- [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md)
- [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md)
- [031 - Accessible Validation Messages and Error Summaries](031-accessible-validation-messages.md)
- [033 - Uncontrolled Forms, Refs, and Default Values](033-uncontrolled-forms-and-refs.md)
- [037 - State with `useState`](037-state-with-usestate.md)
- [040 - Updating Object State Immutably](040-updating-object-state-immutably.md)
- [041 - Updating Array State Immutably](041-updating-array-state-immutably.md)
