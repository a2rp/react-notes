# 011 - JavaScript Destructuring in React

**Course section:** JavaScript for React<br>
**Prerequisites:** JavaScript objects and arrays, function parameters, and basic React props.<br>
**Core idea:** Destructuring reads selected values from an object by property name or from an array by position, giving those values local variable names you can use in components.

<hr>

<a href="010-rendering-lists-with-map-in-react.md"><img align="left" src="nav/previous-rendering-lists.svg" alt="&#8592; Previous: Render lists with map() in React"></a>
<a href="012-spread-syntax-in-react.md"><img align="right" src="nav/next-spread-syntax.svg" alt="Next: Spread syntax in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

React components receive objects as props, and Hooks such as `useState` return arrays. You could read each value with repeated property names or numeric indexes, but that gets harder to follow as a component grows. Destructuring lets you name the values you need close to where you use them.

Chapter 006 introduced the basic patterns. Here you will practice choosing clear local names, supplying defaults, safely reading optional nested data, and understanding the ordered values returned by a Hook.

---

## What you will learn

- Read object properties by name and array values by position.
- Rename a property while destructuring it.
- Set defaults for missing or `undefined` values.
- Safely destructure optional nested data from props.
- Read the current value and setter from `useState` in the right order.
- Recognize that destructuring creates local bindings and does not copy or change the source object.

---

## Destructure an object by property name

An object stores values under property names. Destructuring copies selected property values into local variables with matching names:

```js
const member = {
  name: "Rina Patel",
  city: "Pune",
  role: "Workshop host",
};

const { name, role } = member;

console.log(name); // Rina Patel
console.log(role); // Workshop host
```

The property names in `{ name, role }` select the values. The object property order does not matter, and properties you do not list are simply not assigned to local variables.

This is shorthand for writing separate property reads:

```js
const name = member.name;
const role = member.role;
```

Destructuring does not remove those properties from `member`, modify the object, or make a deep copy. It creates local bindings for the selected values.

---

## Choose a clearer local name

Sometimes a property name is too short or conflicts with another variable. Use `propertyName: localName` to read one property into a differently named local variable:

```js
const member = {
  name: "Rina Patel",
  role: "Workshop host",
};

const { name: displayName, role: memberRole } = member;

console.log(displayName); // Rina Patel
console.log(memberRole); // Workshop host
```

In this pattern, `name` is the property to read and `displayName` is the variable created. There is no local variable named `name` unless you declare one separately.

---

## Destructure props and set useful defaults

Props arrive together as an object. A component can select the properties it uses in its parameter list. A default after a property is used if the prop is missing or its value is `undefined`:

```jsx
function MemberBadge({ name, role = "Member" }) {
  return (
    <article>
      <h2>{name}</h2>
      <p>{role}</p>
    </article>
  );
}
```

For example, `<MemberBadge name="Rina Patel" />` shows `Member` for the role. If the parent passes `role="Workshop host"`, that value is used instead.

You can rename a prop and provide a default in the same pattern:

```jsx
function MemberBadge({ name: displayName, role = "Member" }) {
  return (
    <article>
      <h2>{displayName}</h2>
      <p>{role}</p>
    </article>
  );
}
```

Use a default to make an optional prop useful. Do not add defaults to required data just to hide a missing value that should instead be fixed by the parent.

---

## Read optional nested props safely

An API response or optional prop may not contain every nested object. Destructuring a property from `undefined` or `null` throws an error, so provide a fallback before reading deeper fields:

```js
const account = undefined;

const { profile = {} } = account ?? {};
const { displayName = "Guest", city = "Location not provided" } = profile ?? {};

console.log(displayName); // Guest
console.log(city); // Location not provided
```

`?? {}` uses an empty object only when the value on the left is `null` or `undefined`. The property defaults apply when `displayName` or `city` is missing or `undefined`. If a property is explicitly `null`, its default is not used.

The same approach works in a component. This complete example handles a missing account, a missing profile, and missing profile fields:

**File: `src/App.jsx`**

```jsx
function AccountCard({ account, heading = "Account" }) {
  const { profile = {} } = account ?? {};
  const {
    displayName = "Guest",
    city = "Location not provided",
  } = profile ?? {};

  return (
    <article>
      <h1>{heading}</h1>
      <p>{displayName}</p>
      <p>{city}</p>
    </article>
  );
}

export default function App() {
  const account = {
    profile: {
      displayName: "Rina Patel",
      city: "Pune",
    },
  };

  return (
    <main>
      <AccountCard account={account} heading="Member profile" />
    </main>
  );
}
```

Place the code in the Vite project's `src/App.jsx`. The screen should show the heading `Member profile`, the name `Rina Patel`, and the city `Pune`. Try passing `account={undefined}` to see the fallback text. The component stays readable because it handles the outer object before reading its nested fields.

---

## Destructure an array by position

Array destructuring assigns values according to their positions. The first variable receives index `0`, the second receives index `1`, and so on:

```js
const coordinates = [18.52, 73.85];
const [latitude, longitude] = coordinates;

console.log(latitude); // 18.52
console.log(longitude); // 73.85
```

