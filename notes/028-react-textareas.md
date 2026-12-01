# 028 - React Textareas

**Course section:** Handling browser interactions<br>
**Prerequisites:** JSX, function components, `useState`, and form submission. See [React forms](026-react-forms.md) and [submit forms in React](027-submit-forms-in-react.md).<br>
**Core idea:** A controlled `<textarea>` displays a string from React state. Update that state from `onChange` so typed text stays visible and the component can respond to it.

<hr>

<a href="027-submit-forms-in-react.md"><img align="left" src="nav/previous-submit-forms.svg" alt="&#8592; Previous: Submit forms in React"></a>
<a href="029-select-fields-in-react.md"><img align="right" src="nav/next-react-selects.svg" alt="Next: Select fields in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A textarea is useful when people need to write more than one line, such as a comment, description, or message. This chapter builds a small workshop update form with a controlled textarea, a character counter, basic validation, and a saved preview.

---

## What you will learn

- Explain how a textarea differs from a one-line text input.
- Control its text with `value`, state, and `onChange`.
- Choose between `value` and `defaultValue` for the behavior you need.
- Add a label, a useful `name`, and a character limit.
- Show a live character count and save a trimmed message.
- Diagnose common problems such as a read-only field or a cursor that jumps.

---

## How a textarea holds text

An `<input type="text">` is designed for a single line. A `<textarea>` is for text that may contain line breaks. The browser lets people resize a textarea by default, and the `rows` prop sets its starting height.

In HTML, initial textarea text is written between the opening and closing tags. In React, use `defaultValue` for an initial value or `value` for a value controlled by the component. Do not put text between the JSX `<textarea>` tags.

```jsx
<textarea defaultValue="An initial note" rows={4} />
```

The example above is uncontrolled: the browser keeps the current editing value after React supplies its initial text. Use it when React does not need to read or respond to every edit. This chapter uses a controlled textarea because the page needs to update a character count while the user types.

---

## Control the textarea with state

For a controlled textarea, React state is the current text. `value` displays that state, and `onChange` copies the latest text from the browser back into state. The initial state should be a string, usually `""` for an empty field.

```jsx
import { useState } from "react";

export default function MessageField() {
  const [message, setMessage] = useState("");

  return (
    <label>
      Your message
      <textarea
        name="message"
        rows={4}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
    </label>
  );
}
```

The update in `onChange` needs to happen directly from `event.target.value`. React re-renders with the new state after each edit. If you render `value={message}` but never update `message`, React keeps putting the old value back and the field feels read-only.

Keep the controlled value a string for the field's whole lifetime. Start with `useState("")`, rather than `undefined` or `null`, so it does not switch between uncontrolled and controlled behavior.

---

## Build a workshop update form

Replace `src/App.jsx` with this complete example:

```jsx
import { useState } from "react";

const maximumLength = 300;

export default function App() {
  const [message, setMessage] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [error, setError] = useState("");

  const remainingCharacters = maximumLength - message.length;

  function handleSubmit(event) {
    event.preventDefault();

    const cleanedMessage = message.trim();

    if (!cleanedMessage) {
      setError("Write a message before saving your update.");
      setSavedMessage("");
      return;
    }

    setError("");
    setMessage(cleanedMessage);
    setSavedMessage(cleanedMessage);
  }

  function handleClear() {
    setMessage("");
    setSavedMessage("");
    setError("");
  }

  return (
    <main>
      <h1>Share a workshop update</h1>
      <p>Write a short update for the people attending your workshop.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="workshop-update">Your update</label>
        <textarea
          id="workshop-update"
          name="update"
          rows={6}
          maxLength={maximumLength}
          required
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setError("");
          }}
          aria-describedby="update-help update-count"
          placeholder="Share what people should know..."
        />

        <p id="update-help">
          Keep the update under {maximumLength} characters.
        </p>
        <p id="update-count">
          {remainingCharacters} characters remaining
        </p>

        {error && <p role="alert">{error}</p>}

        <button type="submit">Save update</button>
        <button type="button" onClick={handleClear}>
          Clear
        </button>
      </form>

      <section aria-live="polite">
        <h2>Saved update</h2>
        {savedMessage ? (
          <p>{savedMessage}</p>
        ) : (
          <p>Your saved update will appear here.</p>
        )}
      </section>
    </main>
  );
}
```

The label's `htmlFor` matches the textarea's `id`, so clicking the label focuses the field and assistive technology can announce its name. The `name` identifies the field in native form data. `rows` controls its initial height, while `maxLength` asks the browser to stop accepting text after the limit.

As you type, `onChange` updates `message` and React recalculates the remaining count. On submission, the handler prevents a page reload, trims whitespace at the edges, and saves the cleaned value for the preview. The `required` attribute blocks a truly empty field before the handler runs. It does not treat spaces as empty, so the handler checks the trimmed value too.

