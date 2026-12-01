# 022 - Passing Props to React Components

**Course section:** Reusable components<br>
**Prerequisites:** JSX, function components, arrays, objects, and basic state. See [React components](020-react-components.md) and [rendering lists](010-rendering-lists-with-map-in-react.md) for related foundations.<br>
**Core idea:** Props are inputs a parent gives a child. They let one component display different data or report an action without owning the parent's data.

<hr>

<a href="021-react-class-components-and-lifecycle.md"><img align="left" src="nav/previous-react-props.svg" alt="&#8592; Previous: React class components and lifecycle"></a>
<a href="023-destructuring-props-in-react-components.md"><img align="right" src="nav/next-props-destructuring.svg" alt="Next: Destructuring props in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A reusable component should not need its content hard-coded into its function. A parent can give it a title, details, status, or callback as props. This chapter builds workshop cards from data and lets each card report a selection to its parent.

---

## What you will learn

- Pass strings, numbers, booleans, objects, arrays, and functions through JSX.
- Read props from the component parameter and choose clear prop names.
- Set a useful default for an optional prop.
- Keep data flowing from parent to child and request changes with callback props.
- Avoid common mistakes such as changing props or confusing `key` with a regular prop.

---

## Props are component inputs

When you write a component as a JSX tag, the attributes you add become props for that component. A function component receives one props object as its parameter:

```jsx
function SessionTitle(props) {
  return <h2>{props.title}</h2>;
}

function App() {
  return <SessionTitle title="Design review" />;
}
```

`App` is the parent. It supplies the `title` prop, and `SessionTitle` reads it. The child can display that value without knowing where it came from.

Most components destructure the props they use so the function can refer to each value by name:

```jsx
function SessionTitle({ title }) {
  return <h2>{title}</h2>;
}
```

This is equivalent to receiving `props` and reading `props.title`. Use names that explain the value, such as `title`, `durationMinutes`, or `isSelected`. A child receives only the props that its parent passes.

---

## Pass fixed and changing values

A quoted JSX attribute passes a string. Put a JavaScript expression inside braces to pass a number, a variable, a calculation, an object, an array, a boolean, or a function:

```jsx
<SessionBadge
  title="Accessible forms"
  durationMinutes={45}
  isFeatured={true}
/>
```

A boolean prop can use the shorter form when its value is true:

```jsx
<SessionBadge isFeatured />
```

To pass false, write it explicitly:

```jsx
<SessionBadge isFeatured={false} />
```

Without braces, `durationMinutes="45"` passes a string, not the number `45`. Use the correct type because the component may calculate with the value or pass it to another API.

Curly braces mean "evaluate this JavaScript expression." To pass an object literal, the JSX expression has an outer pair of braces and the JavaScript object has its own braces:

```jsx
<SessionCard session={{ title: 'Accessible forms', durationMinutes: 45 }} />
```

In normal application code, it is often clearer to define the object in the parent and pass the variable:

```jsx
const session = {
  title: 'Accessible forms',
  durationMinutes: 45,
};

<SessionCard session={session} />
```

Arrays and functions are values too, so they can be passed with braces:

```jsx
<SkillList skills={['labels', 'validation', 'feedback']} />
<SaveButton onSave={saveDraft} />
```

The `onSave` prop receives the function itself. Writing `onSave={saveDraft()}` would call it while rendering and pass its return value instead.

---

## Build reusable workshop cards

Create `src/App.jsx` in a React project. The parent owns the workshop data and selected ID. Each child card receives one workshop object, whether it is selected, and a callback to request selection.

```jsx
import { useState } from 'react';

const workshops = [
  {
    id: 'forms',
    title: 'Build accessible forms',
    description: 'Practice labels, validation, and clear feedback.',
    durationMinutes: 45,
    skills: ['labels', 'validation', 'feedback'],
  },
  {
    id: 'components',
    title: 'Compose React components',
    description: 'Split a page into small parts with clear jobs.',
    durationMinutes: 60,
    skills: ['props', 'composition', 'reuse'],
  },
];

function WorkshopCard({ workshop, isSelected = false, onChoose }) {
  return (
    <article>
      <h2>{workshop.title}</h2>
      <p>{workshop.description}</p>
      <p>Duration: {workshop.durationMinutes} minutes</p>

      <ul>
        {workshop.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onChoose(workshop.id)}
      >
        {isSelected ? 'Selected' : 'Choose workshop'}
      </button>
    </article>
  );
}

function App() {
  const [selectedId, setSelectedId] = useState(null);
  const selectedWorkshop = workshops.find(
    (workshop) => workshop.id === selectedId
  );

  return (
    <main>
      <h1>Choose a workshop</h1>

      <section aria-label="Available workshops">
        {workshops.map((workshop) => (
          <WorkshopCard
            key={workshop.id}
            workshop={workshop}
            isSelected={selectedId === workshop.id}
            onChoose={setSelectedId}
          />
        ))}
      </section>

      <p aria-live="polite">
        {selectedWorkshop
          ? 'Selected: ' + selectedWorkshop.title
          : 'Choose a workshop to see your selection.'}
      </p>
    </main>
  );
}

export default App;
```

Each `WorkshopCard` receives the same three props but a different `workshop` object. That lets one component describe both cards. The `skills` array is data inside the object, and the card maps it to list items.

