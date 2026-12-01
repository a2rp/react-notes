# 032 - React Radio Buttons

**Course section:** Handling browser interactions<br>
**Prerequisites:** JSX, function components, React state, and form submission. See [React forms](026-react-forms.md), [handling events in React](025-handling-events-in-react.md), and [React checkboxes](031-react-checkboxes.md).<br>
**Core idea:** A radio group represents one choice from several options. Store the selected option's value in React state, give every radio in the group the same `name`, and set each radio's `checked` prop by comparing its value with that state.

<hr>

<a href="031-react-checkboxes.md"><img align="left" src="nav/previous-react-checkboxes.svg" alt="&#8592; Previous: React checkboxes"></a>
<a href="033-react-portals.md"><img align="right" src="nav/next-react-portals.svg" alt="Next: React portals &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Radio buttons are useful when a form asks someone to choose one option, such as a delivery method or a workshop time. This chapter builds a workshop booking choice that starts with no selection, updates React state when an option is picked, and submits one meaningful value. It also shows how to make the group understandable to keyboard and screen-reader users.

---

## What you will learn

- Explain when a radio group is a better fit than a group of checkboxes.
- Connect every radio in a group to one selected-value state variable.
- Use a shared `name`, distinct `value` attributes, and accessible labels.
- Require one selection with native form validation.
- Read the selected value from `FormData` when the form is submitted.
- Give separate questions their own names and state values.

---

## Use radios for one choice

A radio group is a set of options where only one answer can be selected at a time. Radios that belong to the same group share a `name`. The browser then deselects the previous option when another radio in that group is chosen.

Use checkboxes when each option can be turned on or off independently. Use radios when choosing one option rules out the others. A delivery form might use radios for one delivery speed and checkboxes for separate extras that can be combined.

Each radio has a string `value` that identifies its option. Keep the selected value in state, then compare each radio's value with that state:

```jsx
const [deliverySpeed, setDeliverySpeed] = useState("");

<input
  type="radio"
  name="deliverySpeed"
  value="standard"
  checked={deliverySpeed === "standard"}
  onChange={(event) => setDeliverySpeed(event.target.value)}
/>
```

The state starts as an empty string, so this radio is not selected at first. When a user chooses it, the change handler stores `"standard"`. React then renders this radio as checked because its value matches the state. The other radios in the group compare false and remain unchecked.

For a controlled radio, `checked` must be paired with an `onChange` handler that updates the selected value. If `checked` never changes, the user cannot change the selection. Read `event.target.value` because a radio's value identifies which option was selected.

---

## Give one question one group name

Every radio that answers the same question needs the same `name`. Give each option a different `value` so the selected answer can be identified. Use a different `name` for a separate question. If unrelated questions share a name, the browser treats them as one group and selecting one can clear a selection in the other question.

For two independent questions, React state can also be separate:

```jsx
const [deliverySpeed, setDeliverySpeed] = useState("");
const [contactMethod, setContactMethod] = useState("");
```

The delivery radios share `name="deliverySpeed"` and update `deliverySpeed`. The contact radios share `name="contactMethod"` and update `contactMethod`. Each group can have its own selected answer.

---

## Build a workshop time selector

Create or replace `src/App.jsx` with this complete example:

```jsx
import { useState } from "react";

const sessions = [
  { id: "morning", label: "Morning session", time: "9:30 AM" },
  { id: "afternoon", label: "Afternoon session", time: "1:30 PM" },
  { id: "evening", label: "Evening session", time: "5:30 PM" },
];

export default function App() {
  const [selectedSession, setSelectedSession] = useState("");
  const [savedSession, setSavedSession] = useState(null);

  function handleSessionChange(event) {
    setSelectedSession(event.target.value);
    setSavedSession(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const sessionId = formData.get("session");
    setSavedSession(sessionId);
  }

  const currentSession = sessions.find(
    (session) => session.id === selectedSession
  );

  return (
    <main>
      <h1>Choose a workshop time</h1>
      <p>Select the session that works best for you.</p>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Available sessions</legend>

          {sessions.map((session, index) => {
            const inputId = `session-${session.id}`;

            return (
              <div key={session.id}>
                <input
                  id={inputId}
                  type="radio"
                  name="session"
                  value={session.id}
                  checked={selectedSession === session.id}
                  onChange={handleSessionChange}
                  required={index === 0}
                />
                <label htmlFor={inputId}>
                  {session.label} at {session.time}
                </label>
              </div>
            );
          })}
        </fieldset>

        <button type="submit">Save session</button>
      </form>

      <section aria-live="polite">
        <h2>Your selection</h2>
        <p>
          {currentSession
            ? `${currentSession.label} at ${currentSession.time}`
            : "No session selected yet."}
        </p>

        {savedSession && currentSession && (
          <p>
            Your choice of {currentSession.label.toLowerCase()} was saved in
            this page.
          </p>
        )}
      </section>
    </main>
  );
}
```

