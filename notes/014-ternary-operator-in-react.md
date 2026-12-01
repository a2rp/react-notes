# 014 - Ternary Operator in React

**Course section:** JavaScript for React<br>
**Prerequisites:** JavaScript conditions, JSX expressions, function components, and basic state.<br>
**Core idea:** A ternary expression chooses one of two values from a condition, which makes it useful for showing one of two UI results in JSX.

<hr>

<a href="013-javascript-modules-in-react.md"><img align="left" src="nav/previous-ternary-modules.svg" alt="&#8592; Previous: JavaScript modules in React"></a>
<a href="015-template-literals-in-react.md"><img align="right" src="nav/next-template-literals.svg" alt="Next: Template literals in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Interfaces often need to show one message when an action is available and another after it is complete. A ternary lets a component choose between those two results directly in an expression. This chapter builds a small workshop registration control and shows when a ternary is clear, when another condition pattern fits better, and how to avoid confusing output.

Chapter 006 introduced the short syntax. Here you will apply it to complete JSX branches, labels, and status messages, then compare it with `if` statements and `&&` rendering.

---

## What you will learn

- Read the condition, true branch, and false branch of a ternary.
- Use a ternary to choose text, attributes, or JSX in a React component.
- Build a working registration button with changing status and labels.
- Choose between a ternary, `&&`, and an `if` statement.
- Keep conditional expressions readable and free from render-time side effects.
- Avoid common mistakes with zero values, nested ternaries, and missing alternatives.

---

## Read the three parts of a ternary

The ternary operator is also called the conditional operator. It has three parts and produces one value:

```js
condition ? valueWhenTrue : valueWhenFalse
```

Read it as: if `condition` is truthy, use the expression after `?`; otherwise, use the expression after `:`. Only the selected branch is evaluated.

For example, a workshop can show whether registration is open:

```js
const isOpen = true;
const message = isOpen ? "Registration is open" : "Registration is closed";

console.log(message); // Registration is open
```

The same choice can be written with `if` and `else`:

```js
let message;

if (isOpen) {
  message = "Registration is open";
} else {
  message = "Registration is closed";
}
```

Use a ternary when both alternatives are short and the choice is easy to understand. An `if` statement is often clearer when either branch needs several steps.

---

## Choose text or an attribute

Inside JSX, place a JavaScript expression between braces. A ternary can choose the text displayed by an element:

```jsx
<p>{isOpen ? "Seats are available" : "This workshop is full"}</p>
```

It can also choose an attribute value:

```jsx
<button disabled={!isOpen}>
  {isOpen ? "Reserve a seat" : "Registration closed"}
</button>
```

Here `disabled` always receives a boolean. When `isOpen` is false, `!isOpen` is true and the button is disabled.

Use descriptive boolean names such as `isOpen`, `hasSeats`, and `isRegistered`. A reader should be able to understand the condition without decoding a complicated expression.

---

## Choose between two JSX branches

Each branch can return JSX. This is useful when the interface should show a different element for each state:

```jsx
{isRegistered ? (
  <p>Your place is reserved.</p>
) : (
  <p>Choose a workshop to reserve your place.</p>
)}
```

Parentheses and line breaks make larger branches easier to scan. The opening and closing JSX tags in each branch must be balanced, and both branches must be valid expressions.

You can also keep one element and change only the part that differs:

```jsx
<p>
  {isRegistered ? "You are registered" : "You are not registered"}
</p>
```

When most of the markup is the same, changing only the text avoids duplicating the whole element.

---

## Build a registration control

This component lets a visitor reserve or release one of three workshop seats. The button label, disabled state, and status message are derived from the current state.

**File: `src/components/WorkshopRegistration.jsx`**

```jsx
import { useState } from "react";

export default function WorkshopRegistration() {
  const [isRegistered, setIsRegistered] = useState(false);
  const [seatsRemaining, setSeatsRemaining] = useState(3);

  const registrationLabel = isRegistered
    ? "Cancel registration"
    : "Reserve a seat";

  const seatMessage =
    seatsRemaining > 0
      ? `${seatsRemaining} seats remaining`
      : "No seats remaining";

  let statusMessage;

  if (isRegistered) {
    statusMessage = "Your place is reserved.";
  } else if (seatsRemaining === 0) {
    statusMessage = "This workshop is full.";
  } else {
    statusMessage = "You have not reserved a place yet.";
  }

  function handleRegistrationClick() {
    if (isRegistered) {
      setIsRegistered(false);
      setSeatsRemaining((currentSeats) => currentSeats + 1);
      return;
    }

    if (seatsRemaining === 0) {
      return;
    }

    setIsRegistered(true);
    setSeatsRemaining((currentSeats) => currentSeats - 1);
  }

  return (
    <section aria-labelledby="workshop-title">
      <h1 id="workshop-title">Practical React workshop</h1>
      <p>{seatMessage}</p>
      <p aria-live="polite">{statusMessage}</p>
      <button
        type="button"
        disabled={!isRegistered && seatsRemaining === 0}
        onClick={handleRegistrationClick}
      >
        {registrationLabel}
      </button>
    </section>
  );
}
```

