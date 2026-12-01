# 031 - React Checkboxes

**Course section:** Handling browser interactions<br>
**Prerequisites:** JSX, function components, React state, and form submission. See [React forms](026-react-forms.md), [submit forms in React](027-submit-forms-in-react.md), and [managing multiple form inputs](030-managing-multiple-form-inputs.md).<br>
**Core idea:** A controlled checkbox reads its selected state from a boolean. Set that state from `event.target.checked`, and use an array or object when a group of checkboxes represents several independent choices.

<hr>

<a href="030-managing-multiple-form-inputs.md"><img align="left" src="nav/previous-multiple-form-inputs.svg" alt="&#8592; Previous: Managing multiple form inputs"></a>
<a href="032-react-radio-buttons.md"><img align="right" src="nav/next-react-radio-buttons.svg" alt="Next: React radio buttons &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Checkboxes let people turn an option on or off, or choose several items from a list. In this chapter, you will build a workshop-preference form with a group of topic choices and a required consent checkbox. You will connect each checkbox to React state, keep selected values separate from their labels, and see what the browser includes when the form is submitted.

---

## What you will learn

- Explain the difference between a checkbox's checked state and its submitted value.
- Control a checkbox with a boolean state variable and an `onChange` handler.
- Store several independent checkbox choices in an array.
- Give each checkbox an accessible label and group related choices with `fieldset` and `legend`.
- Require a consent checkbox and inspect checked form values with `FormData`.
- Choose between a controlled checkbox and an uncontrolled checkbox with an initial value.

---

## A checkbox has a checked state

A checkbox has two different pieces of information:

- `checked` is a boolean that tells the browser whether the box is selected. In a controlled React input, this comes from state.
- `value` is a string that identifies what the selected box contributes to submitted form data.

Do not use `value` to find out whether a checkbox is on. Read `event.target.checked` in its change handler. For a single checkbox, boolean state is a natural fit:

```jsx
import { useState } from "react";

function UpdatePreference() {
  const [wantsUpdates, setWantsUpdates] = useState(false);

  function handleChange(event) {
    setWantsUpdates(event.target.checked);
  }

  return (
    <label>
      <input
        type="checkbox"
        checked={wantsUpdates}
        onChange={handleChange}
      />
      Send me workshop updates
    </label>
  );
}
```

The state starts as `false`, so the box starts unchecked. Clicking it fires `onChange`; React reads the new boolean and renders the input again with that state. Because `checked` makes this a controlled input, keep its `onChange` handler and update the state during that event. If you pass `checked` without updating it, the checkbox behaves like a read-only control.

The wrapping `label` makes its text clickable and gives the checkbox an accessible name. You can also connect a label with `htmlFor` and a matching input `id` when the markup needs separate placement.

---

## Store a group of choices

When a person can select more than one item, each checkbox still has its own boolean checked state, but the selected choices are usually easier to store together. An array of stable IDs is a practical model:

```jsx
const [selectedTopics, setSelectedTopics] = useState([]);
```

For a checkbox with a `value`, check whether that ID is in the array. When it becomes checked, add the ID. When it becomes unchecked, remove it. Use a functional state update so the change is based on the latest state:

```jsx
function handleTopicChange(event) {
  const { checked, value } = event.target;

  setSelectedTopics((currentTopics) => {
    if (checked) {
      return [...currentTopics, value];
    }

    return currentTopics.filter((topicId) => topicId !== value);
  });
}
```

The new array preserves the existing selection and changes only the option that was clicked. React state should be replaced with a new array rather than edited in place with methods such as `push` or `splice`.

---

## Build a workshop-preference form

Create or replace `src/App.jsx` with the following complete example:

