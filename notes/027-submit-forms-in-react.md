# 027 - Submit Forms in React

**Course section:** Handling browser interactions<br>
**Prerequisites:** HTML forms, function components, state, and event handlers. See [React forms](026-react-forms.md) and [handling events in React](025-handling-events-in-react.md).<br>
**Core idea:** Handle a form's `onSubmit` event to decide what the app should do with the entered values. Prevent the browser's default navigation only when the React app will handle the submission on the current page.

<hr>

<a href="026-react-forms.md"><img align="left" src="nav/previous-react-form-submit.svg" alt="&#8592; Previous: React forms"></a>
<a href="028-react-textareas.md"><img align="right" src="nav/next-react-textareas.svg" alt="Next: React textareas &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Submitting a form is the point where collected values become an action: a search runs, a message is sent, or a booking is requested. A form should work when the person clicks its submit button and when they press Enter in a field. This chapter builds a small workshop search and follows the submit event from browser validation to visible results.

---

## What you will learn

- Handle submission on the `<form>` with `onSubmit`.
- Understand what causes the browser to reload or navigate after a submit.
- Read named form values with `FormData`.
- Normalize and check submitted values before using them.
- Show useful results, no-match feedback, and validation errors.
- Know when to let the browser submit a form normally.

---

## Choose the submission behavior

An HTML form has a default submit behavior. The browser validates supported controls, then sends successful field values to the form's target URL. That submission can navigate to a new page or reload the current one.

For an interaction handled inside a React page, attach `onSubmit` to the form and call `event.preventDefault()` in its handler. The handler can then read the values and update React state. This only stops the browser's default navigation; it does not store or send data by itself.

Use `onSubmit` on the form instead of only `onClick` on its button. The submit event covers activating the submit button and pressing Enter in a suitable field. It also gives the browser a chance to run native validation before your handler processes the form.

---

## Build a form that searches a local catalog

Replace `src/App.jsx` with this complete example:

```jsx
import { useState } from "react";

const workshops = [
  { id: "wood-basics", name: "Woodworking basics", duration: "2 hours" },
  { id: "bike-repair", name: "Bicycle repair", duration: "90 minutes" },
  { id: "wood-finishing", name: "Wood finishing", duration: "1 hour" },
];

export default function App() {
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const rawQuery = formData.get("query");
    const query = typeof rawQuery === "string" ? rawQuery.trim() : "";

    if (!query) {
      setError("Enter a word or phrase to search for.");
      setHasSearched(false);
      return;
    }

    setError("");
    setSubmittedQuery(query);
    setHasSearched(true);
  }

  const matchingWorkshops = workshops.filter((workshop) =>
    workshop.name.toLowerCase().includes(submittedQuery.toLowerCase())
  );

  return (
    <main>
      <h1>Find a workshop</h1>
      <p>Search by a word in the workshop name.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="workshop-query">Workshop name</label>
        <input
          id="workshop-query"
          name="query"
          type="search"
          required
        />
        <button type="submit">Search</button>
      </form>

      {error && <p role="alert">{error}</p>}

      {hasSearched && (
        <section aria-live="polite">
          <h2>Results for "{submittedQuery}"</h2>
          {matchingWorkshops.length > 0 ? (
            <ul>
              {matchingWorkshops.map((workshop) => (
                <li key={workshop.id}>
                  {workshop.name} - {workshop.duration}
                </li>
              ))}
            </ul>
          ) : (
            <p>No workshops match that search.</p>
          )}
        </section>
      )}
    </main>
  );
}
```

The example reads the field only after submission, so the search box is intentionally uncontrolled. Its `name="query"` lets `FormData` find the value. The query is trimmed so spaces at its edges do not affect the search, then saved in state. React filters the local data using the last submitted query and displays either matching workshops or a no-results message.

Run the app and try `wood`, `repair`, and `gardening`. The first two show matching workshops; the last shows the no-results message. Submit with the Search button and with Enter. Both should produce the same result without a page reload. The search box remains editable, but the results change only when you submit again.

---

## Follow the submit event

This handler receives the browser event for the form:

```jsx
function handleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  // Read and process the submitted values.
}
```

`event.currentTarget` is the form where `handleSubmit` is registered. `new FormData(form)` collects the enabled form controls that have a `name`. `formData.get("query")` reads the value for the field named `query`.

The submit handler first calls `preventDefault()` because this example handles the result in React. If the form should go to a real URL using normal browser navigation, give it an `action` and `method` and do not cancel its default submit. A client-side form needs an intentional destination too: update the page, call an API, or display a clear error. Preventing navigation alone does not complete a submission.

---

## Let the browser validate first

The browser checks constraints such as `required` and input types before it dispatches a successful submit event. If a required field is empty, the browser shows its own message and `handleSubmit` does not run. This is useful feedback without writing custom code for every empty field.

