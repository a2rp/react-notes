# 031 - Accessible Validation Messages and Error Summaries

> **Level:** Intermediate - **Stage:** Events and forms - **Prerequisites:** Topics 028-030
>
> **Core idea:** A validation error is useful only when people can discover what failed, identify the affected control, understand how to fix it, and return to that control without losing their work. In React, render the error as text, connect it to its field with stable IDs, and make the result of submission easy to find with a focused summary or a carefully chosen live announcement.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain what makes a form error perceivable and actionable for different users.
- Write concise validation text that identifies the field and suggests a correction.
- Keep a visible label and useful instructions available when an error appears.
- Connect hints and errors to controls with `aria-describedby` and stable IDs.
- Set `aria-invalid` only when a field is known to be invalid.
- Show an inline error without relying on color, an icon, or position alone.
- Build an error summary with links to invalid fields.
- Choose between focusing the summary, focusing the first invalid field, and announcing a live region.
- Decide when native browser validation is sufficient and when custom feedback is needed.
- Keep errors synchronized with React state and clear or replace them at an intentional point.
- Present server-side field errors and form-level failures accessibly.
- Test a form with a keyboard, assistive technology, browser zoom, and automated checks.

---

## 1. Validation is part of the interaction

Validation is not complete when code can detect a bad value. The form must also communicate the problem in a way that a person can perceive and act on. A useful error experience answers four questions:

1. **Did something go wrong?** Make the failed submission or invalid field apparent.
2. **Where is the problem?** Name the control, not just the rule.
3. **What is wrong?** State the mismatch, missing value, or unacceptable choice in text.
4. **What can I do next?** Give a short correction or format example when the rule is known.

For example, `Invalid input` does not name a control or explain what to change. `Email address: enter an address such as name@example.com.` identifies the field and offers a useful correction. Do not imply that every address must fit a hand-written expression that the application does not actually support.

An error should be available to someone who uses a screen reader, keyboard, magnification, voice control, or a small screen. Do not communicate invalidity only with a red border, an icon, a tooltip, a brief toast, or a message that disappears before the user can read it. Use text and programmatic relationships. Color and icons may reinforce the text, but they cannot replace it.

