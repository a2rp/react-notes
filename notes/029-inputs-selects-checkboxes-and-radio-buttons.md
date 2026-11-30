# 029 - Text Inputs, Selects, Checkboxes, and Radio Buttons

> **Level:** Beginner to intermediate - **Stage:** Events and forms - **Prerequisites:** Topics 014-028
>
> **Core idea:** Choose the native form control whose meaning matches the data, give it an accessible label and a useful name, and read the right DOM property for its kind. Text-like controls expose strings, checkboxes expose a boolean checked state, radio groups expose one selected value, and multi-select controls expose a collection of selected values.

## Learning objectives

By the end of this chapter, you should be able to:

- Choose an appropriate native input type for common data.
- Connect visible labels and descriptions to their controls.
- Distinguish a checkbox's `checked` state from its submitted `value`.
- Model a set of checkboxes as an array and a radio group as one selected value.
- Build controlled single and multiple selects with valid option values.
- Handle text areas, number inputs, and file inputs using their actual browser APIs.
- Understand how names, disabled controls, and unchecked controls affect form data.
- Preserve keyboard, browser validation, autocomplete, and assistive technology behavior.
- Diagnose the most common input and selection bugs.

---

## Prerequisites and scope

Read [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md), [026 - Event Objects and React's Event System](026-event-objects-and-react-event-system.md), [027 - Event Propagation and Default Actions](027-event-propagation-and-default-actions.md), and [028 - Controlled Form Elements](028-controlled-form-elements.md) first.

Topic 028 explains the shared choice between controlled and uncontrolled fields. This chapter focuses on details that differ by control: which native element to choose, which event property to read, how groups are named, how values reach form submission, and how to preserve expected browser interaction.

Later topics cover submission and native validation in more depth, accessible validation messages, multi-field state organization, refs for uncontrolled forms, and file upload workflows. This chapter introduces those topics only where they help explain the controls themselves.

---

## 1. Start with the right native control

HTML form controls are not interchangeable boxes. Each one communicates a kind of data and comes with built-in behavior.

| Need | Native control | State to read |
| --- | --- | --- |
| One line of text | `<input type="text">` | `value` string |
| Email address | `<input type="email">` | `value` string |
| Search phrase | `<input type="search">` | `value` string |
| Quantity or measurement | `<input type="number">` | `value` string, optionally `valueAsNumber` |
| Several lines of text | `<textarea>` | `value` string |
| One choice from a short visible set | Radio group | selected radio `value` |
| Independent yes/no choice | Checkbox | `checked` boolean |
| One choice from a compact list | Single `<select>` | selected `value` string |
| Several choices from a list | Multiple `<select>` or checkbox group | selected value strings |
| File selection | `<input type="file">` | `files` collection |

Prefer a native control when it fits the task. Native controls provide keyboard interactions, focus behavior, browser validation, mobile input affordances, and semantics that custom widgets would otherwise need to reproduce.

Use a text input for a value the user should type. Use radios when all choices should be visible and mutually exclusive. Use a select when there are numerous choices or a compact menu is useful. Use checkboxes when each choice can be independently on or off.

Do not choose a control only because its default appearance is convenient. A radio button does not mean a checkbox with a different shape; it means one option is selected from a group. A checkbox means an independent boolean choice.

---

## 2. Labels, names, and descriptions

### A visible label gives a control an accessible name

A placeholder is not a substitute for a label. Placeholder text disappears when the user types, may have low contrast, and is not consistently exposed as the control's name.

A label can wrap its control:

~~~jsx
<label>
  Display name
  <input name="displayName" autoComplete="nickname" />
</label>
~~~

Or it can refer to a control using `htmlFor` and a matching `id`:

~~~jsx
<label htmlFor="email-address">Email address</label>
<input
  id="email-address"
  name="email"
  type="email"
  autoComplete="email"
/>
~~~

In React JSX, use `htmlFor`, which maps to the HTML `for` attribute. The `id` must be unique in the rendered document. If a reusable component appears more than once, do not hard-code the same ID in every instance. `useId` can generate stable IDs for associating related elements:

~~~jsx
import { useId } from 'react';

function EmailField() {
  const inputId = useId();

  return (
    <div>
      <label htmlFor={inputId}>Email address</label>
      <input
        id={inputId}
        name="email"
        type="email"
        autoComplete="email"
      />
    </div>
  );
}
~~~

An accessible name must describe the purpose of the control. A label such as "Email address" is usually better than "Input". Keep labels visible whenever possible.

### The name identifies submitted form data

An `id` connects a label to a control. A `name` identifies the value when the browser submits the form or when code reads `FormData`.

~~~jsx
<label htmlFor="city">City</label>
<input id="city" name="city" />
~~~

The `id` and `name` can have the same text, but they have different jobs. A field without a `name` can still be controlled by React, but it will not contribute an entry under that name to standard form submission.

Use stable, meaningful names such as `email`, `plan`, or `interests`. For radio choices, each option in the same group shares a name. For independent controls, use names that identify the submitted data.

### Descriptions and instructions

Connect extra instructions to a field with `aria-describedby`, using the `id` of the help text:

~~~jsx
<label htmlFor="handle">Public handle</label>
<p id="handle-help">Use 3 to 20 letters, numbers, or underscores.</p>
<input
  id="handle"
  name="handle"
  aria-describedby="handle-help"
/>
~~~

When an error is present, a field can reference both help text and the error element. Topic 031 covers the full accessible error and summary pattern. Do not rely on color alone to communicate required state, error state, or selection.

---

## 3. Text-like inputs

### Choose a type that matches the data

The `type` attribute affects browser semantics, validation, keyboard layout, and available controls. Common choices include:

- `text` for ordinary short text.
- `search` for a search query.
- `email` for an email address.
- `password` for a secret the browser should mask.
- `tel` for a telephone number.
- `url` for a web address.
- `number` for a numeric quantity where increment and decrement behavior is useful.
- `date`, `time`, and related date/time types when their browser picker and value model fit the task.

The type does not replace a label or server-side validation. For example, `type="email"` checks a browser-defined format at submission time; it does not prove the address exists or that the current user owns it.

Phone numbers, postal codes, account numbers, and many identifiers are not quantities. They can contain leading zeroes, spaces, plus signs, or punctuation and should usually use a text-like type such as `tel` or `text`, not `number`.

Date and time controls also expose strings, not JavaScript Date objects. A date value normally has a year-month-day form such as 2026-11-30, independent of how the browser displays it. A time value is a time string such as 09:30. Convert these strings deliberately and account for time zones when turning a calendar date or local time into a timestamp. A date-only value is not automatically midnight UTC.

Other specialized controls include range for a bounded slider and color for a color chooser. Use them only when that interaction fits the data and provide a label plus a readable value when the selected value is not obvious. A range control still has a string value, which can be converted to a number when needed.

### Read text input changes as strings

For text-like inputs, `event.currentTarget.value` is a string. A controlled field should normally put the exact current string into state synchronously:

~~~jsx
import { useState } from 'react';

function SearchField() {
  const [query, setQuery] = useState('');

  return (
    <label>
      Search articles
      <input
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />
    </label>
  );
}
~~~

The browser's input value is the source for that edit. Avoid trimming, uppercasing, or otherwise rewriting the value on every keystroke unless the interaction intentionally needs that transformation. Rewriting can move the caret, interfere with IME composition, and make typing feel broken. Normalize at a deliberate boundary such as submission or blur when that matches the product behavior.

Do not use `keydown` to track the text value. Keyboard events do not cover every way text changes: users can paste, use speech input, use an on-screen keyboard, drag text, or use an input method editor. React's `onChange` is the usual handler for controlled inputs.

### Placeholders, autocomplete, and mobile keyboards

A placeholder is a short example or hint, not the field's name:

~~~jsx
<label htmlFor="invite-email">Email address</label>
<input
  id="invite-email"
  name="email"
  type="email"
  autoComplete="email"
  placeholder="you@example.com"
/>
~~~

Use standardized `autoComplete` tokens when they describe the field, such as `name`, `email`, `username`, `current-password`, `new-password`, `street-address`, or `postal-code`. Autocomplete can make forms faster and more accurate. Do not disable it without a concrete reason.

`inputMode` hints which virtual keyboard a device should show. It does not validate or convert the input. For example, a postal code might use `inputMode="numeric"` while remaining a string:

~~~jsx
<input
  name="postalCode"
  inputMode="numeric"
  autoComplete="postal-code"
/>
~~~

### Length, pattern, and required attributes

Native attributes can express useful constraints:

~~~jsx
<input
  name="username"
  minLength={3}
  maxLength={24}
  pattern="[A-Za-z0-9_]+"
  required
/>
~~~

`required` means a value must be supplied before a browser will allow ordinary form submission. `minLength` and `maxLength` constrain text length. `pattern` applies a regular expression constraint to supported text-like controls. The browser can report that a value fails a constraint, but application requirements may need custom explanations and server-side checks.

Use patterns sparingly. A pattern that is too strict can reject valid names, addresses, or international input. Write a visible explanation when a format constraint is not obvious. Topic 030 covers when native validation runs and how to customize it.

### Number inputs keep an editable string

A number input's `value` is still exposed as a string. Keeping the draft string in React state allows intermediate edits such as an empty field:

~~~jsx
import { useState } from 'react';

function QuantityField() {
  const [quantity, setQuantity] = useState('1');

  return (
    <label>
      Quantity
      <input
        type="number"
        name="quantity"
        min="1"
        step="1"
        value={quantity}
        onChange={(event) => setQuantity(event.currentTarget.value)}
      />
    </label>
  );
}
~~~

Convert at a boundary when the application needs a number. `valueAsNumber` is a browser property that returns a number or `NaN` when the current value is not a valid number. Do not turn an empty input into zero unless zero is truly what the user entered. Parse and validate according to the domain, including minimums, maximums, and whether decimals are allowed.

`min`, `max`, and `step` communicate constraints and affect browser validation and spinner behavior. They do not replace checking data on the server. For values such as money, avoid assuming binary floating point exactly represents decimal currency; use an appropriate decimal or integer-minor-unit strategy.

---

## 4. Text areas

Use `<textarea>` for multi-line text. In React, set its initial uncontrolled text with `defaultValue`, or control it with the `value` prop. Do not put text between its opening and closing tags as children:

~~~jsx
<label htmlFor="message">Message</label>
<textarea
  id="message"
  name="message"
  rows={5}
  maxLength={2000}
  placeholder="Write your message"
/>
~~~

A controlled text area uses the same string model as a text input:

~~~jsx
import { useState } from 'react';

function MessageField() {
  const [message, setMessage] = useState('');

  return (
    <label>
      Message
      <textarea
        name="message"
        rows={5}
        value={message}
        onChange={(event) => setMessage(event.currentTarget.value)}
      />
    </label>
  );
}
~~~

`rows` gives the browser a useful initial height. `minLength`, `maxLength`, `required`, and `readOnly` work for suitable text areas as they do for text entry. CSS auto-resizing is a separate presentation decision; it should not interfere with typing, scrolling, or keyboard access.

---

## 5. Checkboxes represent independent choices

### A single checkbox has a boolean checked state

A checkbox has two separate pieces of data:

- `checked` says whether the option is selected.
- `value` says which string is submitted if it is selected.

~~~jsx
<input type="checkbox" name="newsletter" value="yes" />
~~~

Here, the checkbox is not checked by default. If a user checks it and submits the form, the submitted entry is `newsletter=yes`. If it is unchecked, the browser omits that entry. The `value` prop is not the boolean state.

If a checked checkbox has no explicit value, browsers submit the default string on. Set an explicit value for a checkbox whose submitted value matters, so form data does not depend on that default.

For a controlled checkbox, read `checked`:

~~~jsx
import { useState } from 'react';

function NewsletterChoice() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <label>
      <input
        type="checkbox"
        name="newsletter"
        value="yes"
        checked={subscribed}
        onChange={(event) => setSubscribed(event.currentTarget.checked)}
      />
      Send me the newsletter
    </label>
  );
}
~~~