Run the app and try typing a message, reaching the character limit, saving the message, and clearing the form. The preview changes only after Save update is pressed. A whitespace-only message shows an error, and neither button unexpectedly submits the form.

---

## Choose `value` or `defaultValue`

Both props can put text in a textarea, but they describe different ownership:

| Prop | What it means | Use it when |
| --- | --- | --- |
| `value` | React supplies the current text on every render. | The page needs to react to edits, validate while typing, or show a live count. |
| `defaultValue` | React supplies only the starting text; the browser then keeps the edited value. | You need initial text but do not need to track each edit in React. |

Choose one approach for a textarea. Do not pass both props, and do not switch from `defaultValue` to `value` after the field has mounted. If you use `value`, provide an `onChange` handler that updates its state immediately. If the text should be fixed, use `readOnly` to make that intention clear.

---

## Use labels and limits well

Give every textarea an accessible label. Wrapping the textarea in a `<label>` is another valid option. Placeholder text can show an example, but it disappears as soon as someone starts typing, so it should not be the only label.

Use `maxLength` when a field has a real product limit, such as a short status update. The counter in the example subtracts JavaScript's `message.length` from that limit. JavaScript counts UTF-16 code units, so some emoji count as two units. For a typical short form this matches the browser's `maxLength` behavior; it is not a count of words or visual symbols.

The browser provides useful client-side feedback, but client-side limits are not security checks. If an app sends the message to a server, the server must validate the maximum length and any other rules again.

---

## Common textarea mistakes

| Mistake | What happens | Fix |
| --- | --- | --- |
| Putting initial text between `<textarea>` tags | React does not use textarea children as its value. | Use `defaultValue` or a controlled `value`. |
| Passing `value` without updating it in `onChange` | The field appears locked or the typed character disappears. | Store `event.target.value` in state immediately. |
| Starting with `undefined` and later passing a string | The field changes from uncontrolled to controlled. | Initialize state with an empty string. |
| Trimming or changing case on every keystroke | The caret can move unexpectedly while editing. | Keep the exact typed value in state; normalize on submit. |
| Using a placeholder instead of a label | The field has no persistent accessible name. | Add a visible `<label>` associated by nesting or matching `htmlFor` and `id`. |
| Leaving out `name` when using native form submission | The textarea value has no key in submitted form data. | Add a meaningful `name` attribute. |

---

## Practice

1. Change the initial text to an empty string and confirm the textarea starts blank.
2. Change `rows` from `6` to `3`, then to `8`. Notice that this changes the starting height without limiting how much text can be entered.
3. Change the maximum length to `120` and update the helper text. Confirm that the counter reaches zero and the browser prevents additional input.
4. Save a message with spaces at its beginning and end. Confirm the preview contains the trimmed text.
5. Temporarily remove `onChange`. Explain why the textarea stops accepting visible edits, then restore the handler.
6. Replace the controlled props with `defaultValue="Bring your safety glasses"` and remove the state-dependent counter. Confirm the browser keeps edits without React tracking every keystroke.

You are ready to move on when the controlled field accepts edits, the count changes as you type, empty content cannot be saved, and the saved preview shows the cleaned message.

---

## Quick self-check

1. What does `value` do for a controlled textarea?
2. Why must `onChange` update the state that supplies `value`?
3. When is `defaultValue` a better fit?
4. What is the difference between `rows` and `maxLength`?
5. Why does the example trim on submit instead of on every keystroke?

**Answers:** `value` supplies the textarea's current text from React. `onChange` must keep that state synchronized with typing or React restores the previous value. `defaultValue` sets starting text when React does not need to track each edit. `rows` sets the initial visible height, while `maxLength` limits input length. Trimming on submit preserves the exact text and caret position while someone edits.

---

## Summary

- Use a textarea for editable multiline text and set its initial height with `rows`.
- Use `value` with string state and an `onChange` handler when React needs the current text.
- Use `defaultValue` when only an initial uncontrolled value is needed.
- Provide a persistent label, a useful `name`, and appropriate browser constraints.
- Keep typed text unchanged during editing and normalize it when the user submits.
- Validate data again on the server if the form sends it to a service.

You can now build a multiline field that stays in sync with React and gives clear feedback while someone writes. The saved preview is local to this example; a real app can send validated text to its backend.

<hr>

<a href="027-submit-forms-in-react.md"><img align="left" src="nav/previous-submit-forms.svg" alt="&#8592; Previous: Submit forms in React"></a>
<a href="029-select-fields-in-react.md"><img align="right" src="nav/next-react-selects.svg" alt="Next: Select fields in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