WCAG 2.2 Success Criterion 3.3.1 requires an automatically detected input error to identify the affected item and describe the error in text. Success Criterion 3.3.3 says to provide a correction suggestion when one is known and doing so does not undermine security or the purpose of the task. These are related but distinct requirements; a good message often satisfies both. See the [W3C explanation of Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification/) and [Error Suggestion](https://www.w3.org/WAI/WCAG21/Understanding/error-suggestion.html).

This chapter builds on the browser constraints and submit flow in [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md). It focuses on communication, focus, and state after validation finds a problem.

---

## 2. The complete feedback path

A reliable validation flow has several related pieces. Consider each part rather than treating an error string as the whole solution.

### Before an error happens

- Give each control a visible, persistent label.
- Explain required fields and unusual formats before the user enters a value.
- Use appropriate native controls and constraints, such as `type="email"`, `required`, `min`, `max`, or a fieldset for a related choice group.
- Avoid surprising rules that appear only after submit when they can be explained earlier.

### When an error is detected

- Preserve the user's entered values.
- Identify the affected field or form in text.
- Associate a field message with its control.
- Set an invalid state in a way assistive technology can inspect.
- Make a newly rendered summary or status easy to find.

### While the user fixes it

- Keep the error message readable and available long enough to use.
- Do not move focus on every keystroke.
- Do not announce every character change as a new alert.
- Clear or update a message when its condition changes, using a predictable validation policy.
- Do not silently clear an error while leaving a contradictory invalid state behind.

### After correction or submission

- Re-check the affected rule.
- Remove `aria-invalid` and the stale error relationship when the control is valid.
- Keep unrelated errors visible.
- Report success or a remaining server error with suitable semantics.
- Validate again on the server. Client-side validation improves feedback but can be bypassed.

These behaviors should be designed together. For example, a summary can say that two fields need attention while each control has a local description. The summary helps a user locate the problems; the field descriptions explain them in context.

---

## 3. Start with labels, instructions, and required state

An error message cannot compensate for a control that never had a clear name. Use a native `<label>` for every input, select, textarea, and button-like form control that needs one.

~~~jsx
<label htmlFor="account-email">Email address</label>
<input id="account-email" name="email" type="email" autoComplete="email" />
~~~

The `htmlFor` value must match the control's `id`. Wrapping a control in its label is another valid pattern:

~~~jsx
<label>
  Email address
  <input name="email" type="email" autoComplete="email" />
</label>
~~~

Labels should describe the purpose of a field. Do not use a placeholder as the only label. Placeholder text disappears when a value is entered, can have insufficient contrast, and does not replace the label relationship.

### Explain required fields

Use the HTML `required` attribute to express an actual requirement to the browser and accessibility APIs. Also communicate the requirement in visible text or in a clear form-level instruction. An asterisk by itself is not self-explanatory; if a visual convention uses it, explain the convention near the form.

~~~jsx
<p>Fields marked required must be completed.</p>

<label htmlFor="display-name">
  Display name <span>(required)</span>
</label>
<input id="display-name" name="displayName" required />
~~~

For native HTML controls, `aria-required="true"` is generally unnecessary when `required` already provides the semantic. `aria-required` communicates state to assistive technologies but does not enforce the constraint. Do not use it as a substitute for validation.

### Explain formats and constraints before entry

If a rule is not obvious, place instructions near the field and associate them with the input. Useful instructions describe the allowed value, not internal implementation details.

~~~jsx
<label htmlFor="postal-code">Postal code</label>
<input
  id="postal-code"
  name="postalCode"
  autoComplete="postal-code"
  aria-describedby="postal-code-help"
/>
<p id="postal-code-help">Enter the code used for your delivery address.</p>
~~~

Avoid making users infer the country, unit, date order, accepted punctuation, or whether spaces are permitted. Accept reasonable variations when the application can normalize them safely.

---

## 4. Write messages that help people recover

An effective message is specific, direct, and calm. It should tell the user what failed without blaming them.

| Weak message | More useful message |
| --- | --- |
| `Error` | `Choose a delivery option.` |
| `Invalid` | `Email address: enter an address such as name@example.com.` |
| `Too short` | `Password must contain at least 12 characters.` |
| `Wrong date` | `Enter a date in day, month, year order, for example 24/08/2026.` |
| `Failed` | `We could not save your changes. Check your connection and try again.` |

### Include the field name

When an error appears in a summary, the field label gives the user a quick way to identify the control. An inline message can be shorter if it is programmatically associated with the field, but it is still useful to include the relevant rule or field name when the message might be encountered by itself.

### Give the next step when it is known

Prefer `Enter a value from 1 to 10` over `Out of range`. If a user must choose one item from a list, say `Choose one of the listed options`. If the application cannot safely suggest a correction, state what failed and where to get help rather than inventing a guess.

### Do not disclose sensitive information

Authentication and account recovery messages need careful wording. Avoid revealing whether a particular email address, username, or account exists when that would expose private information. A neutral message such as `If an account matches that information, we will send recovery instructions` can be appropriate. Security decisions may limit the correction detail that can be shown.

### Make messages understandable without color or an icon

The word `Required`, a clear sentence, or another text cue should convey the error. Red text and an icon may add a visual cue, but a user must not need to distinguish red from green or understand an unlabeled symbol to know what to fix.

### Keep messages stable and concise

Use consistent wording for the same rule throughout the product. Avoid a long paragraph that repeats the label, every instruction, and the entire policy. A concise message is easier to scan and less tiring when assistive technology reads several errors in succession.

---

## 5. Choose when to validate

Timing affects both comprehension and confidence. A form that reports an error before a user can reasonably have completed the field can feel hostile. A form that waits until an irreversible action can make recovery difficult.

### Validate on submit

Always validate the complete set of relevant rules before accepting a submission. A submit attempt is a clear signal that the user wants to continue, so it is a reasonable moment to present a summary and all known errors.

### Validate on blur when useful

For a rule that can be checked as soon as someone leaves a field, blur-based feedback can help. Do not show a missing-value error the instant an empty field receives focus. It may be better to check after a user has interacted with the control and then left it, or after the first submit attempt.

### Validate on change with care

Immediate feedback can help when a value is evaluated remotely, such as checking whether a username is available. A live message should update at a useful rate and avoid announcing every key press. Debounce network checks, handle request races, and make the result clear as text.

For ordinary format checks, showing a message on every keystroke often produces noise. One useful policy is:

1. Do not mark untouched fields invalid.
2. On submit, validate all fields and show the summary and inline messages.
3. After that attempt, revalidate a field when its value changes or when it loses focus.
4. Remove the error as soon as the current value satisfies that field's rules.
5. Keep cross-field errors until the relevant values have been checked together again.

This is a policy, not a mandatory recipe. A multi-step form, an autocomplete control, and a short login form can need different timing. Make the policy consistent and test it with real interactions.

### Avoid validating only on blur

Blur can be missed by users who submit directly from a field using Enter, a screen reader command, or a touch interaction. Always revalidate at submission and on the server.

---

## 6. Associate help and errors with the control

`aria-describedby` connects a control to one or more elements that describe it. The value is a space-separated list of element IDs. It is useful for help text and an inline error that should be read in the context of the field.

~~~jsx
<label htmlFor="email">Email address</label>
<input
  id="email"
  name="email"
  type="email"
  aria-describedby="email-help email-error"
  aria-invalid="true"
/>
<p id="email-help">We will send the receipt to this address.</p>
<p id="email-error">Enter an address such as name@example.com.</p>
~~~

Keep a help relationship when the error appears. Replacing the help ID with the error ID can cause useful instructions to disappear. The same field can reference both IDs.

### Use `aria-invalid` only for an actual error

When a known validation rule fails, `aria-invalid="true"` communicates the state programmatically. Do not mark every untouched required control invalid as soon as the form renders. Do not set `aria-invalid="true"` based only on the field being required; required and invalid are different states.

In React, render the attribute conditionally:

~~~jsx
<input
  aria-invalid={error ? "true" : undefined}
  aria-describedby={describedBy}
/>
~~~

When an error is corrected, remove `aria-invalid` and stop referencing the no-longer-rendered error message. Keeping a stale invalid state after the visible message disappears creates contradictory feedback.

### Prefer `aria-describedby` for broad support

`aria-errormessage` is purpose-specific for an invalid control. This chapter uses `aria-describedby` as a simple baseline because the same control can have both instructions and an error description. Follow the support guidance for the browsers and assistive technologies your product supports. Do not attach the same text with both attributes without a tested reason, because the same message may be announced twice in some combinations.

Do not add ARIA when native HTML already expresses the same information and works for the control. ARIA supplements semantic HTML; it does not replace a label, an appropriate input type, or a real validation rule.

---

## 7. Create stable IDs in reusable React components

An ID referenced by `htmlFor`, `aria-describedby`, or a summary link must exist, be unique on the page, and remain stable for the component instance. Hard-coded IDs can collide when a reusable field appears more than once.

React's `useId` Hook is designed to generate IDs for accessibility relationships. Call it at the top level of a component, not in a loop or condition. Do not use it as a list key; list keys must come from the data.

~~~jsx
import { useId } from "react";

function EmailField({ error, value, onChange }) {
  const id = useId();
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const describedBy = [helpId, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={id}>Email address</label>
      <input
        id={id}
        name="email"
        type="email"
        value={value}
        onChange={onChange}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
      />
      <p id={helpId}>We will send account updates to this address.</p>
      {error && <p id={errorId}>{error}</p>}
    </div>
  );
}
~~~

If a summary must link to a field rendered by a separate reusable component, make the target ID part of that component's explicit API or build the summary within the same form component where IDs are owned. Do not generate one ID in the summary and a different ID in the field.

For repeated fields such as multiple phone numbers, render a component per item and give each item a stable data key. Each component can call `useId` at its own top level. The ID distinguishes the label and description relationships; the data key preserves component identity.

`useId` also supports server rendering, provided the server and client render the same component tree. It cannot currently be called inside an async Server Component. Keep Hook-based validation UI in a Client Component when using a framework with Server Components. If a page contains several independent React roots, configure distinct `identifierPrefix` values so IDs from the roots cannot collide; for a single root, the default is usually enough.

---

## 8. Build a reusable inline field pattern

A reusable field component can keep the label, control, instructions, error, and relationships together. It should not hide arbitrary validation behavior or guess the label from a placeholder.

~~~jsx
import { useId } from "react";

function TextField({
  label,
  name,
  value,
  onChange,
  hint,
  error,
  required = false,
  type = "text",
  autoComplete,
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={error ? "field field--invalid" : "field"}>
      <label htmlFor={id}>
        {label}
        {required && <span> (required)</span>}
      </label>

      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
      />

      {hint && <p id={hintId} className="field__hint">{hint}</p>}
      {error && <p id={errorId} className="field__error">{error}</p>}
    </div>
  );
}
~~~

This component intentionally receives an error string from its parent. The form owns validation policy and state; the field presents a consistent, accessible result. In a larger design system, a field wrapper might accept a render prop or use `forwardRef` when consumers need to focus its actual control. Keep the public component API explicit about which element receives the ref.

If the control is a checkbox, radio, select, textarea, or custom widget, its markup and props differ. Do not turn every control into an `<input type="text">` merely to share one component. Share a visual field wrapper while preserving the right native element and semantics.

---

## 9. Group related controls and describe group errors

Use `<fieldset>` and `<legend>` when several controls answer one question or share one rule. Examples include radio choices, a group of required checkboxes, and related address fields.

~~~jsx
<fieldset
  aria-describedby={deliveryError ? "delivery-error" : undefined}
>
  <legend>Delivery speed</legend>

  <label>
    <input type="radio" name="deliverySpeed" value="standard" />
    Standard
  </label>

  <label>
    <input type="radio" name="deliverySpeed" value="express" />
    Express
  </label>

  {deliveryError && <p id="delivery-error">Choose a delivery speed.</p>}
</fieldset>
~~~

The legend names the group; each option still needs its own label. Decide whether to put the error relationship on the fieldset, on each control, or both based on the actual markup and assistive technology behavior. Avoid repeating the same error announcement multiple times when tabbing among radio buttons. Test a representative browser and screen reader combination.

For a group of checkboxes where multiple selections are allowed, state how many choices are required and whether users can choose more than one. The shared message should describe the group rule, such as `Choose at least two topics.` Each checkbox needs a distinct label.

Do not use a `<fieldset>` only as a visual box. Use it when controls are semantically related. For layout-only grouping, a normal container is usually more appropriate.

---

## 10. Add an error summary after submission

When several fields can fail, an error summary at the start of the form makes the overall result discoverable. It should have a clear heading, report how many errors were found, and link each message to the corresponding control.

~~~jsx
<section aria-labelledby="error-summary-title">
  <h2 id="error-summary-title">There are 2 errors in this form</h2>
  <p>Review the following fields, then submit the form again.</p>
  <ul>
    <li>
      <a href="#full-name">Full name: enter your name.</a>
    </li>
    <li>
      <a href="#email">Email address: enter a valid email address.</a>
    </li>
  </ul>
</section>

<label htmlFor="full-name">Full name</label>
<input id="full-name" name="fullName" aria-invalid="true" />
<p id="full-name-error">Enter your name.</p>
~~~

An error summary and inline messages serve different purposes:

- The summary answers, `What needs attention in this submission?`
- A summary link answers, `Where can I go to fix it?`
- The inline message answers, `What is wrong with this field right here?`

Avoid showing a summary that says only `Please fix the errors` without naming or linking to them. Avoid a summary that lists the error but links to a decorative wrapper instead of the control. A link target should be a useful place to continue, usually the field itself.

### Keep ordering predictable

List errors in the same order as their controls appear in the form. Use each field's visible label as the start of its summary item. If the user changes a value and submits again, update the messages and count from the current validation result rather than appending old errors.

### Include form-level errors when needed

Some failures do not belong to one field: a network failure, a duplicate transaction, a permission issue, or an unavailable service. Put these in a clear form-level message and do not create a fake field link. If a server response identifies specific fields, show those field errors as well as any general context that helps the user understand the submission outcome.

---

## 11. Make the summary discoverable without over-announcing it

After a client-side submit updates the same page, assistive technology needs a way to learn that new feedback appeared. There are two common strategies:

1. **Move focus to a named summary.** Give the summary a programmatic name and `tabIndex={-1}`, then focus it after the error state renders. Do not also make the same entire summary an assertive live region unless testing shows a specific need; focusing and announcing the same content twice can be noisy.
2. **Keep focus where it is and announce a concise live-region message.** Add `role="alert"` or an appropriate live-region behavior to a newly updated error message when there is no context change. Do not add assertive announcements to every individual field while the user types.

Choose one primary announcement path for the submission result, then verify it with assistive technology. The W3C WAI forms tutorial describes listing errors in a prominent container, linking to controls, and using `role="alert"` when errors are inserted dynamically without a page change. WCAG's status message guidance also cautions against using assertive announcements for content that is not important and time-sensitive. See [WAI User Notification](https://www.w3.org/WAI/tutorials/forms/notifications/) and [WCAG 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG21/Understanding/status-messages).

### Focus the summary after rendering

When the summary is inserted by React, focus it after React commits the new DOM. A ref plus an effect is one direct approach:

~~~jsx
import { useEffect, useId, useRef, useState } from "react";

function ErrorSummary({ errors, summaryRef }) {
  const headingId = useId();

  if (Object.keys(errors).length === 0) {
    return null;
  }

  return (
    <section ref={summaryRef} tabIndex={-1} aria-labelledby={headingId}>
      <h2 id={headingId}>There are errors in this form</h2>
      {/* Render a list of links to the invalid controls here. */}
    </section>
  );
}

function ExampleForm() {
  const summaryRef = useRef(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (focusRequest > 0) {
      summaryRef.current?.focus();
    }
  }, [focusRequest]);

  function demonstrateInvalidSubmit() {
    setErrors({ email: "Enter an email address." });
    setFocusRequest((count) => count + 1);
  }

  return (
    <>
      <ErrorSummary
        summaryRef={summaryRef}
        errors={errors}
      />
      <button type="button" onClick={demonstrateInvalidSubmit}>
        Demonstrate invalid submit
      </button>
    </>
  );
}
~~~