Unlike object destructuring, array names do not match property names because array positions have no names. The order in the pattern matters.

Skip a position by leaving an empty slot between commas, or collect the remaining values with `...rest`:

```js
const rgb = [34, 90, 160];
const [red, , blue] = rgb;
const [firstChannel, ...otherChannels] = rgb;

console.log(blue); // 160
console.log(otherChannels); // [90, 160]
```

Use these patterns when the array order is part of its meaning. For a list of records with named fields, prefer objects so the code does not rely on remembering positions.

---

## Understand defaults in destructuring

An object property or array position can have a default. JavaScript uses it when that value is missing or `undefined`:

```js
const settings = { theme: undefined, language: null };
const { theme = "system", language = "English" } = settings;

console.log(theme); // system
console.log(language); // null
```

The `language` default is not used because `null` is an explicit value. If both `null` and `undefined` should use a fallback, use nullish coalescing after destructuring:

```js
const selectedLanguage = language ?? "English";
```

Array defaults are positional too:

```js
const [primaryColor = "navy", secondaryColor = "silver"] = ["teal"];

console.log(primaryColor); // teal
console.log(secondaryColor); // silver
```

---

## Read values returned by `useState`

`useState` returns an array containing the current state value and its setter function. Array destructuring gives each position a meaningful name:

**File: `src/App.jsx`**

```jsx
import { useState } from "react";

export default function App() {
  const [attendeeCount, setAttendeeCount] = useState(0);

  function handleAddAttendee() {
    setAttendeeCount((currentCount) => currentCount + 1);
  }

  return (
    <main>
      <h1>Workshop registration</h1>
      <p>Registered attendees: {attendeeCount}</p>
      <button onClick={handleAddAttendee}>Add attendee</button>
    </main>
  );
}
```

The first array item is the current count; the second is the function that requests a state update. The names are chosen by you, but keep the positions in this order. Calling the setter makes React render again with the updated value. This example uses an updater function because the next count is based on the previous count.

This same array pattern appears with other Hooks that return a fixed sequence of values. Read the Hook's documentation to learn what each position means before naming the variables.

---

## Avoid common destructuring mistakes

| Mistake | Why it fails | Better approach |
| --- | --- | --- |
| Writing `{ displayName }` when the object only has `name` | Object patterns select property names, not similar names | Use `{ name: displayName }` |
| Swapping names in an array pattern | Array values are selected by position | Keep the variables in the same order as the returned values |
| Assuming a default handles `null` | A default applies to missing or `undefined` values, not `null` | Use `value ?? fallback` when both nullish values need a fallback |
| Destructuring from a possibly missing object | Reading a property from `null` or `undefined` throws | Fall back to `{}` before destructuring nested data |
| Renaming a property and then using the old name | The pattern creates only the chosen local name | Use the alias name in the rest of the function |
| Expecting destructuring to clone an object | The selected value can still refer to the original nested object | Make a deliberate copy when an independent object is needed |

---

## Practice

1. Create a `workshop` object with `title`, `duration`, and `location`. Destructure `title` and `location`, then print them. The object should still contain all three properties.
2. Rename `title` to `workshopName` in the destructuring pattern. Use `workshopName` in a message and confirm it contains the original title.
3. Write a `WorkshopLabel` component that receives `{ title, duration = 30 }`. Render it once without `duration` and once with `duration={45}`. Confirm the two outputs show 30 and 45 minutes.
4. Destructure `latitude` and `longitude` from a two-item array, then swap the array values and observe that the local values follow their positions.
5. In the `AccountCard` example, remove `profile`, then remove `displayName`. Confirm that the fallbacks appear instead of an exception.
6. In the registration example, click `Add attendee` twice. The displayed count should change from 0 to 2.

---

## Quick self-check

1. Does object destructuring match property order or property names?
2. Does array destructuring match names or positions?
3. What does `{ name: displayName }` mean?
4. When does a destructuring default apply, and does it replace `null`?
5. Which value comes first in `[attendeeCount, setAttendeeCount]` from `useState`?

**Answers:** Objects use property names and ignore their order. Arrays use positions, so order matters. `{ name: displayName }` reads the object's `name` property into a local variable called `displayName`. A default applies when the value is missing or `undefined`, not when it is `null`. The current state value comes first and the setter comes second.

---

## Summary

- Object destructuring selects properties by name; array destructuring selects values by position.
- Use `property: localName` when a different local variable name makes code clearer.
- Defaults handle missing or `undefined` values. They do not replace `null`.
- Use a nullish fallback before destructuring an object that may be `null` or `undefined`.
- Destructuring creates local bindings; it does not remove properties or deep-copy objects.
- `useState` returns the current value first and the setter second.

You can now read data and Hook results with clear local names, and handle optional values without making components fragile.

<hr>

<a href="010-rendering-lists-with-map-in-react.md"><img align="left" src="nav/previous-rendering-lists.svg" alt="&#8592; Previous: Render lists with map() in React"></a>
<a href="012-spread-syntax-in-react.md"><img align="right" src="nav/next-spread-syntax.svg" alt="Next: Spread syntax in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