The parent owns `selectedId` because the selection affects both the card button and the message below the cards. It passes `isSelected` as a boolean and passes `setSelectedId` as the `onChoose` function. When a card is clicked, it calls `onChoose(workshop.id)`. The parent state changes, React renders again, and the updated boolean and message flow back down as props.

`aria-pressed` tells assistive technology whether each selection button is currently pressed. The visible button label also changes, so the result is clear without relying on color.

---

## Give optional props a default

A component can set a fallback in its destructured parameter:

```jsx
function Notice({ message, tone = 'information' }) {
  return <p data-tone={tone}>{message}</p>;
}
```

If the parent omits `tone`, or passes `tone={undefined}`, the component uses `'information'`. If the parent passes `tone={null}`, the default does not apply. Choose defaults that represent a sensible ordinary case. Do not give a required value a made-up fallback that could hide a missing prop.

A default only applies inside this component. It does not add an attribute to the JSX used by the parent.

---

## Props flow down, callbacks report actions up

Props describe information a child receives for rendering. Treat them as read-only. Do not assign to a prop or mutate an object or array received through a prop:

```js
// Do not do this inside a child component.
workshop.title = 'Different title';
workshop.skills.push('new skill');
```

If the child needs to request a change, the parent can pass a function. The child calls that function when the user acts, and the parent decides whether and how to update its state. In the workshop example, `onChoose` is the request and `setSelectedId` performs the state update.

When a parent changes a prop, the child receives the new value on its next render. If the parent passes the same object and then mutates one of its fields, it has changed data in place and made the data flow harder to reason about. Prefer creating a new object or array when updating parent state.

Do not copy every prop into child state. Read the prop directly when rendering. Keep a separate state value only when the child needs to track a distinct piece of information, such as a draft that the user is editing.

---

## Keep component props clear

A component's props form the small interface between its parent and child. A few habits make that interface easier to use:

- Pass only the values the component needs.
- Choose names that describe purpose and type, such as `isSelected`, `durationMinutes`, or `onChoose`.
- Prefer explicit props over forwarding an unknown bundle of props through several components.
- Pass a callback when a child action needs to affect parent-owned state.
- Keep data that changes together in one object when that makes the component call easier to read.
- Avoid passing values that the child can calculate from props it already has.

React uses `key` specially when it renders a list. In the example, `key={workshop.id}` helps React match cards as the list changes. `key` is not included in the child's props. If the child needs an ID, it can read `workshop.id` from the `workshop` prop, or the parent can pass a separate prop such as `workshopId`.

Nested JSX content is also received through a special prop named `children`. It is useful for wrapper components, such as a panel that accepts its content from the parent. It follows the same parent-to-child data flow and is covered in more detail in its own topic.

---

## Common prop mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Passing `count="3"` when the component needs a number. | The value is text, so numeric operations may behave differently. | Pass `count={3}`. |
| Passing `onChoose={chooseWorkshop()}`. | The function runs during rendering instead of after a click. | Pass `onChoose={chooseWorkshop}` or call it inside an event callback. |
| Changing `props.title` or editing an object received through props. | The parent remains the source of that data, and in-place changes make updates unpredictable. | Ask the parent to update its state through a callback. |
| Expecting `key` to be available as `props.key`. | React consumes the key for list reconciliation. | Pass a separate ID prop if the component needs one. |
| Passing many unrelated values through a child that does not use them. | The child interface becomes noisy and difficult to understand. | Pass only the values needed at that level, or reconsider the component boundaries. |

---

## Practice

Extend the workshop page:

1. Add a third workshop with a different duration and at least two skills.
2. Add an optional `isPopular` prop to `WorkshopCard`, defaulting to `false`, and show a short text label only when it is true.
3. Add a `capacity` number to each workshop object and display it from the child component.
4. Change the selection message so it also shows the selected workshop's duration.

**Check your result:** All three cards show their own title, description, skills, and capacity. Only the popular card shows its label. Selecting any card changes the button state and the message below the list.

---

## Quick self-check

1. Where does a function component receive its props?
2. How do you pass a number or variable instead of a string?
3. What is the difference between `isSelected` and `isSelected={false}`?
4. Why should a child treat object props as read-only?
5. How can a child request that its parent update state?
6. Can the child read the special `key` used while mapping a list?

**Answers:** A function component receives one props object as its parameter, often destructured. Use braces, as in `size={32}` or `size={imageSize}`. A bare boolean prop passes `true`; the explicit form passes `false`. Mutating an object from props bypasses the parent's state update and makes data flow harder to track. The parent can pass a callback prop for the child to call. No, React consumes `key`; pass a separate ID when the component needs it.

---

## Summary

- Props are inputs passed from a parent to a child through JSX attributes.
- Use quotes for string literals and braces for JavaScript expressions such as numbers, variables, objects, arrays, booleans, and functions.
- Destructure the props a component uses, and give optional props a meaningful default when one exists.
- Treat props and values inside prop objects as read-only. The parent owns its data and passes new values down.
- Pass callbacks so a child can report an action to its parent.
- `key` helps React match list items and is not a regular prop.

You can now build one component that renders different data, keep state with the component that owns the decision, and use props to connect the two clearly.

<hr>

<a href="021-react-class-components-and-lifecycle.md"><img align="left" src="nav/previous-react-props.svg" alt="&#8592; Previous: React class components and lifecycle"></a>
<a href="023-destructuring-props-in-react-components.md"><img align="right" src="nav/next-props-destructuring.svg" alt="Next: Destructuring props in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