A consent checkbox is often better left unchecked initially so the user actively makes the choice. Do not pre-check a choice that requires meaningful consent.

### A group of checkboxes is a collection of selected values

When users may select several independent options, represent the selected values as an array or set in application state. A simple array pattern:

~~~jsx
import { useState } from 'react';

const topics = [
  { id: 'react', label: 'React' },
  { id: 'css', label: 'CSS' },
  { id: 'accessibility', label: 'Accessibility' },
];

function TopicChoices() {
  const [selectedTopics, setSelectedTopics] = useState([]);

  function handleTopicChange(topicId, isChecked) {
    setSelectedTopics((current) => {
      if (isChecked) {
        return current.includes(topicId) ? current : [...current, topicId];
      }

      return current.filter((id) => id !== topicId);
    });
  }

  return (
    <fieldset>
      <legend>Topics of interest</legend>

      {topics.map((topic) => (
        <label key={topic.id}>
          <input
            type="checkbox"
            name="topics"
            value={topic.id}
            checked={selectedTopics.includes(topic.id)}
            onChange={(event) =>
              handleTopicChange(topic.id, event.currentTarget.checked)
            }
          />
          {topic.label}
        </label>
      ))}
    </fieldset>
  );
}
~~~

The functional state update uses the latest array and returns a new array. Do not mutate the current state with `push`, `splice`, or direct assignment. The values in state should be stable IDs submitted or consumed by the application, not translated display labels.