Render `<WorkshopRegistration />` from `App.jsx` to try it. When a visitor reserves a seat, the button changes to “Cancel registration”, the remaining count decreases, and the status message confirms the reservation. Cancelling restores one seat. When no seats remain, a visitor who is not registered cannot reserve one.

The ternary expressions calculate values for the current render. The click handler performs the state updates after a user action. Keeping those jobs separate makes the component easier to reason about.

---

## Keep multiple conditions readable

The status above has three possible outcomes, so it uses `if` statements before the return. A nested ternary could express the same decision, but it quickly becomes hard to scan:

```js
const statusMessage = isRegistered
  ? "Your place is reserved."
  : seatsRemaining === 0
    ? "This workshop is full."
    : "You have not reserved a place yet.";
```

For a more involved decision, use ordinary `if` statements before the return:

```jsx
let statusMessage;

if (isRegistered) {
  statusMessage = "Your place is reserved.";
} else if (seatsRemaining === 0) {
  statusMessage = "This workshop is full.";
} else {
  statusMessage = "You have not reserved a place yet.";
}
```

Then render the selected value in JSX:

```jsx
<p aria-live="polite">{statusMessage}</p>
```

The result is the same, but each case has its own line and can grow without turning the JSX into a chain of punctuation. Prefer `if` and `else if` when the condition has several cases or the branches need more than one expression.

---

## Compare ternary with `&&`

Use a ternary when you need one result for true and another for false. Use `&&` when a piece of JSX should appear only when a condition is true:

```jsx
{isRegistered && <p>Your place is reserved.</p>}
```

If `isRegistered` is false, React renders no paragraph from this expression. There is no alternate branch.

Be careful when the value before `&&` is a number. JavaScript returns the left value when it is falsy, so a count of `0` can render as a visible zero:

```jsx
{seatsRemaining && <p>Seats are available</p>}
```

When `seatsRemaining` is `0`, the expression evaluates to `0`. Use an explicit comparison instead:

```jsx
{seatsRemaining > 0 && <p>Seats are available</p>}
```

Use the form that makes the desired false case clear. If users need an explanation when there are no seats, a ternary is a better fit than `&&`.

---

## Avoid common ternary mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Leaving out the false branch | A ternary always needs an expression after `:` | Supply the alternate result, or use `&&` when no false result is needed |
| Writing a long chain of nested ternaries in JSX | The branches are hard to match and change safely | Use `if` statements to calculate a value before `return` |
| Calling a state setter inside a ternary used during render | Rendering should calculate UI, not trigger updates | Update state in an event handler, then render from state |
| Using a count directly before `&&` | A zero count can appear in the page | Compare explicitly, such as `count > 0 && ...` |
| Repeating the same large JSX in both branches | Future edits must be made in multiple places | Keep shared markup outside and make only the changing part conditional |
| Testing a vague expression such as `value` | It may treat valid values like `0` or `""` as false | Use a clear boolean or comparison that matches the intended rule |

---

## Practice

1. Change the registration component to show “Open” or “Full” beside the workshop title.
2. Add a ternary that displays “1 seat remaining” for one seat and a plural count otherwise. Check it with one, two, and zero seats.
3. Add a message that appears only when the visitor is registered. Use `&&` because there is no alternate message in that spot.
4. Try a seat count of zero with `{seatsRemaining && ...}`. Observe the output, then fix it with an explicit comparison.
5. Add a third registration state, such as “Waitlist available”. Replace the nested ternary with `if` statements and compare readability.

You are ready to continue when you can choose the right conditional pattern and explain what appears in both outcomes.

---

## Quick self-check

1. What are the three parts of a ternary expression?
2. When is a ternary clearer than an `if` statement?
3. What is the difference between a ternary and `condition && <Element />`?
4. Why can `{count && <Badge />}` render an unwanted zero?
5. Where should a component update state that controls a ternary result?

**Answers:** A condition, an expression for the true case, and an expression for the false case. A ternary is clearer for one short choice between two values; use `if` for more involved logic. The ternary has both true and false outcomes, while `&&` includes an element only when its condition is truthy. A zero is falsy, and `&&` returns that zero, which React can render. Update state in an event handler or another appropriate state update, then let rendering choose the output.

---

## Summary

- A ternary has the form `condition ? trueValue : falseValue` and returns one of two expressions.
- In JSX, braces let a ternary choose text, an attribute value, or an element.
- Use a ternary for a short choice with two meaningful outcomes.
- Use `&&` for optional content and `if` statements for complex branching.
- Compare numbers explicitly before `&&` so zero is not rendered by accident.
- Keep render expressions free of state updates and avoid deeply nested ternaries.

You can now choose between conditional UI results while keeping the logic easy to read and maintain.

<hr>

<a href="013-javascript-modules-in-react.md"><img align="left" src="nav/previous-ternary-modules.svg" alt="&#8592; Previous: JavaScript modules in React"></a>
<a href="015-template-literals-in-react.md"><img align="right" src="nav/next-template-literals.svg" alt="Next: Template literals in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