In a real form, keep this effect in a component that remains mounted while validation state changes, then increment `focusRequest` only after a failed submit. That way the summary does not steal focus again just because it reappears while the user is editing. The `summaryRef` is an ordinary prop, so the example does not depend on a React version's special `ref` behavior for function components.

The summary should be in the logical reading and tab order before the form fields. `tabIndex={-1}` makes it focusable by script without adding an extra stop to ordinary Tab navigation. Summary links remain normal links and can be activated by keyboard.

### Alternative: focus the first invalid field

Some products move focus directly to the first invalid field. This can work well when its label, invalid state, hint, and error description are all correct. A summary can still be available before the form so users can find the total number of issues and move among them.

Do not focus both the summary and first invalid field in quick succession. Choose a predictable target. In either strategy, do not move focus on every state update or keystroke.

---

## 12. Show an inline error without creating announcement noise

An inline error can use a normal paragraph connected by `aria-describedby`. This makes the message available when the user focuses the control. It does not need `role="alert"` simply because it is an error.

~~~jsx
<label htmlFor="email">Email address</label>
<input
  id="email"
  name="email"
  type="email"
  aria-invalid={error ? "true" : undefined}
  aria-describedby={error ? "email-help email-error" : "email-help"}
/>
<p id="email-help">We will send a confirmation to this address.</p>
{error && <p id="email-error">Enter an address such as name@example.com.</p>}
~~~

