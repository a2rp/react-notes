# 019 - Conditional Rendering in React

**Course section:** React UI basics<br>
**Prerequisites:** JSX, JavaScript conditions, arrays, and basic components. The interactive example introduces the small amount of state it needs.<br>
**Core idea:** A component can return different JSX for different situations. Use ordinary JavaScript conditions to show the right feedback and content for each UI state.

<hr>

<a href="018-jsx-attributes-in-react.md"><img align="left" src="nav/previous-jsx-attributes-conditional.svg" alt="&#8592; Previous: JSX attributes in React"></a>
<a href="020-react-components.md"><img align="right" src="nav/next-react-components.svg" alt="Next: React components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A screen rarely has only one possible appearance. A workshop list might be loading, have failed to load, contain no workshops, or be ready to show results. Conditional rendering means choosing the JSX that matches the current situation. You do this with JavaScript, so the same if statement, ternary, and logical operators you already know can control what React displays.

---

## What you will learn

- Use if and early return statements to show one of several complete screen states.
- Keep loading, error, empty, and success feedback separate and understandable.
- Choose between if, a ternary expression, and && based on the size of the condition.
- Avoid common mistakes such as putting an if statement inside JSX or rendering 0 by accident.
- Connect a state value to conditional output after a user action.
- Test each condition by changing the example data and status.

---

## Conditions are JavaScript, JSX is the result

JSX describes the content React should render. JavaScript decides which description to return. An if statement is a JavaScript statement, so write it before the JSX return or use it to prepare a value. Do not place an if statement inside JSX braces:

    // Not valid JSX:
    // <main>{if (isReady) { <p>Ready</p> }}</main>

For a small choice between two values, a conditional expression can go inside braces:

    <p>{isReady ? "Ready to continue" : "Please wait"}</p>

The first example is invalid because if controls which statements run but does not produce a value for JSX to insert. The second example is an expression: it evaluates to one of its two results.

For a screen with several meaningful states, ordinary if statements before the main return are usually easier to read.

---

## Give each screen state a clear result

Build a workshop page that distinguishes a loading request, an error, an empty result, and a successful result. Create or replace src/App.jsx with this complete example:

```jsx
const pageStatus = "success";

const workshops = [
  {
    id: "react-profile-card",
    title: "Build a React profile card",
    seatsLeft: 4,
    featured: true,
  },
  {
    id: "accessible-form",
    title: "Make a form easier to use",
    seatsLeft: 0,
    featured: false,
  },
];

export default function App() {
  if (pageStatus === "loading") {
    return (
      <main>
        <p role="status">Loading workshops...</p>
      </main>
    );
  }

  if (pageStatus === "error") {
    return (
      <main>
        <h1>Workshops</h1>
        <p role="alert">We could not load the workshops. Try again in a moment.</p>
      </main>
    );
  }

  if (pageStatus === "success" && workshops.length === 0) {
    return (
      <main>
        <h1>Workshops</h1>
        <p>No workshops are scheduled yet. Please check back later.</p>
      </main>
    );
  }

  if (pageStatus !== "success") {
    return (
      <main>
        <h1>Workshops</h1>
        <p role="alert">The workshop page could not be displayed.</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Available workshops</h1>
      <ul>
        {workshops.map((workshop) => (
          <li key={workshop.id}>
            <h2>{workshop.title}</h2>
            {workshop.featured && <p>Featured workshop</p>}
            <p>
              {workshop.seatsLeft === 0
                ? "This workshop is full"
                : workshop.seatsLeft + " seats left"}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

The constant pageStatus makes it easy to try each screen. In a real app, the status and data usually come from state or from the code that loads the data. This example keeps them as constants so you can focus on the conditions first.

The first if checks whether the request is still loading. When its condition is true, return immediately sends that loading screen back to React and the component stops running. The later checks work the same way. Only when the page is successful and has workshops does execution reach the final return.

The order makes the branches clear: handle loading, handle failure, handle a successful but empty result, then show the successful list. The final guard handles an unexpected status instead of silently showing a misleading list. If you add a new status later, decide explicitly what the user should see for it.

The role="status" attribute gives assistive technology a polite update for loading. role="alert" communicates an important error. The empty message is ordinary content because it is useful information, but it does not need to interrupt the user.

The example uses map() to turn each workshop object into a list item. Each key is a stable identifier so React can match list items when the list changes. The conditional rendering lesson here is that each workshop can also show a featured label or a seat message based on its data.

To test the complete screen, set pageStatus to "loading", then "error", then "success". For the empty state, keep the status at "success" and temporarily change workshops to an empty array. The matching branch should appear each time.

---

## Choose the simplest condition that fits

Use if with an early return when the whole result changes, especially for loading, error, empty, and success states. Each branch can have its own heading, message, and layout without nesting one condition inside another.

Use a ternary when one place in the JSX must show one of two alternatives:

    <p>{isRegistered ? "You are registered" : "Registration is open"}</p>

The condition goes before ?, the true result goes after ?, and the false result goes after :. Both outcomes are visible in the code, which makes this useful when neither outcome should be omitted.

Use && when content should appear only when a boolean condition is true:

    {workshop.featured && <p>Featured workshop</p>}

When workshop.featured is false, the expression does not add visible content. When it is true, React renders the paragraph. This works well for a small optional label or hint.

If a conditional expression gets long or you need to check several related facts, calculate a value before the JSX or use if statements. Avoid stacking ternaries inside ternaries. A few extra lines are easier to update than a dense expression that hides the possible outcomes.

---

## Let a user action change the condition

A condition can read a prop or data value, or it can read state that changes after an interaction. This small example uses a button to change a registration state and show the matching message:

```jsx
import { useState } from 'react';