Checkbox groups that share a `name` submit repeated entries for selected values. Checking React and CSS produces two `topics` entries. `FormData.getAll('topics')` reads every selected value. If the application needs a comma-separated string or object, convert intentionally at the submission boundary.

### Fieldset and legend name related controls

Use `<fieldset>` with a `<legend>` to provide a shared label for related checkbox or radio controls. Each option still needs its own label:

~~~jsx
<fieldset>
  <legend>Choose notification channels</legend>

  <label>
    <input type="checkbox" name="channels" value="email" />
    Email
  </label>

  <label>
    <input type="checkbox" name="channels" value="sms" />
    Text message
  </label>
</fieldset>
~~~

A group heading outside the fieldset may look similar, but the semantic grouping gives assistive technologies context when moving through the choices.

### Select all and partially selected groups

A "select all" control should reflect the set of selected items. Compute whether all items are selected from the selected IDs rather than storing another boolean that can drift out of sync.

~~~jsx
const allSelected =
  items.length > 0 && selectedIds.length === items.length;
const someSelected = selectedIds.length > 0 && !allSelected;
~~~

The native checkbox has an `indeterminate` DOM property for the visual mixed state. This is not a third value for the checkbox's `checked` state and is not set by a JSX attribute. If a product uses this pattern, synchronize the DOM property with a ref and effect, and keep `checked` derived from whether all items are selected. Provide an accessible label such as "Select all items". The mixed state should be used only when some, but not all, child choices are selected.