`aria-describedby` is a relationship, not a live announcement. A change to the referenced content may not be announced immediately by every assistive technology while focus remains in the field. That is why a failed submit should also use a deliberate summary or announcement strategy, and why users need to be able to focus the control again and hear its current description.

Use a polite live region only when a new status must be communicated without moving focus, such as a remote availability result. Keep the region present in the DOM before the text changes when practical, and make its text concise. Do not make a whole form live; every change to its contents could be announced.

An assertive `role="alert"` can interrupt speech. Reserve it for feedback that needs immediate attention and is not already clearly announced by focus movement or a page navigation. Do not put `role="alert"` on every field's error paragraph while also focusing the summary.

---

## 13. Use native constraints intentionally

Native validation can provide useful browser feedback and avoid custom code for common rules. Use real HTML attributes such as `required`, `type="email"`, `min`, `max`, `minLength`, `maxLength`, and `pattern` when they express the rule accurately.

~~~jsx
<label htmlFor="quantity">Quantity</label>
<input
  id="quantity"
  name="quantity"
  type="number"
  min="1"
  max="12"
  step="1"
  required
/>
~~~

The browser generally prevents an invalid form from reaching the React `onSubmit` handler when interactive constraint validation is enabled. That native flow can be accessible, but its wording and presentation vary by browser and may not give a complete summary of multiple errors. If a product needs a consistent error summary, custom correction suggestions, or server-rendered error state, it may need a custom validation flow.

Setting `noValidate` on a form disables the browser's automatic submit-time blocking and message popups. It does not erase each control's `ValidityState`; application code can still inspect the constraints and present its own messages. If you use `noValidate`, you own all the feedback, state updates, focus behavior, and testing that the browser would otherwise provide. Do not add it merely to hide browser messages.

Do not duplicate all native feedback in a custom system without considering which message will appear and when. A useful division is to keep native semantics and constraints, then add custom submission handling where it gives people a complete and consistent recovery path.

### Respect the validity state

For custom validation layered on native types, inspect the actual control's validity rather than trying to reproduce every built-in rule with a regular expression. An input of `type="email"` exposes `validity.typeMismatch`; `required` exposes `validity.valueMissing`.

~~~jsx
function emailMessage(input) {
  if (input.validity.valueMissing) {
    return "Enter your email address.";
  }

  if (input.validity.typeMismatch) {
    return "Enter an address such as name@example.com.";
  }

  return "";
}
~~~

For a larger validation model, centralize the rules so that client-side messages, server responses, and tests do not contradict each other. The server remains authoritative.

---

## 14. A complete accessible validation example

The following client-side form demonstrates stable relationships, initial clean state, a summary, summary links, focus after failed submission, and preserved values. The example uses `noValidate` so React can present the errors together in a summary. Its simple server function is an integration point; production code must validate and authorize the request on the server.

~~~jsx
import { useEffect, useId, useRef, useState } from "react";

function validateRegistration(values, emailInput) {
  const nextErrors = {};

  if (!values.fullName.trim()) {
    nextErrors.fullName = "Enter your full name.";
  }

  if (!values.email.trim()) {
    nextErrors.email = "Enter your email address.";
  } else if (emailInput?.validity.typeMismatch) {
    nextErrors.email = "Enter an address such as name@example.com.";
  }

  return nextErrors;
}