function RegistrationNotice() {
  const [isRegistered, setIsRegistered] = useState(false);

  function handleClick() {
    setIsRegistered((currentValue) => !currentValue);
  }

  return (
    <section>
      <button type="button" onClick={handleClick}>
        {isRegistered ? 'Cancel reservation' : 'Reserve a place'}
      </button>

      {isRegistered ? (
        <p role="status">Your place is reserved.</p>
      ) : (
        <p>Choose a place to reserve your spot.</p>
      )}
    </section>
  );
}
```

`isRegistered` starts as `false`, so React shows the invitation. The click handler asks React to change it to the opposite value. React renders the component again, and the ternary chooses the message for the new value. Do not change the state variable directly; call its setter.

When a conditional branch is removed, React also removes the elements and components inside that branch. If you hide a form this way, its local state is discarded and starts fresh when it is rendered again. If the interface should hide content while keeping it mounted, keep the component in the JSX and use a `hidden` attribute or a CSS class instead.

The event handler is only one way for a condition to change. In an app, conditions can also depend on updated props, data returned from a request, or other state.

---

## Handle empty results and hidden content deliberately

An empty array is a valid result, but an empty list alone can look like a broken page. Check the array length after confirming the request succeeded, and show a helpful message when there is nothing to list:

    if (pageStatus === "success" && workshops.length === 0) {
      return <p>No workshops are scheduled yet.</p>;
    }

Keep this check after loading and error checks. If you show the empty message before checking the request status, a still-loading request with an initially empty array could be described incorrectly as having no results.

Sometimes a small component should intentionally display nothing. A component may return null when it has no useful content for the current item:

```jsx
function FeaturedLabel({ featured }) {
  if (!featured) {
    return null;
  }

  return <span>Featured</span>;
}
```

Returning null omits that component's content. Use it for optional UI such as a badge. For page states such as loading, failure, or no results, give the person useful feedback instead of leaving a blank area.

---

## Common mistakes and fixes

### Putting an if statement inside JSX

**Problem:** JSX braces accept JavaScript expressions, but if is a statement and does not produce a value to insert.

**Fix:** Put the if before return, or use a ternary expression inside JSX when there are exactly two short outcomes.

### Rendering a number with &&

**Problem:** items.length && <p>Results found</p> renders 0 when the array is empty. JavaScript returns the left operand when it is falsy, and React renders the number 0 as text.

**Fix:** Make the condition a comparison that results in true or false:

    {items.length > 0 && <p>Results found</p>}

### Showing the wrong state

**Problem:** A loading request has no results yet, but the screen says the list is empty.

**Fix:** Check the status first, and check for an empty array only after success. Treat loading, failure, empty success, and populated success as distinct situations.

### Hiding an error without telling the user

**Problem:** Returning null for a failed request leaves no explanation and no next step.

**Fix:** Render a short error message. Add a retry action only when the app has a real retry handler to run.

### Nesting too many conditions

**Problem:** A long chain of ternaries becomes hard to scan and easy to get wrong.

**Fix:** Use named boolean values for simple facts, or use separate early returns for the main screen states.

---

## Practice

1. Change pageStatus to "loading". Confirm that only the loading message appears.
2. Change it to "error". Confirm the error message is announced and the workshop list is not shown.
3. Change it back to "success", then temporarily set workshops to an empty array. Confirm that the empty message appears.
4. Set the second workshop's seatsLeft to 2. Confirm that its message changes from full to 2 seats left.
5. Add featured: true to the second workshop and check that the featured label appears only for that item.
6. Try a status such as "refreshing". Confirm the fallback appears, then decide whether your own app should support that state differently.

**Check your result:** The loading, error, empty, and populated screens should each show only the message or content appropriate to that situation. The seat message and featured label should respond to their own workshop data.

---

## Quick self-check

1. Why can an if statement not be typed directly inside JSX braces?
2. Which pattern is easiest to read when a whole component has a loading screen and an error screen?
3. What does the optional notice condition display when hasNotice is false?
4. Why can a condition based directly on unreadCount display 0?
5. When should you show an empty state instead of a loading state?
6. What does returning null do, and when is it a poor choice?

**Answers:** if is a statement, so put it in JavaScript control flow before the JSX return. Early returns are clear for complete screen states. A false && condition adds no visible content. If unreadCount is 0, the expression evaluates to 0, which React renders as text; compare it with unreadCount > 0 instead. Show an empty state only after a successful result contains no items. Returning null omits a component's content; it is a poor choice for an error or loading state when the user needs feedback.

---

## Summary

- Conditional rendering uses JavaScript to choose the JSX for the current situation.
- Use early returns to keep loading, error, empty, and successful screen states separate.
- Use a ternary for two short alternatives and && for optional content.
- Make && conditions boolean when starting from a number, because 0 is visible text in React.
- Check request status before checking whether successful data is empty.
- Return null only when omitting a small component is the intended result.
- Keep branches readable and tell users what happened when content cannot be shown.

You can now choose a clear conditional pattern for fixed data or state. When an event changes that state, React renders the branch that matches the new value.

<hr>

<a href="018-jsx-attributes-in-react.md"><img align="left" src="nav/previous-jsx-attributes-conditional.svg" alt="&#8592; Previous: JSX attributes in React"></a>
<a href="020-react-components.md"><img align="right" src="nav/next-react-components.svg" alt="Next: React components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