```jsx
import { useState } from "react";

const topics = [
  { id: "components", label: "Reusable components" },
  { id: "forms", label: "Accessible forms" },
  { id: "state", label: "State and user interactions" },
];

export default function App() {
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [savedPreferences, setSavedPreferences] = useState(null);

  function handleTopicChange(event) {
    const { checked, value } = event.target;

    setSelectedTopics((currentTopics) => {
      if (checked) {
        return [...currentTopics, value];
      }

      return currentTopics.filter((topicId) => topicId !== value);
    });

    setSavedPreferences(null);
  }

  function handleConsentChange(event) {
    setAcceptedTerms(event.target.checked);
    setSavedPreferences(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const submittedTopics = formData.getAll("topics");
    const consentWasSubmitted = formData.get("acceptedTerms") === "yes";

    setSavedPreferences({
      topics: submittedTopics,
      acceptedTerms: consentWasSubmitted,
    });
  }

  const selectedLabels = topics
    .filter((topic) => selectedTopics.includes(topic.id))
    .map((topic) => topic.label);

  return (
    <main>
      <h1>OpenBench workshop preferences</h1>
      <p>Choose the sessions you are interested in.</p>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Workshop topics</legend>

          {topics.map((topic) => {
            const inputId = `topic-${topic.id}`;

            return (
              <div key={topic.id}>
                <input
                  id={inputId}
                  type="checkbox"
                  name="topics"
                  value={topic.id}
                  checked={selectedTopics.includes(topic.id)}
                  onChange={handleTopicChange}
                />
                <label htmlFor={inputId}>{topic.label}</label>
              </div>
            );
          })}
        </fieldset>

        <div>
          <input
            id="accepted-terms"
            type="checkbox"
            name="acceptedTerms"
            value="yes"
            checked={acceptedTerms}
            onChange={handleConsentChange}
            required
          />
          <label htmlFor="accepted-terms">
            I agree to the workshop participation terms.
          </label>
        </div>

        <button type="submit">Save preferences</button>
      </form>

      <section aria-live="polite">
        <h2>Your current choices</h2>
        {selectedLabels.length > 0 ? (
          <ul>
            {selectedLabels.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
        ) : (
          <p>No workshop topics selected yet.</p>
        )}

        <p>Terms accepted: {acceptedTerms ? "Yes" : "No"}</p>

        {savedPreferences && (
          <p>
            Preferences saved in this page. Submitted topic IDs: {" "}
            {savedPreferences.topics.length > 0
              ? savedPreferences.topics.join(", ")
              : "none"}
            . Consent: {savedPreferences.acceptedTerms ? "yes" : "no"}.
          </p>
        )}
      </section>
    </main>
  );
}
```

The `topics` array separates stable IDs from the human-readable labels. Each option has the same `name`, so the browser treats them as one set of submitted values. Their `value` attributes carry the IDs, while `checked` comes from whether each ID appears in `selectedTopics`.

`fieldset` and `legend` announce the related choices as a group. Each input has a unique `id` connected to its label. The consent checkbox has its own boolean state and uses the native `required` attribute, so the browser prevents submission until it is checked. The optional topic group does not require a selection.

On submission, `FormData.getAll("topics")` reads every checked topic value. `FormData.get("acceptedTerms")` reads the consent value, which is `"yes"` only when that checkbox is checked. The page displays a local confirmation; it does not send or permanently store the data.

Try it in the browser. Select two topics, accept the terms, and save. The current choices should update as you click, then the confirmation should show the submitted topic IDs. Clear a topic and save again to see that it is no longer submitted. Try saving without accepting the terms; the browser should ask you to check the required box.

---

## Understand checkbox form data

A checkbox is included in submitted form data only when it is checked and has a `name`. Its submitted string comes from `value`. If a checked checkbox has no explicit `value`, browsers submit the default string `"on"`, so give important fields an explicit value. An unchecked checkbox is omitted rather than submitted as `false`.

When several selected checkboxes share a name, the form can contain multiple values for that name. Use `FormData.getAll("topics")` to retrieve all of them. `FormData.get("topics")` returns only the first matching entry, so it is not the right method when you need every selected option.

These form-data rules are separate from the React state model. In React, `checked` is a boolean and the array holds selected IDs. For a form request, `name` and `value` describe the entries the browser submits.

---

