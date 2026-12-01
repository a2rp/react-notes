# 023 - Destructuring Props in React Components

**Course section:** Writing clear component interfaces<br>
**Prerequisites:** Function components, props, and basic object destructuring. See [JavaScript destructuring in React](011-javascript-destructuring-in-react.md) for the underlying JavaScript patterns and [passing props](022-passing-props-to-react-components.md) for how parent and child components share values.<br>
**Core idea:** Destructuring props selects the values a component uses and gives them clear local names. A component can do this in its parameter list for simple cases, or inside its body when it needs to check or prepare props first.

<hr>

<a href="022-passing-props-to-react-components.md"><img align="left" src="nav/previous-props-destructuring.svg" alt="&#8592; Previous: Passing props to React components"></a>
<a href="024-using-children-in-react-components.md"><img align="right" src="nav/next-react-children.svg" alt="Next: Using children in React components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A component may receive several props but use only a few of them. Reading each value through `props.value` works, but repeating `props.` can make the component harder to scan. Destructuring gives the component local names for the values it uses. This chapter applies that JavaScript feature to clear React component interfaces.

---

## What you will learn

- Destructure props in a component parameter or inside the function body.
- Rename a prop for a clearer local name.
- Set defaults for optional props without hiding missing required data.
- Safely read fields from an optional nested object.
- Collect and forward selected remaining props to a native input.
- Avoid deeply nested patterns and accidental prop forwarding.

---

## Choose the props the component uses

A function component receives its props as one object. You can keep the object and read values from it:

```jsx
function WorkshopHeading(props) {
  return <h2>{props.title}</h2>;
}
```

Or destructure the needed property in the parameter:

```jsx
function WorkshopHeading({ title }) {
  return <h2>{title}</h2>;
}
```

The braces inside the parentheses mean "read the `title` property from the props object." The component still receives the same object. Destructuring only creates a local binding; it does not remove or change a property on the parent object.

Prefer listing only the props the component needs. This makes its interface visible at the top of the function:

```jsx
function WorkshopCard({ title, durationMinutes, isFeatured }) {
  return (
    <article>
      <h2>{title}</h2>
      <p>{durationMinutes} minutes</p>
      {isFeatured && <p>Featured session</p>}
    </article>
  );
}
```

The parent supplies those names as JSX attributes:

```jsx
<WorkshopCard
  title="Accessible forms"
  durationMinutes={45}
  isFeatured
/>
```

The prop names are the object keys. If the parent passes `duration={45}` but the child destructures `durationMinutes`, then `durationMinutes` is `undefined`. Keep names consistent, or explicitly rename a value.

---

## Rename a prop for local clarity

Use `propertyName: localName` when the incoming name is generic or conflicts with another local variable:

```jsx
function ProfileCard({ name: displayName, role: memberRole }) {
  return (
    <article>
      <h2>{displayName}</h2>
      <p>{memberRole}</p>
    </article>
  );
}
```

Here `name` and `role` are the prop names. `displayName` and `memberRole` are the local variables. The rename does not change what the parent writes:

```jsx
<ProfileCard name="Mina" role="Workshop host" />
```

Use renaming to make meaning clearer inside the component, not to compensate for unclear or inconsistent prop names across the app.

---

## Choose where to destructure

Destructuring in the parameter is concise when the component can use its props immediately:

```jsx
function PriceLabel({ amount, currency = 'USD' }) {
  return <p>{currency} {amount.toFixed(2)}</p>;
}
```

Destructure inside the body when you need to validate a prop, choose a branch first, or keep a long parameter readable:

```jsx
function AttendeeCard(props) {
  if (!props.attendee) {
    return <p>Attendee details are not available.</p>;
  }

  const { name, organization } = props.attendee;

  return (
    <article>
      <h2>{name}</h2>
      <p>{organization}</p>
    </article>
  );
}
```

Both styles read from the same props object. Use one style consistently in a component. A short component is usually clearest with parameter destructuring. A guard before destructuring can be clearer when a value might be missing.

---

## Set defaults for optional props

A default value in a destructured parameter is used when the prop is omitted or has the value `undefined`:

```jsx
function StatusMessage({ message, tone = 'neutral' }) {
  return <p data-tone={tone}>{message}</p>;
}
```

The parent can omit `tone`:

```jsx
<StatusMessage message="Your draft is saved." />
```

The component uses `neutral`. If the parent passes `tone={null}`, the default does not apply. Choose a default only when the component has a real sensible fallback. Required data should be fixed at the call site rather than disguised by a made-up default.

A nested object also needs a safe fallback before destructuring its properties:

```jsx
function MemberCard({ member }) {
  const { name = 'Guest', city = 'City not provided' } = member ?? {};

  return (
    <article>
      <h2>{name}</h2>
      <p>{city}</p>
    </article>
  );
}
```

`member ?? {}` uses an empty object only when `member` is `null` or `undefined`. The defaults then handle a missing or `undefined` `name` or `city`. If `member` is always required, do not add fallback text for every field. Keep the data contract simple and fix invalid data where it is created.

Avoid destructuring many levels in one parameter, such as `({ member: { address: { city } } })`. It is difficult to read and throws if one of those objects is missing. Destructure in steps after checking optional data, or pass a smaller value to the component.

---

