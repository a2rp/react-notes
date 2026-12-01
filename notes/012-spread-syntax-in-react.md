# 012 - Spread Syntax in React

**Course section:** JavaScript for React<br>
**Prerequisites:** JavaScript arrays and objects, `map()`, props, and basic state.<br>
**Core idea:** Spread syntax expands array items or object properties into a new value. In React, it is useful for combining data, making immutable state updates, and passing a group of props.

<hr>

<a href="011-javascript-destructuring-in-react.md"><img align="left" src="nav/previous-spread-destructuring.svg" alt="&#8592; Previous: JavaScript destructuring in React"></a>
<a href="013-javascript-modules-in-react.md"><img align="right" src="nav/next-javascript-modules.svg" alt="Next: JavaScript modules in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

JavaScript uses three dots (`...`) in several places. In a spread expression, the dots expand the contents of an array or object into a new array, object, function call, or JSX element. This is especially useful in React because state should be replaced with a new value when it changes.

Chapter 006 introduced the basic copy patterns. This chapter focuses on how spread behaves in real updates, how object property order affects the result, and how to pass grouped props without accidentally overriding the value you intended.

---

## What you will learn

- Tell where spread syntax expands array items and object properties.
- Combine arrays and place new values at a chosen position.
- Merge objects and predict which value wins when properties repeat.
- Update object and array state without mutating existing values.
- Explain why spread makes a shallow copy rather than a deep copy.
- Pass a group of props in JSX and control which values take precedence.

---

## Recognize spread syntax

In an array literal, spread inserts the values from an iterable, such as an array:

```js
const morningTasks = ["Open the workshop", "Check safety gear"];
const afternoonTasks = ["Clean the benches"];

const allTasks = [...morningTasks, ...afternoonTasks];

console.log(allTasks);
// ["Open the workshop", "Check safety gear", "Clean the benches"]
```

The new array contains the values in the order they appear. `morningTasks` and `afternoonTasks` stay unchanged.

In an object literal, spread copies enumerable own properties from an object into the new object:

```js
const basicMember = { name: "Rina", role: "Member" };
const contactInfo = { email: "rina@example.com" };

const member = { ...basicMember, ...contactInfo };

console.log(member);
// { name: "Rina", role: "Member", email: "rina@example.com" }
```

Spread does not mean the same thing in every place. In a function call, it can provide array values as separate arguments:

```js
const scores = [68, 92, 81];
const highestScore = Math.max(...scores);

console.log(highestScore); // 92
```

The same `...` can also collect values on the left side of a destructuring pattern. That is rest syntax, which Chapter 011 covered. Spread expands values; rest collects them.

---

## Combine arrays and choose item order

Use spread to copy an array, join arrays, or add an item at the beginning or end:

```js
const requiredTasks = ["Check exits", "Test the alarm"];
const optionalTasks = ["Organize supplies"];

const everyTask = [...requiredTasks, ...optionalTasks];
const tasksWithNewFirst = ["Unlock the storage room", ...everyTask];
const tasksWithNewLast = [...everyTask, "Turn off the lights"];
```

The position of each spread expression determines the resulting order. A new array is created each time, so the source arrays keep their original items.

To insert a value in the middle, combine slices from before and after the insertion point:

```js
const stations = ["Cutting", "Sanding", "Finishing"];
const insertAt = 1;

const updatedStations = [
  ...stations.slice(0, insertAt),
  "Measuring",
  ...stations.slice(insertAt),
];

console.log(updatedStations);
// ["Cutting", "Measuring", "Sanding", "Finishing"]
```

`slice()` returns the selected part without changing `stations`. The two spreads place those parts around the inserted value.

---

## Merge objects and understand overwrite order

When two objects contain the same property, the value spread later in the object literal wins:

```js
const defaultCard = { tone: "neutral", compact: false };
const profileCard = { tone: "highlight", title: "Workshop host" };

const cardOptions = { ...defaultCard, ...profileCard };

console.log(cardOptions);
// { tone: "highlight", compact: false, title: "Workshop host" }
```

`profileCard.tone` replaces `defaultCard.tone` because `profileCard` comes later. Reverse the order to let the defaults replace matching custom values:

```js
const forcedNeutralOptions = { ...profileCard, ...defaultCard };
// forcedNeutralOptions.tone is "neutral"
```

You can also put a specific value after a spread to make that property explicit:

