# 013 - Accessibility for React Interfaces

> **Level:** Beginner - **Section:** Common application features - **Prerequisites:** Chapters 002, 003, 004, 005, 008, and 012
>
> **Goal:** Build common React interfaces that work with keyboards, assistive technology, browser zoom, and different ways of interacting with a page.

## What you will learn

- How to use semantic HTML before adding ARIA attributes.
- How to give links, buttons, form controls, and images useful accessible names.
- How to make forms, validation errors, and changing status messages understandable.
- How to keep keyboard focus visible and in a sensible order.
- How to use a native dialog for a modal interaction.
- How to check an interface manually and use automated tools appropriately.

---

## 1. Accessibility is part of the normal UI

People use interfaces in different ways. Some navigate with a keyboard, use a screen reader, zoom text, reduce motion, or interact through voice input. A useful interface gives these users the same information and actions as other users.

React does not replace HTML semantics. The browser and assistive technology understand elements such as headings, buttons, links, labels, lists, and landmarks. Start with the correct HTML element, then add an ARIA attribute only when native HTML does not express the needed name, state, or relationship.

ARIA adds meaning; it does not add behavior. Giving a div role="button" does not make it respond to Enter and Space, receive focus, or behave like a real button. Prefer native elements and their built-in keyboard behavior.

Accessibility is broader than screen readers. Check keyboard access, visible focus, zoom, text contrast, responsive behavior, and reduced motion as part of ordinary development. Chapter 012 covers responsive styling and reduced-motion CSS.

---

## 2. Use semantic elements and a clear page structure

Use headings to describe the content hierarchy, landmarks to identify major page regions, and the native link or button for the action:

~~~jsx
export default function HelpPage({ onContactSupport }) {
  return (
    <>
      <header>
        <a href="/">Acme home</a>
        <nav aria-label="Primary navigation">
          <a href="/products">Products</a>
          <a href="/help">Help</a>
        </nav>
      </header>

      <main>
        <h1>Help center</h1>
        <section aria-labelledby="account-heading">
          <h2 id="account-heading">Account help</h2>
          <p>Find answers about signing in and managing your account.</p>
          <a href="/help/account">Read account help</a>
          <button type="button" onClick={onContactSupport}>
            Contact support
          </button>
        </section>
      </main>

      <footer>© Acme</footer>
    </>
  );
}
~~~

A link takes the user somewhere. A button performs an action. Do not use a link with href="#" as a button, or a clickable div in place of a button.

Use a meaningful heading order. A page normally has a main heading followed by section headings; do not choose heading levels only because their default font sizes look right. Use CSS to style a heading without changing its structural level.

Landmarks help people move between major regions. Use header, nav, main, and footer where they describe the page. If a page has more than one nav, give each a distinct accessible label. A section that needs its own name can reference its visible heading with aria-labelledby.

Use lists for groups of related items and tables for tabular data. Avoid adding ARIA roles that repeat the native element's existing semantics.

Give the document a useful title and set the page language in the HTML shell, for example with title and lang="en" on the html element. For a multi-page React app, update the title when navigation changes using the router or framework's supported metadata feature.

---

## 3. Give controls and images meaningful names

Every interactive control needs a name that communicates its purpose. Visible text usually supplies the clearest name:

~~~jsx
<button type="button" onClick={saveDraft}>
  Save draft
</button>
~~~

An icon-only control still needs a name. Keep the icon out of the accessibility tree when its meaning is already provided by the button label:

~~~jsx
<button type="button" aria-label="Close dialog" onClick={closeDialog}>
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
</button>
~~~

If a button has visible text, do not replace its name with a different aria-label. That can make the spoken name differ from the words visible on screen. Use aria-label when an icon-only control has no visible text, and make the label describe the action.

Choose image alternative text by the image's purpose:

- For an informative image, describe the information the image adds to the page.
- For a decorative image that adds no information, use alt="" so assistive technology can skip it.
- For an image inside a link or button, describe the link destination or action if the surrounding text does not already name it.
- For a chart or complex diagram, provide the essential information in nearby text as well as an appropriate short alternative.

~~~jsx
<img src="/team-at-work.webp" alt="The support team reviewing customer questions" />
<img src="/soft-blue-divider.svg" alt="" />
~~~

Avoid filenames, redundant phrases such as "image of," and long descriptions that repeat adjacent text. Alternative text should add the information a person would otherwise miss.

---

## 4. Label form controls and explain errors

Use a visible label for each input. In React, the label's htmlFor value must match the input id. useId can create a unique id when a reusable field component is rendered more than once:

~~~jsx
import { useId } from "react";