## Use rest props for a focused input component

Sometimes a wrapper component needs a few props for its own behavior and should pass the remaining standard input props to a browser `<input>`. The rest pattern collects properties not already selected:

```jsx
import { useState } from 'react';

function TextField({ id, label, error, ...inputProps }) {
  const errorId = id + '-error';

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <p id={errorId}>{error}</p>}
    </div>
  );
}

function App() {
  const [email, setEmail] = useState('');
  const error =
    email.length > 0 && !email.includes('@')
      ? 'Include an @ sign.'
      : '';

  return (
    <main>
      <h1>Join the workshop list</h1>
      <TextField
        id="email"
        label="Email address"
        type="email"
        name="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={error}
      />
    </main>
  );
}

export default App;
```

In `TextField`, `id`, `label`, and `error` are used by the wrapper. The `...inputProps` rest pattern gathers the other props, such as `type`, `name`, `value`, and `onChange`. The spread on the native input forwards those remaining props so the wrapper can reuse normal input behavior.

The custom `label` and `error` values are not in `inputProps`, so they do not become unknown attributes on the browser element. The explicit `id` and accessibility attributes come after the spread, so the wrapper controls them even if a caller passes an attribute with the same name.

Do not spread every prop into a DOM element without checking what it contains. App-specific props such as `isFeatured` or `errorMessage` belong on your component, not automatically on a native HTML tag. Use a clear allow-list or consume those props before forwarding.

The email check above only demonstrates a changing value and visible feedback. It is not a complete email validation rule.

---

## Keep destructuring readable

Use parameter destructuring for a short list of props. If the list gets long, consider whether the component has too many jobs or whether a related object would make the interface clearer.

```jsx
<WorkshopCard
  title={workshop.title}
  description={workshop.description}
  durationMinutes={workshop.durationMinutes}
  capacity={workshop.capacity}
/>
```

If those values always describe one workshop, passing the object can make the relationship clearer:

```jsx
<WorkshopCard workshop={workshop} />
```

Then the child can destructure the object explicitly:

```jsx
function WorkshopCard({ workshop }) {
  const { title, description, durationMinutes, capacity } = workshop;

  return (
    <article>
      <h2>{title}</h2>
      <p>{description}</p>
      <p>{durationMinutes} minutes, {capacity} seats</p>
    </article>
  );
}
```

Destructuring is a readability tool, not a goal by itself. Keep the component's inputs obvious and avoid clever patterns that make it harder to tell what data the child needs.

---

## Common mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Writing `function Card(title)` and expecting the title string. | React passes one props object, not each prop as a separate function argument. | Use `function Card({ title })` or read `props.title`. |
| Destructuring a missing nested object immediately. | Reading a property from `undefined` or `null` throws an error. | Check the object or use a deliberate fallback before reading its fields. |
| Renaming the property and then using the old name locally. | The alias creates the new local name only. | Use the alias, such as `displayName`, consistently in the function. |
| Giving every prop a default. | Defaults can hide a bug where required parent data was never passed. | Default only optional values with a meaningful fallback. |
| Spreading custom props onto a native element. | The browser element may receive attributes that were meant only for your component. | Consume custom props and forward only appropriate input props. |
| Destructuring a long nested path in the function parameter. | Missing data can crash the component and the signature becomes hard to scan. | Use a guard and a few clear steps inside the body. |

---

## Practice

Improve a `TextField` component:

1. Add an optional `hint` prop and show it below the input when it has a value.
2. Rename the incoming `id` prop to a local name called `fieldId`.
3. Add a `required` prop and pass it through to the native input.
4. Make sure `hint`, `label`, and `error` are not forwarded as input attributes.

**Check your result:** The label remains connected to the input, the browser marks required input correctly, a hint appears only when provided, and custom display props do not leak onto the `<input>` element.

---

## Quick self-check

1. What does `function Card({ title })` select?
2. In `{ name: displayName }`, which name is the prop and which is the local variable?
3. When does a destructured default value apply?
4. Why might a component destructure props inside its body rather than in its parameter?
5. What does `...inputProps` collect in the `TextField` example?
6. Why should you avoid forwarding arbitrary custom props to a native element?

**Answers:** It selects the `title` property from the props object. `name` is the prop key and `displayName` is the local binding. A default applies when the property is missing or `undefined`, not when it is `null`. Destructuring inside the body can follow a guard or validation step. `...inputProps` collects the remaining props after `id`, `label`, and `error` are selected. Custom props may not be valid browser attributes and should be consumed by the wrapper instead.

---

## Summary

- Props arrive as one object, and destructuring selects local values from it.
- Destructure in the parameter for simple components and inside the body when you need a guard first.
- Rename a prop with `propertyName: localName` and set defaults only for optional values.
- Use a rest pattern to forward a deliberate set of remaining props, not every custom prop.
- Keep nested data safe and the component's required inputs easy to recognize.

You can now choose a clear destructuring style for a component and build wrappers that expose a small, understandable interface.

<hr>

<a href="022-passing-props-to-react-components.md"><img align="left" src="nav/previous-props-destructuring.svg" alt="&#8592; Previous: Passing props to React components"></a>
<a href="024-using-children-in-react-components.md"><img align="right" src="nav/next-react-children.svg" alt="Next: Using children in React components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