## Choose controlled or uncontrolled behavior

Use a controlled checkbox when the UI needs to respond to the choice, when other controls depend on it, or when the value must be validated or submitted from React state. Set `checked` from a boolean and update that boolean in `onChange`.

Use `defaultChecked` only when you want to set the initial state and then let the browser manage later changes:

```jsx
<label>
  <input type="checkbox" defaultChecked />
  Include the standard workshop materials
</label>
```

Do not pass both `checked` and `defaultChecked` to the same input. Do not switch an input between controlled and uncontrolled during its lifetime. For controlled checkboxes, initialize state with a boolean such as `false` or `true`, never `undefined`.

---

## Common mistakes

| Symptom | Cause | Fix |
| --- | --- | --- |
| The checkbox looks selected but the value check is wrong. | The handler reads `event.target.value` to detect on or off. | Read the boolean `event.target.checked`; use `value` only as the selected option's submitted ID. |
| The checkbox cannot be toggled. | It receives `checked` but the handler does not update the state used by `checked`. | Add an `onChange` handler that updates the state immediately. |
| Selecting one option clears other options. | The update replaces the selection array with only the newest ID. | Add the new ID to a copied array, or filter only the unchecked ID out. |
| Unchecking one option changes state unexpectedly. | The selected array was modified in place or the wrong ID was removed. | Create a new array with `filter` and compare against the checkbox's unique value. |
| An unchecked box appears as `null` in `FormData`. | Unchecked checkboxes are omitted from form submission. | Treat absence as not selected, or use the controlled boolean state when you specifically need `true` or `false`. |
| The form submits without a required agreement. | The checkbox is missing `required` or it is on a different input. | Put `required` on the specific consent checkbox that must be checked. |

---

## Practice

1. Add a `debugging` topic with a unique ID and label. Verify that it can be selected and appears in the submitted topic IDs.
2. Add a separate checkbox for receiving schedule updates. Give it its own boolean state and a clear label. Confirm that changing it does not alter the selected topic array.
3. Change the consent checkbox's `value` from `"yes"` to `"accepted"`, then update the `FormData` comparison. Predict what the confirmation will show before submitting.
4. Remove `required` temporarily, submit without consent, and observe that the browser accepts the form. Restore `required` after the test.

You are ready to continue when selecting and clearing choices updates only the matching items, the consent requirement works, and the submitted values match the checked boxes.

---

## Quick self-check

1. Which property tells a controlled checkbox whether it is selected?
2. Which event property tells the handler whether the box is now selected?
3. What is the difference between `checked` and `value`?
4. Why does the topic group use `FormData.getAll("topics")`?
5. What does the browser submit for an unchecked checkbox?

**Answers:** `checked` receives a boolean from React state. Read `event.target.checked` in the handler. `checked` controls selection, while `value` is a string included in form data when the named checkbox is checked. `getAll` retrieves every selected value that shares the `topics` name. An unchecked checkbox is omitted from form data.

---

## Summary

- A controlled checkbox uses a boolean `checked` value and updates from `event.target.checked`.
- A checkbox's `value` identifies the selected option in form data; it does not indicate whether the checkbox is checked.
- Store a group of selected choices in an array of unique IDs and update it immutably.
- Give every checkbox a label, and use `fieldset` and `legend` to group related choices.
- Checked, named checkboxes are submitted; unchecked checkboxes are omitted. Use `FormData.getAll` for several values with the same name.
- Use `defaultChecked` for an initial value when React does not need to control later changes.

You can now build single and multiple checkbox controls that stay in sync with React state and submit meaningful values. A local confirmation only demonstrates the browser-side flow; saving preferences for real requires a server or another storage destination.

<hr>

<a href="030-managing-multiple-form-inputs.md"><img align="left" src="nav/previous-multiple-form-inputs.svg" alt="&#8592; Previous: Managing multiple form inputs"></a>
<a href="032-react-radio-buttons.md"><img align="right" src="nav/next-react-radio-buttons.svg" alt="Next: React radio buttons &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
