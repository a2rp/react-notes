# 029 - Select Fields in React

**Course section:** Handling browser interactions<br>
**Prerequisites:** JSX, function components, state, and form submission. See [React textareas](028-react-textareas.md) and [submit forms in React](027-submit-forms-in-react.md).<br>
**Core idea:** A controlled `<select>` gets its selected value from React state. Give each option a meaningful value, then update the state in `onChange` when the user chooses another option.

<hr>

<a href="028-react-textareas.md"><img align="left" src="nav/previous-react-textareas.svg" alt="&#8592; Previous: React textareas"></a>
<a href="030-managing-multiple-form-inputs.md"><img align="right" src="nav/next-multiple-form-inputs.svg" alt="Next: Manage multiple form inputs &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Select fields let someone choose from a known set of options, such as a delivery method, workshop session, or account role. This chapter builds a session booking form that keeps the selected option in React state, shows the matching details, and confirms the choice without reloading the page.

---

## What you will learn

- Connect each option's submitted value to the text shown in the menu.
- Control a select field with a string in state and an `onChange` handler.
- Set an initial selection with `value` or `defaultValue`.
- Add an empty prompt option and require a real selection.
- Use the selected value to show matching information and handle a form action.
- Understand the different state shape used by a multiple select.

---

## Connect options to values

A `<select>` contains `<option>` elements. The option's visible text is what people read, and its `value` is the data the form uses. These can be different. For example, the menu can show `Woodworking basics - Tuesday at 10:00`, while the selected value is the short identifier `wood-basics`.

Give every option a clear value. When options come from an array, use a stable key such as the same identifier. For a single select, the browser normally selects the first option when there is no selected value. A prompt option with an empty value makes the initial choice clear and works with native required-field validation.

In React, put the selection on the parent `<select>`. Do not add `selected` to an individual `<option>`. Use `value` for a controlled select or `defaultValue` for an uncontrolled select.

---

## Choose controlled or uncontrolled behavior

Use a controlled select when the page needs to respond to the choice, such as showing related details, enabling another field, or saving the selected value in a React handler. Keep the state and the select synchronized:

```jsx
import { useState } from "react";

export default function DeliveryChoice() {
  const [delivery, setDelivery] = useState("pickup");

  return (
    <label>
      Delivery method
      <select
        name="delivery"
        value={delivery}
        onChange={(event) => setDelivery(event.target.value)}
      >
        <option value="pickup">Pick up in store</option>
        <option value="courier">Courier delivery</option>
      </select>
    </label>
  );
}
```

When someone picks Courier delivery, `onChange` reads the new string value and updates state. React renders again with that value, so the chosen option remains selected. The value in state must match the `value` of an option in the select.

If you only need to choose the initial option and do not need React to track later changes, use `defaultValue` instead:

```jsx
<select name="delivery" defaultValue="pickup">
  <option value="pickup">Pick up in store</option>
  <option value="courier">Courier delivery</option>
</select>
```

Do not pass both `value` and `defaultValue`, and do not switch between them after the select first renders. A controlled select needs an `onChange` handler that updates its value synchronously. Initialize controlled string state with a string, not `undefined` or `null`.

---

## Build a session booking form

Replace `src/App.jsx` with this complete example:

```jsx
import { useState } from "react";

const sessions = [
  {
    id: "wood-basics",
    title: "Woodworking basics",
    time: "Tuesday at 10:00",
    openSeats: 4,
  },
  {
    id: "bike-repair",
    title: "Bicycle repair",
    time: "Wednesday at 14:00",
    openSeats: 2,
  },
  {
    id: "pottery-intro",
    title: "Introduction to pottery",
    time: "Saturday at 11:00",
    openSeats: 6,
  },
];

export default function App() {
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [bookedSessionId, setBookedSessionId] = useState("");

  const selectedSession = sessions.find(
    (session) => session.id === selectedSessionId
  );
  const bookedSession = sessions.find(
    (session) => session.id === bookedSessionId
  );

  function handleChange(event) {
    setSelectedSessionId(event.target.value);
    setBookedSessionId("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!selectedSessionId) {
      return;
    }

    setBookedSessionId(selectedSessionId);
  }

  function handleClear() {
    setSelectedSessionId("");
    setBookedSessionId("");
  }

  return (
    <main>
      <h1>Choose a workshop session</h1>
      <p>Select a session to see its time and available seats.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="session-choice">Workshop session</label>
        <select
          id="session-choice"
          name="session"
          value={selectedSessionId}
          onChange={handleChange}
          required
          aria-describedby="session-help"
        >
          <option value="" disabled>
            Choose a session
          </option>
          {sessions.map((session) => (
            <option key={session.id} value={session.id}>
              {session.title} - {session.time}
            </option>
          ))}
        </select>

        <p id="session-help">Choose one session before making a request.</p>
        <button type="submit">Request a place</button>
        <button type="button" onClick={handleClear}>
          Clear selection
        </button>
      </form>

      <section aria-live="polite">
        <h2>Session details</h2>
        {selectedSession ? (
          <p>
            {selectedSession.title} is on {selectedSession.time}. There are{" "}
            {selectedSession.openSeats} open seats.
          </p>
        ) : (
          <p>Choose a session to see its details.</p>
        )}
      </section>

      <p role="status">
        {bookedSession
          ? `Your request is saved for ${bookedSession.title}.`
          : "No session request has been saved."}
      </p>
    </main>
  );
}
```