The browser's `required` check treats a field containing spaces as non-empty. The example trims the value in JavaScript and shows a custom error for that case. Use both kinds of checks for different jobs: native constraints cover common field rules, while application checks cover rules that belong to your feature.

Client-side validation helps people correct mistakes, but it does not prove that data is safe or valid. A real server must validate any values it receives. Values from a browser can be changed before they are sent.

---

## Understand the form data

`FormData` uses a control's `name`, not its `id` or visible label. The `id` connects the input to its label; the `name` identifies its submitted value. An enabled control without a name is not included in form data. Disabled controls are omitted too.

`FormData.get()` can return a string, a file, or `null` if the name is missing. The example checks `typeof rawQuery === "string"` before using string methods. This small check keeps the handler safe if the form changes later.

Use the query saved in state for the results instead of trying to keep a second copy of the field's value. That state represents the last submitted search. The input itself can continue to hold a new draft until the next submit. Separating draft input from submitted data is useful when someone should explicitly press Search before the results update.

---

## Choose how the browser or React handles submission

There are several valid ways to handle a form, and they have different behavior:

- Use a URL in the form's `action` when the browser should submit to a page or server endpoint. Set a suitable `method` and allow the browser's normal navigation.
- Use `onSubmit` when a client-side event handler should read values, update the current React screen, or call an API. Call `preventDefault()` to stop the browser navigation.
- In React 19, a function can also be passed as the form's `action`. React calls it with the form data and treats it as an Action. That is a separate pattern from a URL action and does not require a manual `onSubmit` handler for the same work.

This chapter uses `onSubmit` so you can see the submit event and choose what happens next. The local search filters data already in the browser; it does not contact a server.

---

## Common submission mistakes

| Mistake | What happens | Fix |
| --- | --- | --- |
| Putting all submission logic on the button's `onClick` | Pressing Enter in a field may not run the same logic | Handle `onSubmit` on the form |
| Calling the handler during render, such as `onSubmit={handleSubmit()}` | The function runs before the form is submitted | Pass it as `onSubmit={handleSubmit}` |
| Forgetting `preventDefault()` for client-side handling | The browser navigates or reloads after submission | Cancel the default action in the submit handler |
| Calling `preventDefault()` but taking no next step | The form appears to do nothing and sends no data | Update the screen or send the values to a real destination |
| Reading a value from `FormData` without a `name` attribute | The value is missing from the form data | Add a stable, meaningful `name` to the control |
| Expecting `onSubmit` to run for invalid required fields | The browser blocks submission first | Correct the invalid field or adjust its validation rule |
| Treating client-side checks as server validation | A modified request may still contain invalid data | Validate on the server before accepting or storing it |

---

## Practice

1. Search for `wood` and explain why both woodworking workshops appear.
2. Search for `painting` and verify that the no-results message appears instead of a blank section.
3. Submit with the button, then try pressing Enter from the search input. Confirm the same handler runs both times.
4. Enter only spaces. Explain why the browser allows the submit event to reach React and why trimming catches the value afterward.
5. Remove the input's `name`, submit a search, and inspect why `FormData` cannot find the query. Restore the name and retest.
6. Change the input to `value={query}` without adding controlled state and describe what happens when you type. Restore the uncontrolled version after the experiment.

You are done when valid searches show matching data, a search with no matches gives a clear message, whitespace gives an error, and none of these client-side actions reload the page.

---

## Quick self-check

1. Why is `onSubmit` placed on the form instead of only on the Search button?
2. What does `preventDefault()` stop, and what does it not do?
3. What attribute does `FormData` use to identify a field?
4. Why does the handler trim the query before searching?
5. Why can a required field containing only spaces still reach the React handler?
6. What is the difference between a form `action` URL and a function passed as an action in React 19?

**Answers:** The form submit event handles both button activation and Enter. `preventDefault()` stops the browser's normal submit navigation; it does not send or store values. `FormData` uses `name`. Trimming removes edge spaces so they do not affect validation or matching. Spaces are characters, so the browser's required check considers the field non-empty. A URL action uses browser form navigation, while a function action is handled by React as an Action and receives form data.

---

## Summary

- Handle client-side submissions with `onSubmit` on the form.
- Pressing Enter and activating the submit button both produce a submit event.
- Browser constraint validation runs before the submit handler for invalid controls.
- Call `preventDefault()` when React handles the current-page result, then actually process the data.
- Read named controls from `FormData` or use the state of controlled inputs.
- Normalize values before using them and show a result for both matches and no matches.
- Choose a URL action, an event handler, or a React form Action based on who should handle the submission.

You can now trace a form submission from browser validation through React's handler to useful on-screen feedback. For a real service, send the validated values to a server and validate them again there.

<hr>

<a href="026-react-forms.md"><img align="left" src="nav/previous-react-form-submit.svg" alt="&#8592; Previous: React forms"></a>
<a href="028-react-textareas.md"><img align="right" src="nav/next-react-textareas.svg" alt="Next: React textareas &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