function ErrorSummary({ errors, fields, formMessage, summaryRef }) {
  const headingId = useId();
  const instructionsId = useId();
  const formMessageId = useId();
  const invalidFields = fields.filter((field) => errors[field.name]);

  if (invalidFields.length === 0) {
    return null;
  }

  const count = invalidFields.length;
  const heading = count === 1
    ? "There is 1 error in this form"
    : `There are ${count} errors in this form`;

  return (
    <section
      ref={summaryRef}
      tabIndex={-1}
      role="region"
      aria-labelledby={headingId}
      aria-describedby={formMessage ? `${instructionsId} ${formMessageId}` : instructionsId}
      className="error-summary"
    >
      <h2 id={headingId}>{heading}</h2>
      <p id={instructionsId}>
        Review these fields. Each link moves to its control.
      </p>
      {formMessage && <p id={formMessageId}>{formMessage}</p>}
      <ul>
        {invalidFields.map((field) => (
          <li key={field.name}>
            <a href={`#${field.id}`}>
              {field.label}: {errors[field.name]}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RegistrationForm({ onSave }) {
  const baseId = useId();
  const fullNameId = `${baseId}-full-name`;
  const emailId = `${baseId}-email`;
  const fullNameHelpId = `${baseId}-full-name-help`;
  const emailHelpId = `${baseId}-email-help`;
  const fullNameErrorId = `${baseId}-full-name-error`;
  const emailErrorId = `${baseId}-email-error`;
  const emailInputRef = useRef(null);
  const summaryRef = useRef(null);

  const [values, setValues] = useState({ fullName: "", email: "" });
  const [errors, setErrors] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [focusRequest, setFocusRequest] = useState(0);
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState("");
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (focusRequest > 0) {
      summaryRef.current?.focus();
    }
  }, [focusRequest]);

  const fields = [
    { name: "fullName", label: "Full name", id: fullNameId },
    { name: "email", label: "Email address", id: emailId },
  ];

  function getErrors(nextValues) {
    return validateRegistration(nextValues, emailInputRef.current);
  }

  function handleChange(event) {
    const { name, value } = event.currentTarget;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    setFormError("");
    setStatus("");

    if (hasSubmitted) {
      setErrors(getErrors(nextValues));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    setHasSubmitted(true);
    setFormError("");
    setStatus("");

    const nextErrors = getErrors(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFocusRequest((request) => request + 1);
      return;
    }

    if (typeof onSave !== "function") {
      setStatus("Validation passed. Connect onSave to submit these values.");
      return;
    }

    setIsPending(true);

    try {
      const result = await onSave(values);

      if (result?.fieldErrors) {
        const knownErrors = {};

        for (const field of fields) {
          const message = result.fieldErrors[field.name];
          if (typeof message === "string" && message.length > 0) {
            knownErrors[field.name] = message;
          }
        }

        setErrors(knownErrors);
        const message = typeof result.message === "string"
          ? result.message
          : "";

        if (Object.keys(knownErrors).length > 0) {
          setFocusRequest((request) => request + 1);
          setFormError(message);
        } else {
          setFormError(
            message || "Some submitted information needs attention. Review the form and try again."
          );
        }
      } else if (result?.ok) {
        setErrors({});
        setStatus("Your registration was saved.");
      } else {
        setFormError(
          result?.message || "We could not save your registration. Try again."
        );
      }
    } catch {
      setFormError(
        "We could not reach the service. Check your connection and try again."
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-busy={isPending || undefined}>
      <ErrorSummary
        errors={errors}
        fields={fields}
        formMessage={formError}
        summaryRef={summaryRef}
      />

      {formError && Object.keys(errors).length === 0 && (
        <p role="alert">{formError}</p>
      )}

      <div className={errors.fullName ? "field field--invalid" : "field"}>
        <label htmlFor={fullNameId}>Full name (required)</label>
        <input
          id={fullNameId}
          name="fullName"
          autoComplete="name"
          value={values.fullName}
          onChange={handleChange}
          readOnly={isPending}
          required
          aria-invalid={errors.fullName ? "true" : undefined}
          aria-describedby={[
            fullNameHelpId,
            errors.fullName ? fullNameErrorId : null,
          ].filter(Boolean).join(" ")}
        />
        <p id={fullNameHelpId}>Enter the name you want shown on your account.</p>
        {errors.fullName && (
          <p id={fullNameErrorId} className="field__error">
            {errors.fullName}
          </p>
        )}
      </div>

      <div className={errors.email ? "field field--invalid" : "field"}>
        <label htmlFor={emailId}>Email address (required)</label>
        <input
          ref={emailInputRef}
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          readOnly={isPending}
          required
          aria-invalid={errors.email ? "true" : undefined}
          aria-describedby={[
            emailHelpId,
            errors.email ? emailErrorId : null,
          ].filter(Boolean).join(" ")}
        />
        <p id={emailHelpId}>We will use this address for account updates.</p>
        {errors.email && (
          <p id={emailErrorId} className="field__error">
            {errors.email}
          </p>
        )}
      </div>

      <button type="submit" aria-disabled={isPending || undefined}>
        {isPending ? "Saving..." : "Create account"}
      </button>

      <p role="status" aria-live="polite" aria-atomic="true">
        {status}
      </p>
    </form>
  );
}

export default RegistrationForm;
~~~

### How the example works

- `useId` creates one prefix for this form instance. Every label, hint, error, summary link, and field uses matching IDs derived from that prefix.
- The controls are not marked invalid before the first submit. This avoids telling a user that untouched required fields are already in an error state.
- `noValidate` lets React show all known client-side errors together instead of letting browser popups stop the submit event at the first failed constraint.
- The native email control still calculates its `ValidityState`; the validation function checks `typeMismatch` rather than using a broad home-grown email expression.
- The summary is placed before the controls. A focus request increments on each failed submit; an effect focuses the summary after React renders the updated errors.
- The summary has a name, a short description, and ordinary links to the controls. Since focus moves to the summary, the summary itself is not also an assertive alert.
- Each field keeps its hint relationship and adds an error relationship only while an error exists.
- `aria-invalid` is set only for a detected error and removed when that error clears.
- Values remain in state after a failed validation or server response, so the user can correct them without re-entering the form.
- `onSave` is a server integration point. The server must validate the same rules, authorize the request, and return safe field-specific messages where appropriate.
- A form-level network or general service error uses `role="alert"` because it is new feedback while focus remains in the form. Do not also focus it unless your tested interaction requires that behavior.
- A success message uses `role="status"` and polite live behavior. It does not interrupt the current task.

The example keeps the submit button in the tab order while an asynchronous save is pending. It marks the button `aria-disabled` and guards the submit handler against duplicate requests. If a production form disables or replaces the currently focused element, inspect where focus goes and restore a useful focus target when the operation completes.

### Example `onSave` contract

The parent can adapt an API response into the small result shape expected above:

~~~jsx
async function saveRegistration(values) {
  const response = await fetch("/api/registrations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  const result = await response.json();

  if (response.status === 422) {
    return {
      ok: false,
      fieldErrors: result.fieldErrors,
      message: "Review the information that needs attention.",
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      message: "We could not save your registration. Try again.",
    };
  }

  return { ok: true };
}

<RegistrationForm onSave={saveRegistration} />
~~~

Treat network data as untrusted. Only render expected strings for known fields, do not display stack traces or raw server exceptions, and do not expose account-sensitive details. The server must not trust that the React form ran.

---

## 15. Handle cross-field and group validation

Some rules depend on more than one value: a password and confirmation must match, an end date must follow a start date, or at least two interests must be chosen.

~~~jsx
function validatePasswords(values) {
  const nextErrors = {};

  if (!values.password) {
    nextErrors.password = "Enter a password.";
  }

  if (!values.confirmPassword) {
    nextErrors.confirmPassword = "Enter the password again.";
  } else if (values.confirmPassword !== values.password) {
    nextErrors.confirmPassword = "The passwords do not match.";
  }

  return nextErrors;
}
~~~

Attach a cross-field message to the control that can be changed to resolve the problem, or describe the group when that is clearer. If a change to one field can fix an error on another, revalidate the dependent rule when either value changes. Otherwise the form can leave an outdated error beside the confirmation field after the original password changes.

For an end-date rule, the message should say which relationship failed, such as `End date must be after start date.` A summary item can identify the control the user should adjust. Do not report only `Invalid date` when each date is individually valid and the issue is their relationship.

For group-level constraints, use a `fieldset` and a `legend`, then describe the selection rule near the group and associate the error with the group or its controls. Ensure a summary link moves the user to the first actionable control in that group.

---

## 16. Handle server validation, general failures, and stale responses

Client validation exists for speed and convenience. A request can be edited, replayed, or sent without the React interface, so the server must validate every submitted value. It must also enforce authorization, business rules, and data constraints.

When the server rejects a request:

1. Preserve the values the user entered.
2. Map recognized field errors to the same field state used for client errors.
3. Provide a form-level message for a failure that does not belong to a particular field.
4. Update the summary and focus it when field errors are returned.
5. Keep error text safe, specific enough to act on, and free of internal diagnostics.
6. Allow retry when the condition may be temporary.

If the server says a username is already taken, an inline message can say `This username is unavailable. Choose another username.` If the service is unavailable, do not mark the username invalid; display a form-level failure and preserve the value.

### Avoid applying an old response to new values

Async validation introduces a race. The user may submit one value, change it, and then receive a response describing the earlier value. Prevent stale responses from overwriting current feedback. Options include:

- Disable edits during the request and explain the pending state.
- Attach a request identifier to each submission and ignore responses from older requests.
- Compare the submitted values with current values before applying field errors.
- Cancel superseded checks with an `AbortController` when the server operation supports cancellation.

For remote field checks, debounce the request and associate the response with the exact value that was checked. A result for `sam` must never be announced after the current value has become `samantha`.

### Do not confuse status with an error

Use a status message for information such as `Checking availability`, `Saved`, or `Three results loaded`. A status message should be programmatically exposed without moving focus when that is enough. Use an alert only when immediate announcement is appropriate. A visual message that appears after a network operation should not be omitted from the accessibility tree.

---

## 17. Style errors and focus clearly

Accessible behavior still needs a visible presentation. Use clear spacing and strong text contrast. A focused summary, field, or link needs a visible focus indicator that is not removed by custom styles.

~~~css
.field {
  display: grid;
  gap: 0.4rem;
  margin-block: 1rem;
}

.field__hint {
  margin: 0;
  color: #4b5563;
}

.field__error {
  margin: 0;
  color: #9b1c1c;
  font-weight: 600;
}

.field--invalid input,
.field--invalid select,
.field--invalid textarea {
  border-color: #9b1c1c;
  border-width: 2px;
}

.error-summary {
  margin-block: 1.5rem;
  padding: 1rem 1.25rem;
  border: 2px solid #9b1c1c;
  border-radius: 0.5rem;
  background: #fff7f7;
  color: #321111;
}

.error-summary:focus,
.field input:focus,
.field select:focus,
.field textarea:focus,
.error-summary a:focus {
  outline: 3px solid #155eef;
  outline-offset: 3px;
}

.error-summary h2 {
  margin-block: 0 0.5rem;
}

.error-summary ul {
  margin-block-end: 0;
}
~~~

This is an example, not a universal color palette. Check text and UI contrast against the actual backgrounds, including high contrast and forced-colors modes. The error remains understandable if all colors are removed. Never suppress the browser focus outline without replacing it with a clearly visible one.

Do not animate an error into view in a way that causes motion sensitivity or hides it from assistive technology. If using transitions, respect the reduced-motion preference and ensure that the message is present in the document as soon as it is needed.

---

## 18. Common mistakes and their fixes

### Showing only a red border

**Problem:** The color may be hard to distinguish, and the reason is missing.

**Fix:** Render a text error, set `aria-invalid` when appropriate, and connect the message to the input.

### Replacing the label with the error

**Problem:** The user may lose the control's name or hear only a fragment of the field's purpose.

**Fix:** Keep the label stable. Add the error as a separate description.

### Using a placeholder as the label or instruction

**Problem:** Placeholder text disappears and is not a reliable label.

**Fix:** Use a visible `<label>` and persistent help text.

### Marking every field invalid before interaction

**Problem:** The form appears broken on first load and announces errors the user has not yet had a chance to prevent.

**Fix:** Track touched or submitted state and expose an error after a deliberate validation point.

### Showing only a summary or only inline messages

**Problem:** A summary without local context makes it hard to know what to change. Inline errors without an overall notification can be missed after submitting a long form.

**Fix:** For multi-error submissions, use a summary plus field-level messages. A short form with one error may need a simpler pattern, but the message still needs to identify the control and correction.

### Rendering a summary without moving focus or announcing it

**Problem:** The DOM changed, but screen-reader users may not know new content appeared.

**Fix:** Focus the summary after render or announce an appropriate concise live message. Test the chosen pattern.

### Focusing the summary and announcing all errors separately

**Problem:** Users may hear the same message twice or be interrupted by several assertive announcements.

**Fix:** Choose a primary announcement path. Summary focus is one option; an alert without focus movement is another. Use field descriptions when the user reaches each control.

### Putting `role="alert"` on every inline message

**Problem:** Correcting a form can result in repeated interruptions, especially when errors update while typing.

**Fix:** Keep inline messages associated through descriptions. Use a live region for a concise update only when the message needs to be announced immediately without focus movement.

### Leaving `aria-invalid` after fixing the value

**Problem:** The message is gone but the accessibility state still says invalid.

**Fix:** Derive `aria-invalid`, the error text, and its ID relationship from the same current error state.

### Clearing every error on any keystroke

**Problem:** An unrelated field edit can hide a still-valid error state, or a cross-field error can remain stale.

**Fix:** Revalidate the changed field and any dependent rules, then update only from the new validation result.

### Writing a fragile email regular expression

**Problem:** Real email syntax is more complex than a quick expression, so valid addresses can be rejected.

**Fix:** Use `type="email"` for basic browser syntax checks and apply only product-specific rules that are actually required. Do not claim that a format check proves an address exists.

### Putting raw server text in the page

**Problem:** Internal diagnostics may confuse users or expose implementation details.

**Fix:** Map known server errors to safe user-facing messages and retain technical details in appropriate logs.

### Resetting values when validation fails

**Problem:** Users lose their work and may have to re-enter a long form.

**Fix:** Preserve values on client and server errors. Reset only when success or explicit user intent calls for it.

### Styling an error with a tooltip that disappears

**Problem:** Tooltips can be hard to discover, hover-dependent, or unavailable to touch and keyboard users.

**Fix:** Keep the primary message in the page near the control and associate it programmatically.

---

## 19. Testing validation feedback

Automated tests can verify state, relationships, and behavior. Manual testing is still necessary because the order and timing of announcements depend on browser and assistive technology combinations.

### Functional checks

- Submit an empty form and verify that every required field is identified.
- Submit malformed values and verify the relevant messages.
- Correct one field and verify only the appropriate errors change.
- Correct a cross-field value and verify dependent errors update.
- Submit again and verify the summary count, order, and links match the current errors.
- Return a server field error and verify the value is preserved and the summary is updated.
- Return a general server or network failure and verify it is distinguishable from a field error.
- Verify that valid data reaches the expected submit path and does not immediately clear the form before success.
- Confirm that rapid repeated submissions do not apply stale errors to newer values.

### Keyboard checks

- Navigate to each field with Tab and Shift+Tab.
- Confirm that labels and instructions remain available when the field receives focus.
- Submit from the keyboard.
- Confirm that focus moves to the intended summary or first invalid field after failure.
- Activate summary links with Enter and verify they take the user to the matching input.
- Confirm that focus indicators remain visible and that the flow does not trap focus.
- Correct values and continue without a mouse.

### Assistive technology checks

- Check that the accessible name of each field is its visible label.
- Check that help and error text are associated with the right control.
- Check that invalid state is exposed after validation and removed after correction.
- Check that a failed submit is announced once in a useful way.
- Check that dynamic status messages are announced without interrupting unrelated reading.
- Check a radio or checkbox group as a group, including its legend and group-level error.
- Verify that summary links have understandable text when read out of context.

Test at least one screen reader and browser combination used by the product's audience. Exact announcement phrasing varies. The goal is that users receive the field name, invalid state, instructions, and current error without duplicate or missing feedback.

### Visual checks

- Zoom in and confirm that the summary and error text remain readable and reflow.
- Use high contrast or forced colors and confirm that invalid state is still visible.
- Confirm that text is not clipped, hidden behind sticky elements, or obscured after a summary link.
- Confirm that errors do not shift focus unexpectedly or cover the control they describe.
- Confirm that the interface communicates errors without color alone.

Automated accessibility tools can find some issues, such as missing labels or invalid ARIA references. They cannot determine whether a message is helpful, whether the summary is announced at the right time, or whether an error is easy to correct. Combine automated checks with keyboard and assistive technology testing.

---

## 20. Practice exercises

Use the earlier sections as a reference, but build each interaction yourself. Keep each exercise small enough that you can verify the visible behavior, accessible relationships, and focus result.

### Exercise 1: Add an accessible required field

Create a profile form with a required display-name field, a visible label, and a short hint. After an unsuccessful submit, render a specific text error, set `aria-invalid`, and associate the hint and error with the field.

**Check your work:** The input has one accessible name, the referenced IDs exist, an untouched field is not initially marked invalid, and the error is removed when the value becomes valid.

### Exercise 2: Validate an email address without a custom regex

Use `type="email"`, `required`, and the input's `ValidityState` to distinguish a missing address from a malformed address. Keep the message consistent with the actual browser constraint.

**Check your work:** Empty and malformed values receive different helpful text. Do not claim that a syntactically valid address is verified or belongs to the user.

### Exercise 3: Add an error summary

Add at least three fields, submit invalid values, and build a summary that reports the number of errors in form order. Link each summary item to its control.

**Check your work:** Activate every link with a keyboard. Confirm it reaches the matching field, and confirm that the inline message is available when that field receives focus.

### Exercise 4: Manage focus after a failed submit

Move focus to the summary after React commits a failed validation result. Keep the focus-request effect in the form component, not a summary component that mounts and unmounts with the errors.

**Check your work:** Focus moves after each failed submit, does not move on ordinary keystrokes, and does not jump back to the summary after an error clears and later reappears during editing.

### Exercise 5: Add a group-level choice error

Use a fieldset and legend for a required radio group or a checkbox group with a minimum-selection rule. Show one concise group message and make the summary link lead to the first useful choice.

**Check your work:** Each choice has its own label, the legend gives the group name, the selection rule is stated in text, and the error is not announced repeatedly in a confusing way.

### Exercise 6: Display server field and form errors

Simulate a server response with one field error and a form-level explanation, then simulate a network failure. Keep the submitted values and use the same field error state as client validation.

**Check your work:** Field errors appear in the summary and next to their controls. A network failure is not attached to an unrelated field. Raw server exceptions are not rendered.

### Exercise 7: Test correction and resubmission

Submit a form with several errors, fix only one field, and submit again. Verify the summary and error count are based on the current values rather than the previous attempt.

**Check your work:** A corrected field loses its error state and description relationship. Remaining errors stay visible, and the user's entries are preserved.

### Exercise 8: Run an accessibility review

Use only the keyboard to complete and correct the form. Then check it with a screen reader, browser zoom, and an automated accessibility checker.

**Check your work:** Labels, help, invalid state, and errors are discoverable. The submit result is announced once through the chosen summary or live-region pattern, focus is visible, and the interface still communicates invalidity without color.

---

## 21. Questions and answers

### Is `aria-invalid` required for every error?

It is a useful programmatic state for a control whose value has failed validation. Set it when the error is active and remove it when corrected. Native constraint attributes can also communicate validity, but if the application renders custom error state, keep the DOM state consistent with that message.

### Should an error message use `role="alert"`?

Not automatically. Use an alert when an important new message must be announced while focus stays elsewhere. If the form moves focus to a named summary, adding an assertive alert to the same content may repeat the announcement. Test one primary strategy.

### Should I focus the summary or the first invalid field?

Both patterns can work. A summary gives context and links to all problems. Focusing the first invalid field gives direct access to a correction. Choose one predictable focus destination, keep the summary available when useful, and verify how the controls are announced.

### Should inline errors appear while the user types?

Sometimes. For many rules, wait until blur or the first submit attempt so that an error does not appear before the user has had a fair chance to enter a value. For a rule such as username availability, polite feedback while typing can be useful if requests are controlled and the message does not repeat on each keystroke.

### Should I use `aria-describedby` or `aria-errormessage`?

`aria-describedby` can connect both help and error text. `aria-errormessage` is a purpose-specific alternative for an invalid control. Pick a pattern supported by your target browser and assistive technology combinations, and avoid referencing the same text through both attributes unless you have verified that it is not announced twice.

### Can the error summary replace inline field messages?

Usually no. The summary helps users discover errors and navigate to them. The field-level message provides local context when the user reaches the control. In a very small form, one focused field error can be sufficient, but it must still be clearly identified and associated.

### Can I rely on browser validation popups?

Native browser validation can be an appropriate accessible choice for simple constraints. Browser wording and support vary, and the browser may show only one issue at a time. If the product needs custom suggestions, all-error summaries, or consistent server feedback, provide a complete custom flow and test it.

### Does `noValidate` remove the input's validity information?

No. It suppresses automatic interactive validation on submit. The controls still expose their validity state, which code can inspect to build a custom message. Once `noValidate` is used, the application is responsible for displaying and announcing errors.

### Should I add `aria-required` as well as `required`?

Usually not for a native input. Use `required` to set the browser constraint and native semantic. `aria-required` does not enforce the rule and may duplicate information.

### Should a required error say only `Required`?

It may identify the immediate problem, but a fuller message such as `Enter your full name.` is clearer in both inline and summary contexts. Provide correction guidance when it helps.

### Where should the summary appear?

Place it before the form controls or at another prominent, logical location. After a failed in-page submission, make it discoverable through focus or a suitable live announcement. Keep its heading and links in the same order as the form.

### What if an error is not tied to a field?

Show it as a form-level message. Do not attach a network failure or permission problem to an unrelated input. If the server identifies field-specific problems, show both the general context and field messages as needed.

### Should errors be cleared as soon as someone edits a field?

Clear or replace them when the current value satisfies the relevant rule. If it remains invalid, keep a truthful message. For a rule involving multiple fields, re-check all dependencies rather than clearing it based only on an unrelated change.

### How should a server-side validation error be handled?

Preserve the form values, map recognized field errors to their controls, focus or announce the updated summary, and display a form-level message when useful. Always validate on the server because client code can be bypassed.

### What if the user fixes the value while a server request is pending?

Do not apply a response for an older value to the newer one. Disable editing during the request, compare the response to its submitted values, or use request identifiers or cancellation.

### Is an icon useful next to an error?

It can reinforce a text message. Give decorative icons an empty alternative or hide them from assistive technology so they do not create confusing noise. The text must still explain the error.

### How much should a summary say?

State the count or that errors were found, then list each field and a short correction. Avoid repeating a long policy or dumping technical validation details into the summary.

### Is client-side validation a security boundary?

No. It improves feedback but can be bypassed or modified. The server must validate input, enforce permissions, and protect stored data.

---

## 22. Key takeaways

- A good error says what failed, identifies the affected field, and gives a useful correction when one is known.
- Keep visible labels and instructions; never depend on color, an icon, or a placeholder alone.
- Use `aria-describedby` to connect help and inline error text to the control. Keep all referenced IDs present and unique.
- Set `aria-invalid` only after a real validation failure, and remove it when the error is corrected.
- Use `useId` for accessibility relationships in reusable React components. Do not use it for list keys.
- A summary should count errors, name fields, provide actionable text, and link to the controls.
- After a failed in-page submit, focus the summary or first invalid field, or use an appropriate live announcement. Avoid duplicate assertive feedback.
- Choose a validation timing policy that gives users a fair opportunity to enter data without hiding important feedback.
- Preserve values when validation or network requests fail. Apply async errors only to the values they describe.
- Validate on the server even when the browser and React validate first.
- Test keyboard behavior, focus, descriptions, announcements, zoom, contrast, and dynamic updates with assistive technology.

---

## Further reading

- [W3C WAI Forms Tutorial: User Notification](https://www.w3.org/WAI/tutorials/forms/notifications/)
- [W3C WAI Forms Tutorial: Validating Input](https://www.w3.org/WAI/tutorials/forms/validation/)
- [WCAG 2.2: Understanding Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification/)
- [WCAG 2.1: Understanding Error Suggestion](https://www.w3.org/WAI/WCAG21/Understanding/error-suggestion.html)
- [WCAG 2.1: Understanding Status Messages](https://www.w3.org/WAI/WCAG21/Understanding/status-messages)
- [React `useId` reference](https://react.dev/reference/react/useId)
- [React `<input>` reference](https://react.dev/reference/react-dom/components/input)
- [React `<form>` reference](https://react.dev/reference/react-dom/components/form)
- [MDN: `aria-describedby`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby)
- [MDN: `aria-errormessage`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-errormessage)
- [MDN: `aria-disabled`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-disabled)
- [MDN: `aria-invalid`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-invalid)
- [MDN: `ValidityState`](https://developer.mozilla.org/en-US/docs/Web/API/ValidityState)

---

## Related topics

- [028 - Controlled Form Elements](028-controlled-form-elements.md)
- [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md)
- [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md)
- [032 - Managing State for Multi-Field Forms](032-multi-field-form-state.md)
- [033 - Uncontrolled Forms, Refs, and Default Values](033-uncontrolled-forms-and-refs.md)
- [036 - Build an Accessible Interactive Form Feature](036-accessible-interactive-form-project.md)