The selected value is a session ID, while the option text includes a readable title and time. React uses the ID to find the matching object in `sessions` and display the details. The `key` tells React which option corresponds to each session when it renders the list.

The select starts with an empty string, which matches the prompt option. The `required` attribute prevents the browser from submitting until a real option is chosen. On a valid submit, the handler prevents navigation and records the selected ID. Changing the selection clears the previous confirmation. The clear button has `type="button"` so it does not submit the form.

Run the app and choose each session. Its time and number of open seats should update. Submit a choice to see the confirmation, then change the selection and confirm the old message clears. Try submitting without selecting a session to see the browser's required-field feedback.

---

## Use a prompt and validation

For a required select, an empty-value prompt gives the field a clear starting state:

```jsx
<select name="session" value={selectedSessionId} onChange={handleChange} required>
  <option value="" disabled>
    Choose a session
  </option>
  <option value="wood-basics">Woodworking basics</option>
</select>
```

The empty value means no real choice has been made. Because the select is required, the browser blocks an empty choice before the submit handler runs. A disabled prompt cannot be selected again after the user chooses a real option, so provide a separate clear or reset action if people should be able to return to the initial state.

Native validation is useful for simple required fields. If the choices or rules come from a server, check that the submitted value is still allowed on the server. A browser form can be changed before its data is sent.

---

## Allow more than one selection

Use `multiple` only when the task truly allows a person to choose several options. The control becomes a list box rather than the familiar single-choice dropdown. In React, its `value` is an array of strings, and the change handler collects every selected option:

```jsx
import { useState } from "react";

const interests = ["Woodworking", "Bicycle repair", "Pottery"];

export default function InterestPicker() {
  const [selectedInterests, setSelectedInterests] = useState([]);

  function handleChange(event) {
    const values = Array.from(
      event.target.selectedOptions,
      (option) => option.value
    );
    setSelectedInterests(values);
  }

  return (
    <label>
      Workshop interests
      <select
        name="interests"
        multiple
        value={selectedInterests}
        onChange={handleChange}
      >
        {interests.map((interest) => (
          <option key={interest} value={interest}>
            {interest}
          </option>
        ))}
      </select>
    </label>
  );
}
```

The state begins as an empty array because no options are selected. `selectedOptions` contains the selected option elements, and the handler maps them to their string values. For a short list where users can choose several items, checkboxes may be easier to understand and use than a multi-select list box.

---

## Common select-field mistakes

| Mistake | What happens | Fix |
| --- | --- | --- |
| Putting `selected` on an `<option>` | It is not the React way to set the selected item. | Put `value` or `defaultValue` on `<select>`. |
| Passing `value` without updating it in `onChange` | The displayed selection snaps back or cannot be changed. | Update the state from `event.target.value`. |
| Using a value that matches no option | The select cannot display the intended choice. | Make the state value match an option's `value`. |
| Forgetting an empty prompt for a required choice | The first real option may look selected before the user makes a choice. | Start with a prompt whose value is an empty string. |
| Leaving out a label | The field has no clear accessible name. | Associate a visible `<label>` with the select. |
| Treating a multiple select value as one string | More than one selected value can be lost. | Use an array in state and read `selectedOptions`. |
| Leaving out `name` when using form data | The field has no key in the submitted form values. | Add a useful `name` attribute. |

---

## Practice

1. Add a new workshop object and confirm it appears in the dropdown and its details can be shown.
2. Change an option's `id` without changing its `value` and explain why the example stops finding the session.
3. Change the initial state to `"bike-repair"`. Confirm that the matching option and details appear on the first render.
4. Remove `required` and submit with the prompt selected. Explain why the browser now allows the handler to run and why its guard returns without saving.
5. Convert the multi-select example to start with two interests selected, then show the selected values below it.

You are ready to continue when the selected option, the displayed session details, and the saved confirmation all match the choice. The required prompt should prevent an empty booking request.

---

## Quick self-check

1. Where does React expect you to set the selected option: on `<select>` or on an `<option>`?
2. What must a controlled select's `onChange` handler update?
3. What is the difference between `value` and `defaultValue`?
4. Why does the prompt option use an empty string?
5. What shape does `value` have for a controlled multiple select?

**Answers:** Set the selection on `<select>`. `onChange` must synchronously update the state that supplies `value`. `value` controls the current selection; `defaultValue` sets only an initial selection. An empty prompt value represents no choice and works with required-field validation. A multiple select uses an array of strings.

---

## Summary

- Use `<select>` and `<option>` for a choice from a known set of values.
- Keep each option's submitted value stable and its visible label clear.
- Use `value` with state and `onChange` when React needs to respond to a selection.
- Use `defaultValue` when only an initial choice is needed, and do not mix the two approaches.
- Add a label, a useful `name`, and a required prompt when a selection must be made.
- A controlled multiple select stores an array and reads choices from `selectedOptions`.
- Validate selected values on the server before relying on them for real actions.

You can now use select fields for single and multiple choices, connect the current choice to page content, and validate a required selection. The example records a local request only; a real booking flow must send the choice to a server.

<hr>

<a href="028-react-textareas.md"><img align="left" src="nav/previous-react-textareas.svg" alt="&#8592; Previous: React textareas"></a>
<a href="030-managing-multiple-form-inputs.md"><img align="right" src="nav/next-multiple-form-inputs.svg" alt="Next: Manage multiple form inputs &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