export default function EmailField({ error }) {
  const id = useId();
  const hintId = id + "-hint";
  const errorId = id + "-error";
  const describedBy = error
    ? hintId + " " + errorId
    : hintId;

  return (
    <div>
      <label htmlFor={id}>Email address</label>
      <p id={hintId}>We will use this address for your account.</p>
      <input
        id={id}
        name="email"
        type="email"
        autoComplete="email"
        required
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
      />
      {error && <p id={errorId}>{error}</p>}
    </div>
  );
}
~~~

The label names the field. The hint and error are connected through aria-describedby, so the person receives the relevant instructions when they reach the input. aria-invalid communicates that the current value does not pass validation.

Use native input types and attributes where they fit, such as type="email", required, min, max, and autoComplete. Native browser behavior helps users and can provide appropriate mobile keyboards. Still explain validation errors in text. A red border alone does not tell someone what is wrong or how to fix it.

For a group of related controls, use fieldset and legend:

~~~jsx
<fieldset>
  <legend>Choose a delivery speed</legend>
  <label>
    <input type="radio" name="delivery" value="standard" />
    Standard
  </label>
  <label>
    <input type="radio" name="delivery" value="express" />
    Express
  </label>
</fieldset>
~~~

For a form with several invalid fields, show a summary near the start of the form and link each problem to its field. Keep the inline error beside its input. When validation happens after submit, consider moving focus to the summary or first invalid field so keyboard users are not left guessing. Do not move focus on every keystroke.

Do not use placeholder text as the only label. A placeholder disappears when someone types and may be difficult to read.

---

## 5. Make keyboard use predictable

Every action available with a pointer should also be available with a keyboard. Native links and buttons already support normal keyboard interaction:

- Tab moves forward through interactive controls.
- Shift+Tab moves backward.
- Enter activates a link or focused button.
- Space activates a focused button and toggles native checkboxes.
- Arrow keys are used by some native control groups, such as radio buttons.
- Escape closes many native dialogs and popovers.

Keep the DOM order aligned with the visual and reading order. Use CSS for layout rather than rearranging focus with positive tabindex values. Avoid tabindex values greater than zero; they create a custom tab order that is difficult to maintain. Use tabindex="0" only when a custom focusable region is truly needed, and tabindex="-1" when an element should receive programmatic focus but not be added to normal Tab navigation.

Do not create custom keyboard behavior for a native button or input. If a custom widget is unavoidable, it must implement the expected focus, keyboard, and state behavior for that widget. For common complex widgets, choose a well-maintained accessible component or follow the WAI-ARIA Authoring Practices pattern.

Give keyboard focus a visible style. Do not remove the browser outline without a clear replacement:

~~~css
:focus-visible {
  outline: 3px solid #1769d2;
  outline-offset: 3px;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
~~~

Test the page with Tab and Shift+Tab. Check that focus never disappears behind a sticky header, is not trapped on the page, and moves to a sensible place after an action.

---

## 6. Announce important status changes

When React updates part of the page, a screen reader may not know that anything changed unless the update is exposed appropriately. Use a status region for a short, non-urgent message such as a save result:

~~~jsx
function SaveStatus({ saving, saved, onSave }) {
  return (
    <div>
      <button type="button" disabled={saving} onClick={onSave}>
        {saving ? "Saving..." : "Save"}
      </button>
      <p role="status">
        {saving ? "Saving your changes." : saved ? "Changes saved." : ""}
      </p>
    </div>
  );
}
~~~

The status role politely announces updates without moving focus. Use role="alert" for an important error that needs immediate attention, not for routine confirmations. Do not announce every keystroke or render a live region around a large section that changes frequently.

For asynchronous actions, show what is happening and what happened. A disabled button can prevent duplicate submissions, but it should have a clear label while work is in progress, and the result should remain visible. If a region is temporarily loading, aria-busy="true" can identify that state:

~~~jsx
function SearchResults({ loading, items }) {
  return (
    <section aria-busy={loading}>
      <h2>Search results</h2>
      {loading ? (
        <p role="status">Loading results...</p>
      ) : (
        <ul>
          {items.map((item) => <li key={item.id}>{item.name}</li>)}
        </ul>
      )}
    </section>
  );
}
~~~

Do not rely on a spinner, color change, or disappearing button label as the only feedback.

---

## 7. Use a native dialog for a modal interaction

A modal dialog must give focus to its content, keep keyboard navigation within the open dialog, and let the user close it. Prefer the browser's native dialog element to a hand-built div overlay:

~~~jsx
import { useId, useRef } from "react";

export default function DeleteProjectDialog({ onConfirm }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  function confirmDelete() {
    dialogRef.current?.close();
    onConfirm();
  }

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()}>
        Delete project
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <h2 id={titleId}>Delete this project?</h2>
        <p id={descriptionId}>
          This action cannot be undone.
        </p>
        <button
          type="button"
          autoFocus
          onClick={() => dialogRef.current?.close()}
        >
          Cancel
        </button>
        <button type="button" onClick={confirmDelete}>
          Delete project
        </button>
      </dialog>
    </>
  );
}
~~~