~~~jsx
import { useEffect, useRef } from 'react';

function SelectAllCheckbox({ allSelected, someSelected, onChange }) {
  const checkboxRef = useRef(null);

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  return (
    <label>
      <input
        ref={checkboxRef}
        type="checkbox"
        checked={allSelected}
        onChange={onChange}
      />
      Select all items
    </label>
  );
}
~~~

The parent should derive allSelected and someSelected from the selected item IDs and make onChange select or clear the full collection. The ref synchronizes the visual mixed state with the DOM; it does not replace the selected IDs as the source of truth.

---

## 6. Radio buttons represent one choice from a group

A radio group shares a `name`, and each option has a distinct `value`. The selected value is one string in application state:

~~~jsx
import { useState } from 'react';

function PlanChoice() {
  const [plan, setPlan] = useState('standard');

  return (
    <fieldset>
      <legend>Choose a plan</legend>

      <label>
        <input
          type="radio"
          name="plan"
          value="basic"
          checked={plan === 'basic'}
          onChange={(event) => setPlan(event.currentTarget.value)}
        />
        Basic
      </label>

      <label>
        <input
          type="radio"
          name="plan"
          value="standard"
          checked={plan === 'standard'}
          onChange={(event) => setPlan(event.currentTarget.value)}
        />
        Standard
      </label>

      <label>
        <input
          type="radio"
          name="plan"
          value="pro"
          checked={plan === 'pro'}
          onChange={(event) => setPlan(event.currentTarget.value)}
        />
        Pro
      </label>
    </fieldset>
  );
}
~~~

The checked option is the one whose `value` matches the state. When a user selects another radio, update the group value. Each option does not need its own boolean in state; storing booleans can allow impossible combinations where two options appear selected.

A radio group can start with no selection by using an empty string as the state value and checking each option against its own value. Marking an appropriate radio as `required` makes the group require a selection during native validation. Make the decision explicit when no default is clearly appropriate.

Native radios with the same `name` form one browser group. The browser provides expected keyboard behavior, including moving through choices with arrow keys. Keep group names scoped to the form purpose so unrelated radio sets do not become one group.

Do not use radios when the user may select several options. Do not use checkboxes when only one option may be chosen. These semantics matter for keyboard use, screen readers, and submitted values.

### Disabled and read-only controls

disabled prevents user interaction and generally removes a control from keyboard focus and native form submission. Use it only when making the control unavailable is clear to the user. A disabled field is not a reliable way to preserve a value that must be submitted; include that value in the submission model explicitly when needed.

readOnly is intended for supported text-like controls whose value should remain focusable and available for copying or inspection while not being edited. It does not apply as a general replacement for a disabled checkbox, radio, or select. If the value should be editable later, present a clear action to enable editing.

---

## 7. Select controls

### Single select

A single select stores one option value. An empty option can serve as a clear "choose one" state:

~~~jsx
import { useState } from 'react';

const countries = [
  { code: 'ca', label: 'Canada' },
  { code: 'in', label: 'India' },
  { code: 'jp', label: 'Japan' },
];