The `sessions` array keeps each option's stable ID, visible label, and time together. The `id` is used for React's list key and to connect an input to its label. The `value` is the option that React stores and the form submits. It is separate from the wording shown to the visitor.

All three radios use `name="session"`, so the browser treats them as one group. Their `checked` props compare each ID with `selectedSession`. The first radio has `required`; because the other radios share its name, the browser requires one selection from the group. The browser checks this before it fires the form's `onSubmit` handler.

`FormData.get("session")` reads the selected radio's value. The page then shows a local confirmation. This demonstrates a browser-side form only; saving a booking for real needs a server or another storage destination.

Run the app and choose a time. The selection summary should update immediately. Submit the form to see the local confirmation. Reload and try submitting without choosing; the browser should ask you to select a session. Choose another time and confirm that only one radio remains selected.

---

## Understand radio form values

When a form is submitted, a checked radio with a `name` contributes one entry whose value comes from its `value` attribute. An unchecked radio contributes nothing. If no radio in an optional group is selected, the group is omitted from the form data. If the group is required, the browser blocks submission until one option is selected.

Always set a useful `value`. Without one, the submitted value defaults to the generic string `"on"`, which does not tell the receiving code which option the person chose. In the example, `FormData.get("session")` returns one session ID because only one radio in that named group can be checked.

The React state and the submitted form value describe the same choice in two contexts: `selectedSession` drives the interface, while `name` and `value` define the form entry.

---

## Start with no selection or a meaningful default

An empty string is useful when the user should actively choose an answer. In that case, initialize state to `""` and use `required` when the answer is necessary.

If there is a genuinely sensible default, initialize state with that option's value instead:

```jsx
const [selectedSession, setSelectedSession] = useState("morning");
```

The radio whose value is `"morning"` will be checked on the first render. Avoid selecting an option simply to make the form look complete if the choice has real consequences, such as a paid plan or a delivery fee.

If the question is optional but the visitor needs a way to explicitly say that no preference applies, add a radio option such as `value="no-preference"`. A selected radio cannot be turned off by clicking it again. If the group is optional, it may also remain unanswered, but that is different from a submitted "no preference" answer.

---

## Common mistakes

| Symptom | Cause | Fix |
| --- | --- | --- |
| Choosing an option in one question clears an option in another. | The two questions use the same `name`. | Give each independent radio group a distinct name. |
| The circle appears selected but the wrong answer is stored. | Several options share the same `value`, or the handler reads the wrong field. | Give every option in the group a distinct value and update state from `event.target.value`. |
| The radio cannot be changed. | It has a fixed `checked` prop without a state update. | Add an `onChange` handler that stores the selected value. |
| The form includes only a generic `on` value. | A checked radio has no explicit `value`. | Set a meaningful value on each radio. |
| A user can submit without answering a required question. | No radio in that group has `required`. | Add `required` to at least one radio in the group. |
| Users have trouble knowing what a group means. | Options are not labeled or the group has no heading. | Connect every radio to a label and group the options with `fieldset` and `legend`. |

---

## Practice

1. Add a `weekend` session with a unique ID, label, and time. Select and submit it, then verify that the summary shows the new session.
2. Add a second group for attendance format with `in-person` and `online` options. Give it a different `name` and its own state variable. Check that selecting a format does not clear the selected time.
3. Change the initial session to `"morning"`. Predict which radio starts selected, run the app, and compare the result.
4. Add a `No preference` radio option to the attendance format group. Select it and verify that its explicit ID appears in the selection summary.

You are ready to continue when each group allows exactly one selection, independent groups keep separate answers, and form submission reports the selected option's explicit value.

---

## Quick self-check

1. What makes several radios part of the same group?
2. What should a controlled radio's `checked` prop compare?
3. What value should the change handler store?
4. How can a form require a choice from a radio group?
5. How can an optional group represent an explicit "no preference" answer?

**Answers:** Radios that answer the same question share a `name`. Compare each option's value with the selected-value state. Store `event.target.value`. Add `required` to at least one radio in the group. Add a radio option with a distinct value such as `"no-preference"`.

---

## Summary

- Use radios when a person must choose one option from a set; use checkboxes for independent choices.
- Give radios in one group the same `name` and each option a distinct `value`.
- Keep the selected option in a string state variable, set `checked` by comparing values, and update from `event.target.value`.
- Connect each input to a visible label and group related choices with `fieldset` and `legend`.
- Put `required` on at least one radio when the group must have an answer.
- Give optional questions a clear "no preference" option when that is a meaningful answer.

You can now use radio groups for single-choice questions and keep each answer controlled by React. The example confirms the choice locally; a real booking flow must send it to a service that can validate and store the request.

<hr>

<a href="031-react-checkboxes.md"><img align="left" src="nav/previous-react-checkboxes.svg" alt="&#8592; Previous: React checkboxes"></a>
<a href="033-react-portals.md"><img align="right" src="nav/next-react-portals.svg" alt="Next: React portals &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