showModal opens the dialog modally. The heading names the dialog, the description explains the consequence, and Cancel receives the initial focus because deletion is destructive. The browser handles modal focus behavior and Escape for a native dialog. When the dialog closes, focus should return to the control that opened it; verify this in the browsers you support.

The example leaves the actual deletion to onConfirm. If a dialog needs behavior beyond a native dialog, such as a custom focus strategy, use a well-tested accessible dialog implementation rather than adding ARIA attributes to a generic div and assuming they provide keyboard behavior.

---

## 8. Do not rely on color, shape, or motion alone

Color can reinforce meaning, but it should not be the only way to tell success from failure. Pair an error color with text and, when useful, an icon or label:

~~~jsx
<p className={styles.error}>
  <strong>Error:</strong> Enter a valid email address.
</p>
~~~

Check that text and controls remain distinguishable against their backgrounds. Do not encode information only in a chart's colors; use labels, patterns, or a nearby data table. Let browser zoom enlarge text without clipping it, and make interactive targets comfortable to operate on touch screens.

Avoid flashing content and unnecessary motion. Respect prefers-reduced-motion in CSS, as shown in Chapter 012. Captions and transcripts are needed when an interface includes meaningful prerecorded audio or video.

---

## 9. Check the interface while building it

Accessibility tools help find problems, but automated checks cannot decide whether a label is useful, whether an interaction makes sense, or whether a keyboard flow is comfortable. Combine manual checks with automated checks:

1. Navigate the page with only Tab, Shift+Tab, Enter, Space, and Escape.
2. Confirm the focus indicator is visible and follows a sensible order.
3. Check headings and landmarks in the browser's accessibility tree or screen reader.
4. Verify every form control has a useful visible label and any error is connected to its field.
5. Zoom in and test narrow and wide layouts. Check for clipped text and hidden controls.
6. Check color contrast and confirm that color is not the only signal.
7. Run an automated accessibility checker, then manually review its findings and the parts it cannot judge.
8. Test the most important user flow with a screen reader when possible.

Automated tools can catch some missing names, invalid attributes, and contrast problems. They do not prove that the page is accessible. Human review and testing with users remain important.

Common mistakes:

- Using a clickable div instead of a button or link.
- Adding aria-label to replace visible text with a different name.
- Treating ARIA as a way to add keyboard behavior to a generic element.
- Leaving an input without a persistent label.
- Showing validation only through color or a generic alert.
- Removing the focus outline without replacement.
- Using positive tabindex values to force a focus order.
- Making a custom modal without handling focus, Escape, and closing.
- Assuming a passing automated scan means no one will encounter an access barrier.

---

## Practice: make a sign-in form usable without a mouse

Build a sign-in form with email and password fields, a submit button, an inline validation error, and a success or failure status.

Requirements:

- Give each field a visible label and a suitable autocomplete value.
- Connect field hints and errors to the corresponding input.
- Use native form controls and required/type attributes where appropriate.
- Make every action reachable by keyboard and provide a visible focus style.
- Announce submission status without moving focus for routine messages.
- Test the form at browser zoom and in a narrow viewport.

## Quick check

1. What should you use for an action, a link or a button? **A button.**
2. Does role="button" make a div keyboard operable? **No. ARIA communicates semantics; it does not add behavior.**
3. How do you connect a React label to an input? **Set the label's htmlFor to the input's id.**
4. What should a decorative image use for alt text? **An empty string, alt="".**
5. What should a routine save confirmation use? **A concise status region such as role="status".**
6. Can an automated scan prove a page is accessible? **No. Combine tools with keyboard and human review.**

## Key points

- Prefer native semantic HTML. Add ARIA only to express names, states, or relationships that HTML does not already provide.
- Give every control a clear name, every input a label, and every meaningful image an appropriate text alternative.
- Keep keyboard navigation, focus, and form feedback understandable.
- Use React state to render accessible states instead of mutating the DOM manually.
- Prefer native elements such as dialog and use tested accessible components for complex interactions.
- Test manually and automatically throughout development. A clean scan is not proof of accessibility.

## Official references

- [React: useId](https://react.dev/reference/react/useId)
- [React: Common DOM component props and events](https://react.dev/reference/react-dom/components/common)
- [W3C WAI: Labeling form controls](https://www.w3.org/WAI/tutorials/forms/labels/)
- [W3C WAI: Images tutorial](https://www.w3.org/WAI/tutorials/images/)
- [W3C WAI-ARIA Authoring Practices: Modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [W3C WAI: Evaluating web accessibility](https://www.w3.org/WAI/test-evaluate/)