function CountrySelect() {
  const [country, setCountry] = useState('');

  return (
    <label>
      Country
      <select
        name="country"
        value={country}
        onChange={(event) => setCountry(event.currentTarget.value)}
        required
      >
        <option value="">Choose a country</option>
        {countries.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
~~~

The displayed label and submitted value can differ. Keep option values stable and meaningful to the application. Every controlled select value should match the `value` of an option. If the choices are loaded asynchronously, choose a safe initial value and account for the case where the selected option disappears.

React selects the initial or current option through `value` or `defaultValue` on the `<select>`. Do not put a `selected` prop on an individual `<option>`.

### Option groups and disabled choices

Use `<optgroup>` to organize a long native list into named sections:

~~~jsx
<select name="timezone" defaultValue="">
  <option value="">Choose a time zone</option>
  <optgroup label="Americas">
    <option value="America/Toronto">Toronto</option>
    <option value="America/Vancouver">Vancouver</option>
  </optgroup>
  <optgroup label="Asia">
    <option value="Asia/Kolkata">Kolkata</option>
    <option value="Asia/Tokyo">Tokyo</option>
  </optgroup>
</select>
~~~

Disabled options can explain unavailable choices or serve as non-selectable headings. Ensure that users still have a clear path to make a valid selection. A disabled select cannot be changed by the user and is not included in standard form submission.

### Multiple select

With `multiple`, the control can hold several selected options. A controlled multi-select uses an array of strings. Read the selected options from the event target:

~~~jsx
import { useState } from 'react';

const tools = [
  { id: 'editor', label: 'Code editor' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'browser', label: 'Browser' },
];

function ToolPicker() {
  const [selectedTools, setSelectedTools] = useState(['editor']);

  function handleChange(event) {
    const values = Array.from(
      event.currentTarget.selectedOptions,
      (option) => option.value
    );
    setSelectedTools(values);
  }

  return (
    <label>
      Tools you use
      <select
        name="tools"
        multiple
        value={selectedTools}
        onChange={handleChange}
        size={tools.length}
      >
        {tools.map((tool) => (
          <option key={tool.id} value={tool.id}>
            {tool.label}
          </option>
        ))}
      </select>
    </label>
  );
}
~~~

A multiple select has different keyboard and selection behavior from a single select. Explain how to select multiple items when it may not be obvious, and consider a checkbox group when showing all available options and their selected status at once is important. In `FormData`, multiple selected options with the same name appear as repeated values. Use `getAll(name)` to read them all.

---

## 8. File inputs are browser-owned selections

A file input exposes a `FileList` through `event.currentTarget.files`. It is not a normal text field whose value should be set from React state:

~~~jsx
function AttachmentField() {
  function handleChange(event) {
    const files = Array.from(event.currentTarget.files ?? []);
    console.log(files.map((file) => file.name));
  }

  return (
    <label>
      Attach files
      <input
        type="file"
        name="attachments"
        accept="image/*,.pdf"
        multiple
        onChange={handleChange}
      />
    </label>
  );
}
~~~

The `accept` attribute is a chooser hint. It does not prove that a selected file has a safe or expected type. Validate file type, size, and content on the server as part of an upload flow. Do not trust a filename or browser-provided MIME type as a security boundary.

A page cannot assign an arbitrary local file path to a file input. The user chooses files through the browser. To clear a file control, clear its DOM value or reset/remount the control according to the form design; do not attempt to set a non-empty value. Topic 034 covers upload handling, previews, progress, and server validation.

---

## 9. Read the control-specific event property

A React change handler receives an event whose `currentTarget` is the element on which the handler is registered. Read the property that matches the input type:

| Control | Read this property | Typical type |
| --- | --- | --- |
| Text, email, search, URL, tel, password | `event.currentTarget.value` | string |
| Number input | `event.currentTarget.value` | string |
| Checkbox | `event.currentTarget.checked` | boolean |
| Radio | `event.currentTarget.value` | selected option string |
| Single select | `event.currentTarget.value` | selected option string |
| Multiple select | `event.currentTarget.selectedOptions` | collection of selected options |
| File input | `event.currentTarget.files` | `FileList` or `null` |

Do not assume `value` always means the same thing. For a checkbox, the value may be a fixed submission token such as `"yes"` while `checked` changes between `true` and `false`. For a radio, the value identifies which option has become selected.

A handler can read the needed data synchronously and pass ordinary values to state:

~~~jsx
function handleChange(event) {
  const { value, checked } = event.currentTarget;
  // Use value for text-like fields and checked for a checkbox.
}
~~~

Prefer `currentTarget` when the handler is attached directly to the control. `target` can refer to a nested event origin when events are delegated from a wrapper.

---

## 10. Form data and browser behavior

### Name each value that should be submitted

Standard form submission is based on successful controls. Controls need names, disabled controls are omitted, unchecked checkboxes and radios are omitted, and selected options contribute their values. A checkbox with `name="alerts"` and `value="email"` submits an `alerts=email` entry only when checked.

`FormData` provides a browser API for reading this data:

~~~jsx
function ContactForm() {
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email');
    const topics = formData.getAll('topics');

    console.log({ email, topics });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Email
        <input name="email" type="email" required />
      </label>

      <fieldset>
        <legend>Topics</legend>
        <label>
          <input type="checkbox" name="topics" value="react" />
          React
        </label>
        <label>
          <input type="checkbox" name="topics" value="css" />
          CSS
        </label>
      </fieldset>

      <button type="submit">Send</button>
    </form>
  );
}
~~~

`FormData.get(name)` returns the first entry for a name. `getAll(name)` returns all entries, which is essential for checkbox groups, multi-selects, or repeated fields. File controls contribute `File` entries.

A controlled form's React state and the browser's form data are related but distinct. State is useful for rendering and application behavior. `FormData` follows native form names and successful-control rules. Decide which representation the submission code needs.

### Keep browser default actions in mind

Use a real `<form>` for a form and a `<button type="submit">` for submission. A button inside a form defaults to submit behavior unless given another type, so non-submit actions should use `type="button"`:

~~~jsx
<form onSubmit={handleSubmit}>
  <button type="button" onClick={clearDraft}>
    Clear draft
  </button>
  <button type="submit">Save</button>
</form>
~~~

Pressing Enter in an appropriate single-line field may submit the form. Avoid replacing native behavior with key-specific logic unless there is a clear, tested requirement. Topic 030 explains submission events, preventing defaults, and browser constraint validation in detail.

---

## 11. Build a small, coherent form

This example combines text input, a select, checkboxes, and radios. Each control has an accessible label and a state shape that matches its meaning:

~~~jsx
import { useState } from 'react';

const interests = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'testing', label: 'Testing' },
];