```js
const readOnlyCard = { ...profileCard, compact: true };
```

This is useful for configuration and UI options. Always check the order when a value unexpectedly keeps an earlier or later setting.

---

## Update object state by creating a new object

Treat an object stored in React state as read-only. Do not assign directly to one of its properties. Instead, use the setter with a new object that contains the old properties and the changed value:

```jsx
setProfile((currentProfile) => ({
  ...currentProfile,
  city: "Pune",
}));
```

The spread keeps the other profile fields. The `city` property comes after it, so the new city replaces the old one. The updater form receives the latest state value and returns the next state.

For nested objects, copy each level between the state root and the field you change:

```jsx
setProfile((currentProfile) => ({
  ...currentProfile,
  preferences: {
    ...currentProfile.preferences,
    emailUpdates: false,
  },
}));
```

The outer copy gives React a new state object. The inner copy gives it a new `preferences` object. Other properties remain available, while the previous state objects are left untouched.

Here is a complete form that uses the same pattern for top-level and nested fields:

**File: `src/App.jsx`**

```jsx
import { useState } from "react";

const initialMember = {
  displayName: "Rina Patel",
  profile: {
    city: "Pune",
  },
  preferences: {
    emailUpdates: true,
  },
};

export default function App() {
  const [member, setMember] = useState(initialMember);

  function handleNameChange(event) {
    const displayName = event.target.value;

    setMember((currentMember) => ({
      ...currentMember,
      displayName,
    }));
  }

  function handleCityChange(event) {
    const city = event.target.value;

    setMember((currentMember) => ({
      ...currentMember,
      profile: {
        ...currentMember.profile,
        city,
      },
    }));
  }

  function handleEmailUpdatesChange(event) {
    const emailUpdates = event.target.checked;

    setMember((currentMember) => ({
      ...currentMember,
      preferences: {
        ...currentMember.preferences,
        emailUpdates,
      },
    }));
  }

  return (
    <main>
      <h1>Member preferences</h1>

      <label htmlFor="display-name">Display name</label>
      <input
        id="display-name"
        value={member.displayName}
        onChange={handleNameChange}
      />

      <label htmlFor="member-city">City</label>
      <input
        id="member-city"
        value={member.profile.city}
        onChange={handleCityChange}
      />

      <label htmlFor="email-updates">
        <input
          id="email-updates"
          type="checkbox"
          checked={member.preferences.emailUpdates}
          onChange={handleEmailUpdatesChange}
        />
        Receive email updates
      </label>

      <p aria-live="polite">
        {member.displayName} lives in {member.profile.city}.
      </p>
    </main>
  );
}
```

Place this in the Vite project's `src/App.jsx`. Edit either text field or toggle the checkbox. Each interaction creates a new state object; changing `city` or `emailUpdates` also creates a new nested object while preserving the other fields. The text below the form updates with the current name and city.

---

## Update an array in state

Use a new array when adding an item to array state. Do not call a mutating method such as `push()` on the current state array:

```jsx
setTasks((currentTasks) => [
  ...currentTasks,
  { id: "task-4", title: "Put tools away", done: false },
]);
```

The existing tasks are expanded into the new array, followed by the new task. To update one object in the array, make a new array with `map()` and a new object for the matching task:

```jsx
setTasks((currentTasks) =>
  currentTasks.map((task) =>
    task.id === taskId
      ? { ...task, done: true }
      : task
  )
);
```

Unchanged task objects can be returned as they are. The task being updated gets a new object, so the old state object is not changed. To remove an item, use `filter()` to return a new array without that item:

```jsx
setTasks((currentTasks) =>
  currentTasks.filter((task) => task.id !== taskId)
);
```

These patterns work together: `map()` replaces, `filter()` removes, and spread is useful for adding a new item or copying the object being changed. Chapter 010 explains rendering the resulting list with keys.

---

## Use spread in JSX props

JSX lets you spread an object into a component's props. This is useful when a reusable component needs to pass through a prepared group of attributes:

```jsx
function EmailField() {
  const commonInputProps = {
    name: "email",
    type: "text",
    autoComplete: "email",
  };

  return (
    <label htmlFor="member-email">
      Email address
      <input
        {...commonInputProps}
        id="member-email"
        type="email"
      />
    </label>
  );
}
```

The input receives the attributes from `commonInputProps` and the explicit `id`. The explicit `type="email"` overrides the earlier `type="text"`. Put explicit props after the spread when they should override a value from the object:

```jsx
<button {...buttonProps} type="button">
  Save draft
</button>
```

If `buttonProps.type` is different, the explicit `type="button"` wins because it appears later. If the spread is placed after the explicit attribute, the value from the spread wins instead.

Only spread values intended for that component or HTML element. For example, a styling value like `variant="quiet"` belongs on your own `Button` component, but should not be blindly passed to a native `<button>` as an unsupported custom attribute.

---

## Understand the shallow-copy limit

Spread creates a new outer array or object, but it does not recursively copy nested objects. This is called a shallow copy:

```js
const originalProfile = {
  name: "Rina",
  address: { city: "Pune" },
};

const shallowCopy = { ...originalProfile };

console.log(shallowCopy !== originalProfile); // true
console.log(shallowCopy.address === originalProfile.address); // true
```

The two outer objects are different, but their `address` property points to the same nested object. To create an updated profile without changing the original address, copy that nested level too:

```js
const nextProfile = {
  ...originalProfile,
  address: {
    ...originalProfile.address,
    city: "Mysuru",
  },
};

console.log(originalProfile.address.city); // Pune
console.log(nextProfile.address.city); // Mysuru
```

Copy only the path you need to change. Spread is not a general deep-cloning tool, and object values that you do not copy remain shared references.

---

## Common spread mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Changing an array with `push()` and then passing that same array to state | The existing array was mutated instead of replaced | Create a new array with spread or use `map()` and `filter()` |
| Writing `{ city: "Pune", ...profile }` when Pune must win | A later `profile.city` overwrites the earlier value | Put the intended winning property after the spread |
| Copying only the outer object before changing a nested field | The nested object is still shared with the old state | Copy every level on the path to the changed field |
| Assuming `[...items]` also copies each object inside the array | The new array still contains the same object references | Create a new object for each item that changes |
| Spreading a plain object into an array, such as `[...profile]` | Ordinary objects are not iterable | Use object spread in an object literal: `{ ...profile }` |
| Spreading arbitrary props onto a native element | App-only props may become unwanted DOM attributes | Select the supported props or pass them to a custom component |

---

## Practice

1. Combine two arrays of workshop stations. Add one station at the start and another at the end. Check that the original arrays are unchanged.
2. Merge a default style object with a card-specific style. Set the same property in both objects, then move the spreads to see which value wins.
3. Extend the profile updater to change a user's display name. Confirm that the other profile fields remain present.
4. In an array state update, add one task, mark one task complete with `map()` and object spread, and remove one task with `filter()`.
5. Copy an object that contains a nested object. Check the nested reference with `===`, then copy that nested level before changing it.
6. Give a button spread props containing `type="submit"`, then add `type="button"` after the spread. Confirm which value the element receives.

You are ready to continue when you can predict the result of each spread order, update nested state without mutation, and explain which values a shallow copy still shares.

---

## Quick self-check

1. What does array spread add to a new array?
2. When two spread objects contain the same property, which value remains?
3. Why does updating a nested state field require copying more than the outer object?
4. Does `[...tasks]` copy each object inside `tasks`?
5. In `<button {...props} type="button">`, which `type` value wins if `props` contains a different one?

**Answers:** Array spread adds the iterable's values in order. The last value for a property wins. Each changed object along the path must be new so the previous state is not mutated. No, the new array holds the same object references unless you copy changed objects too. The explicit `type="button"` wins because it comes after the spread.

---

## Summary

- Array spread expands values into a new array; object spread copies properties into a new object.
- The order of values and object spreads controls the final result.
- Replace React state with a new array or object instead of mutating the current one.
- Use `map()` to replace an array item, `filter()` to remove one, and spread to add or copy values.
- Copy every nested level that must change. Spread only makes a shallow copy.
- In JSX, put explicit props after a spread when those explicit values must take precedence.
- Use rest syntax to collect values; use spread syntax to expand them.

You can now use spread deliberately to combine data, update React state, and pass props while keeping object order and shallow copying in mind.

<hr>

<a href="011-javascript-destructuring-in-react.md"><img align="left" src="nav/previous-spread-destructuring.svg" alt="&#8592; Previous: JavaScript destructuring in React"></a>
<a href="013-javascript-modules-in-react.md"><img align="right" src="nav/next-javascript-modules.svg" alt="Next: JavaScript modules in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