function LearningProfileForm() {
  const [name, setName] = useState('');
  const [experience, setExperience] = useState('');
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [format, setFormat] = useState('written');

  function toggleInterest(id, isChecked) {
    setSelectedInterests((current) => {
      if (isChecked) {
        return current.includes(id) ? current : [...current, id];
      }

      return current.filter((item) => item !== id);
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const profile = {
      name,
      experience,
      interests: selectedInterests,
      format,
    };

    console.log(profile);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name
        <input
          name="name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          required
        />
      </label>

      <label>
        Experience level
        <select
          name="experience"
          value={experience}
          onChange={(event) => setExperience(event.currentTarget.value)}
          required
        >
          <option value="">Choose a level</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </label>

      <fieldset>
        <legend>Topics you want to study</legend>
        {interests.map((interest) => (
          <label key={interest.id}>
            <input
              type="checkbox"
              name="interests"
              value={interest.id}
              checked={selectedInterests.includes(interest.id)}
              onChange={(event) =>
                toggleInterest(interest.id, event.currentTarget.checked)
              }
            />
            {interest.label}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Preferred learning format</legend>
        <label>
          <input
            type="radio"
            name="format"
            value="written"
            checked={format === 'written'}
            onChange={(event) => setFormat(event.currentTarget.value)}
          />
          Written notes
        </label>
        <label>
          <input
            type="radio"
            name="format"
            value="video"
            checked={format === 'video'}
            onChange={(event) => setFormat(event.currentTarget.value)}
          />
          Video lessons
        </label>
      </fieldset>

      <button type="submit">Save profile</button>
    </form>
  );
}
~~~

The form keeps a string for each single text or select value, an array for independent multi-choice checkboxes, and one string for the radio selection. There is no extra state for facts that can be derived from these values. For larger forms, topic 032 discusses organizing fields and updates.

---

## 12. Reusable field components

A reusable component should preserve the native control's semantics and expose the props callers need. It should not silently replace a label with a placeholder or hide the actual input from the form.

~~~jsx
function TextField({ id, label, hint, ...inputProps }) {
  const hintId = hint ? id + '-hint' : undefined;

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      {hint && <p id={hintId}>{hint}</p>}
      <input
        id={id}
        aria-describedby={hintId}
        {...inputProps}
      />
    </div>
  );
}
~~~

Example usage:

~~~jsx
<TextField
  id="account-email"
  label="Email address"
  hint="Use the address connected to your account."
  name="email"
  type="email"
  autoComplete="email"
  required
/>
~~~

Consider the API carefully:

- A caller should be able to provide `name`, `type`, `value` or `defaultValue`, `onChange`, `disabled`, and validation props as appropriate.
- If the component is controlled, its state owner must update the value synchronously.
- Do not provide both `value` and `defaultValue`.
- Do not give an input a changing `key` just to force updates.
- Use a unique ID for each instance and associate help or error text intentionally.
- Checkbox and radio wrappers need different APIs because their primary state is `checked`.
- If an `aria-describedby` prop can be provided by the caller, merge IDs instead of overwriting one source of description.

A design-system field may render label, hint, error, and control together, but the native control remains responsible for its own browser interaction. Topic 022 covers general reusable component APIs; topic 045 goes deeper on controlled and uncontrolled component contracts.

---

## 13. Common mistakes and how to fix them

### Reading checkbox value instead of checked

**Symptom:** The checkbox handler stores `"on"` or a fixed string instead of whether the box is selected.

**Cause:** `value` identifies the submitted option. The boolean state is `checked`.

**Fix:** Read `event.currentTarget.checked`.

### Giving every radio its own boolean state

**Symptom:** More than one option can be represented as selected.

**Cause:** The model stores independent booleans for mutually exclusive choices.

**Fix:** Store one selected value and compare each option's value against it.

### Forgetting a shared radio name

**Symptom:** Clicking one radio does not deselect the other, or the browser treats them as separate groups.

**Cause:** The radio options do not share the same `name`.

**Fix:** Give related radios a common name and unique values.

### Using placeholder as the only label

**Symptom:** The field's purpose disappears after typing or is unclear to assistive technology.

**Cause:** Placeholder is being used as the accessible name.

**Fix:** Add a visible `<label>` connected by nesting or `htmlFor` and `id`.

### Putting selected on an option

**Symptom:** React warns or selection behavior does not match expectations.

**Cause:** Selection is configured on `<option>` instead of the parent `<select>`.

**Fix:** Use `defaultValue` or `value` on `<select>`.

### A multi-select behaves like a string

**Symptom:** Some selected options are lost, or controlled selection is inconsistent.

**Cause:** A select with `multiple` needs an array of selected strings.

**Fix:** Use an array for its `value`, and read all selected options from `selectedOptions`.

### Converting a number field too early

**Symptom:** The field cannot represent an empty intermediate value or the cursor behaves oddly.

**Cause:** Every keystroke is immediately parsed and formatted as a number.

**Fix:** Keep the draft input string, then parse and validate at a deliberate point.

### A control is absent from FormData

**Symptom:** The UI shows a value, but `FormData` has no entry for it.

**Cause:** The control has no name, is disabled, has no selected option, or is an unchecked checkbox or radio.

**Fix:** Inspect native successful-control rules and choose `get` or `getAll` appropriately.

### A controlled field cannot be edited

**Symptom:** Typing or selecting appears to have no effect.

**Cause:** A controlled field has a `value` or `checked` prop that is not updated in `onChange`, or the handler reads the wrong property.

**Fix:** Update state synchronously from `currentTarget.value` or `currentTarget.checked`.

### The label click does not focus the field

**Symptom:** Clicking the visible text does not activate its input.

**Cause:** The label is not wrapping the input and its `htmlFor` does not match the input `id`.

**Fix:** Use one valid association and ensure IDs are unique.

### A form's secondary button submits it

**Symptom:** Clicking a reset, reveal, or add-row button submits the form.

**Cause:** A `<button>` inside a form defaults to submit behavior.

**Fix:** Set `type="button"` for actions that are not submission.

---

## 14. A practical testing checklist

Test form controls with the pointer, keyboard, and browser form APIs:

1. Click each label and check that it focuses or toggles the associated control.
2. Navigate through the form using Tab and Shift+Tab.
3. Operate checkboxes and radio groups using the keyboard.
4. Confirm radio groups have one shared name and only one selected value.
5. Select multiple options and verify every selected value is represented.
6. Type, paste, and clear text; test empty and partially entered numeric values.
7. Check that help text and required instructions are visible and associated.
8. Submit with required values missing and observe native validation behavior.
9. Inspect `new FormData(form)` for names, repeated values, unchecked choices, and files.
10. Verify disabled controls are omitted and read-only text remains available to users.
11. Test long labels, narrow screens, and zoom without hiding the control or its focus indicator.
12. If using a custom visual style, confirm focus, checked, disabled, and mixed states remain perceivable.

Automated tests should interact with fields as a user would and assert both displayed state and submitted data. Avoid tests that only inspect internal React state, since the user interacts with the rendered DOM.

---

## 15. Practice exercise

Build an event registration form with these requirements:

- Name and email fields with appropriate labels and autocomplete tokens.
- A single select for the attendee's country.
- A radio group for in-person or online attendance.
- A checkbox group for session interests.
- A checkbox for agreeing to receive event updates, independent of required terms.
- A submit handler that prevents page navigation and creates a clear data object.
- Stable state shapes for single values and multiple choices.
- A semantic `fieldset` and `legend` for each related group.
- A visible hint for any non-obvious formatting or selection requirement.

Before considering it complete, inspect the form's `FormData`, test with a keyboard, and verify that unchecked controls do not accidentally become selected or appear as submitted values.

---

## 16. Frequently asked questions

### Should I always control every input with React state?

No. Control a field when the UI needs its current value during editing or needs to coordinate it with other rendered state. An uncontrolled field can be simpler when the browser can own its value until submission. Topic 028 compares the tradeoffs.

### Is a checkbox's value the same as whether it is checked?

No. `checked` is a boolean. `value` is the string submitted when the checkbox is checked. Read `currentTarget.checked` to update boolean state.

### Why does an unchecked checkbox not appear in FormData?

That is standard HTML form behavior. An unchecked checkbox is not a successful control and contributes no entry. If the application needs an explicit false, handle that in application logic or choose a suitable data format.

### Why does FormData.get return only one checkbox choice?

`get` returns the first entry for a name. Use `getAll` for names that can have repeated values, such as a checkbox group or multi-select.

### Should a group of checkboxes use one state variable or one state variable per option?

For a related multi-choice group, an array or set of selected IDs is usually a clear model. Each checkbox derives its `checked` state from membership in that collection. Separate booleans can be reasonable for unrelated settings.

### Should a group of radios use several booleans?

Usually no. Store the selected option as one value. Each radio derives whether it is checked by comparing its own value with that selection.

### Why do my radio buttons not deselect one another?

They may have different `name` values. Native radio grouping depends on the shared name within the relevant form context.

### Can I choose the default selected option in a select by setting selected on an option?

In React, set `defaultValue` or `value` on `<select>`. React does not support the `selected` attribute on an individual `<option>`.

### What is the correct value for a controlled multi-select?

An array of strings, each matching an option's `value`. Read all active choices from `event.currentTarget.selectedOptions`.

### Why is a number input's value a string?

The browser exposes the editable value as text so users can make intermediate edits. Keep that draft string in state when controlling the field and parse it when the application needs a number.

### Should I use type="number" for a phone number or postal code?

Usually no. Those values are identifiers, not quantities. They may contain leading zeroes and punctuation. Use an appropriate text-like input type and preserve the value as a string.

### Does inputMode="numeric" validate a field?

No. It is a hint for the virtual keyboard. Use native constraints and application or server validation for correctness.

### Can I use a placeholder instead of a label?

No. A placeholder is a short hint and is not a durable replacement for a label. Add an associated visible label.

### Why does a controlled text field revert after typing?

Its `value` prop is still the previous state value. Update the state synchronously from `event.currentTarget.value` in `onChange`.

### Why does formatting the value on every keystroke move the caret?

React is given a transformed value that may no longer align with the user's current selection. Preserve the raw string during editing and transform at a deliberate interaction boundary.

### Is a file input controlled like a text input?

No. The browser owns the local file selection. Read `files`, and do not try to assign an arbitrary file path or non-empty value.

### Does accept="image/*" guarantee the uploaded file is an image?

No. It only guides the file picker. Validate uploads on the server and treat incoming files as untrusted.

### Should I use a select or radio buttons?

Use radios when the choices are few and should be visible together. Use a select when a compact menu is useful or the choice list is longer. Consider keyboard operation and discoverability.

### Should I use a select or checkboxes for multiple choices?

A multi-select is compact and native but can be less discoverable. A checkbox group shows the choices and selected state at once. Choose based on list size and user task.

### Should I style native controls from scratch?

Only when the design needs it and the required states and interactions can be preserved. Keep visible focus, sufficient contrast, accurate checked state, keyboard operation, and accessible names. A native control with modest styling is often more robust.

### What does required do for checkbox groups?

On a checkbox, `required` applies to that checkbox itself. It does not automatically mean "at least one checkbox in this group." If the requirement is any one item from a group, implement and communicate that rule deliberately, including accessible error feedback.

---

## 17. Key takeaways

- Choose controls by meaning: text for entry, checkboxes for independent choices, radios for one choice, and selects for compact option lists.
- Give each field an accessible label. Use `name` for submitted data and `id` for label association.
- Read `value` for text, selects, and radio options; read `checked` for checkboxes.
- Model one choice as a string, independent checkbox choices as a collection, and a checkbox itself as a boolean.
- A controlled multi-select uses an array of option values. React selection belongs on the `<select>`, not individual `selected` props on options.
- Keep text and number input drafts as strings while the user edits.
- Use native fieldsets, legends, validation attributes, and browser interactions when they fit the task.
- Treat file inputs and uploaded files according to the browser's file API and server-side trust boundaries.
- Remember that native form submission uses names and successful-control rules.

---

## Further reading

- [React `<input>` reference](https://react.dev/reference/react-dom/components/input)
- [React `<select>` reference](https://react.dev/reference/react-dom/components/select)
- [React `<textarea>` reference](https://react.dev/reference/react-dom/components/textarea)
- [React DOM form components](https://react.dev/reference/react-dom/components)
- [MDN: `<input>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input)
- [MDN: `<select>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select)
- [MDN: `<fieldset>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset)
- [MDN: `FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData)

---

## Related topics

- [028 - Controlled Form Elements](028-controlled-form-elements.md)
- [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md)
- [031 - Accessible Validation Messages and Error Summaries](031-accessible-validation-messages.md)
- [032 - Managing State for Multi-Field Forms](032-multi-field-form-state.md)
- [033 - Uncontrolled Forms, Refs, and Default Values](033-uncontrolled-forms-and-refs.md)
- [034 - File Inputs and Upload Flows](034-file-inputs-and-upload-flows.md)
- [045 - Controlled and Uncontrolled Component APIs](045-controlled-and-uncontrolled-component-apis.md)
