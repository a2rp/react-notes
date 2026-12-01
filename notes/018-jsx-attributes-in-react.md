# 018 - JSX Attributes in React

**Course section:** React UI basics<br>
**Prerequisites:** JSX elements, JavaScript expressions, and basic functions.<br>
**Core idea:** JSX attributes configure browser elements. Use React's expected names and value types so classes, links, accessibility details, styles, and event handlers work as intended.

<hr>

<a href="017-javascript-expressions-in-jsx.md"><img align="left" src="nav/previous-jsx-attributes.svg" alt="&#8592; Previous: JavaScript expressions in JSX"></a>
<a href="019-conditional-rendering-in-react.md"><img align="right" src="nav/next-conditional-rendering.svg" alt="Next: Conditional rendering in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

An attribute tells a browser element what it is called, how it behaves, or how it connects to the rest of the page. JSX looks like HTML, but some names and values follow JavaScript conventions. This chapter uses a workshop card to practice fixed and dynamic attributes, accessible labels, conditional styles, and event handlers.

---

## What you will learn

- Tell a fixed string attribute from a value read from JavaScript.
- Use common JSX names such as `className`, `htmlFor`, and `onClick`.
- Set boolean attributes from a condition.
- Keep `aria-*` and `data-*` attributes correctly spelled.
- Use an object for inline styles and know when a CSS class is a better choice.
- Connect labels, headings, and links so the interface remains usable.
- Build and test an attribute-rich React card.

---

## Add attributes to an opening tag

An attribute appears inside an element's opening tag as a name and a value:

```jsx
<a href="/workshops" className="navigation-link">
  Browse workshops
</a>
```

This anchor has a fixed destination and a CSS class. Its child text is the link's visible name. Use semantic HTML elements such as `<a>`, `<button>`, `<label>`, and `<input>` for their intended purpose. React sets up the browser element from the JSX you write.

For a React component, the same opening-tag syntax passes values as props. Built-in browser elements use browser attributes and DOM properties. Component props are covered in later chapters.

---

## Choose a fixed or dynamic value

Use quotes for a fixed string. Use braces when the value comes from JavaScript:

```jsx
const detailsPath = '/workshops/weather-dashboard';
const linkLabel = 'Read workshop details';

<a href={detailsPath} aria-label={linkLabel}>
  Details
</a>
```

The braces evaluate the variables. Writing `href="detailsPath"` would pass the literal word `detailsPath`, not the variable's value. For the difference between an expression in an attribute and an expression between tags, see [JavaScript expressions in JSX](017-javascript-expressions-in-jsx.md).

Attributes can also receive numbers or booleans when the browser property expects them:

```jsx
<input maxLength={80} required />
<button disabled={seatsLeft === 0}>Reserve</button>
```

Avoid quoting a JavaScript boolean. Use `disabled={false}` or omit the attribute to keep a control enabled. A quoted string is not the boolean value `false` that the attribute expects.

---

## Use the JSX names React expects

Many everyday attributes keep the same names as in HTML, including `id`, `title`, `href`, `alt`, and `type`. A few common ones use the corresponding DOM property name:

| JSX name | Use |
| --- | --- |
| `className` | Assign one or more CSS classes. |
| `htmlFor` | Associate a `<label>` with a control's `id`. |
| `tabIndex` | Control keyboard focus order when there is a specific reason to do so. |
| `readOnly` | Mark a form control as read-only. |
| `autoFocus` | Request focus when an element is mounted. Use sparingly because it can move keyboard or screen-reader focus unexpectedly. |

For example, a label and its control use matching `htmlFor` and `id` values:

```jsx
<label htmlFor="email">Email address</label>
<input id="email" name="email" type="email" autoComplete="email" />
```

The label is clickable and gives the input an accessible name. The `htmlFor` value must match the input's `id` exactly.

Names beginning with `aria-` and `data-` keep their hyphens and lowercase spelling:

```jsx
<button aria-expanded={isOpen} data-panel="workshop-details">
  Workshop details
</button>
```

Use ARIA attributes to provide accessibility information when native HTML does not already express it. A `data-*` attribute is useful when another browser tool needs a small string on the DOM element. Keep application state in React data rather than using the DOM as a second source of truth.

---

## Set boolean attributes from conditions

Attributes such as `disabled`, `required`, `hidden`, and `readOnly` represent on-or-off behavior. Write the attribute by itself when it should always be true:

```jsx
<input required />
```

Use a boolean expression when the value can change:

```jsx
const isWorkshopFull = seatsLeft === 0;

<button type="button" disabled={isWorkshopFull}>
  Check availability
</button>
```

When `isWorkshopFull` is true, the browser disables the button. When false, it is enabled. `disabled={false}` is valid and keeps the control enabled; omitting the attribute has the same enabled result.

Do not confuse a real HTML behavior with an ARIA description. `disabled` prevents a button from being used. `aria-disabled="true"` communicates a disabled state to assistive technology but does not itself prevent clicks or keyboard activation. Use the real `disabled` attribute for a native button that must not be used.

---

## Name event attributes in camelCase

React event attributes begin with `on` and use camelCase, such as `onClick`, `onChange`, and `onSubmit`. Their values are JavaScript functions, not quoted snippets of JavaScript:

```jsx
function showMessage() {
  window.alert('The workshop is available.');
}

<button type="button" onClick={showMessage}>
  Check availability
</button>
```

`onClick={showMessage}` passes the function for React to call after a click. `onClick="showMessage()"` is a string, and `onClick={showMessage()}` runs the function immediately while rendering. Use an arrow function when a handler needs an argument, for example `onClick={() => selectWorkshop(workshop.id)}`.

This chapter only shows how the handler is supplied as an attribute. The event object, form submission, and updating state are taught with interaction topics.

---

## Use a style object for dynamic styles

The `style` attribute receives a JavaScript object, not a CSS text string:

```jsx
const cardStyle = {
  borderTopColor: accentColor,
  marginTop: 12,
  opacity: 1,
};

<article style={cardStyle}>Workshop details</article>
```

CSS property names use camelCase in the object, so `border-top-color` becomes `borderTopColor`. Numeric values for dimensional properties such as `marginTop` are treated as pixels. Unitless properties such as `opacity` stay unitless. Add a string such as `'1.5rem'` when a different unit is needed.

You can also write the object inline: `style={{ borderTopColor: accentColor }}`. The outside braces insert a JavaScript expression; the inside braces create the object. Prefer a `className` and a CSS file for ordinary, reusable styles. Use inline style for values that genuinely depend on data, such as a color chosen for each workshop.

---

## Build a workshop card with attributes

Replace `src/App.jsx` in the React app from the setup chapters:

```jsx
import './App.css';

const workshop = {
  id: 'weather-dashboard',
  title: 'Build a weather dashboard',
  seatsLeft: 4,
  featured: true,
  accentColor: '#2563eb',
  description: 'Use a small data set to build a useful forecast screen.',
};

export default function App() {
  const isFull = workshop.seatsLeft === 0;
  const cardClassName = workshop.featured
    ? 'workshop-card workshop-card--featured'
    : 'workshop-card';

  function showAvailability() {
    window.alert(
      isFull
        ? 'This workshop is full.'
        : `${workshop.seatsLeft} seats are available.`,
    );
  }

  return (
    <main className="page">
      <article
        className={cardClassName}
        style={{ borderTopColor: workshop.accentColor }}
        data-workshop-id={workshop.id}
        aria-labelledby="workshop-title"
      >
        <p className="workshop-card__eyebrow">
          {workshop.featured ? 'Featured workshop' : 'Community workshop'}
        </p>
        <h1 id="workshop-title">{workshop.title}</h1>
        <p>{workshop.description}</p>
        <a href="#workshop-details">Read session details</a>
        <p id="workshop-details">
          Bring a laptop. All other materials are provided at the venue.
        </p>
        <button type="button" onClick={showAvailability} disabled={isFull}>
          Check availability
        </button>
      </article>
    </main>
  );
}
```

Add these rules to `src/App.css` or adapt the class names to your stylesheet:

```css
.page {
  width: min(42rem, calc(100% - 2rem));
  margin: 2rem auto;
}

.workshop-card {
  padding: 1.5rem;
  border: 1px solid #cbd5e1;
  border-top: 0.35rem solid #2563eb;
  border-radius: 1rem;
  background: #fff;
  color: #172033;
}

.workshop-card--featured {
  box-shadow: 0 0.5rem 1.5rem rgb(15 23 42 / 10%);
}

.workshop-card__eyebrow {
  color: #1d4ed8;
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
}

.workshop-card a,
.workshop-card button {
  margin-right: 0.75rem;
}
```

Run the app with `npm run dev` and open the local address from the terminal. The card should show its featured label, a blue top border, details link, and availability button. Select “Read session details” to jump to the paragraph. Select “Check availability” to see a message. Set `seatsLeft` to `0`; the button should become disabled. Set `featured` to `false`; the featured class and label should change.

---

## Fix common attribute mistakes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| A CSS class does not appear | The JSX uses `class`. | Use `className`. |
| Clicking a label does not focus its input | `htmlFor` and the input `id` do not match. | Give both the same unique value. |
| An attribute shows the variable's name | A dynamic value was placed in quotes. | Use braces, such as `href={detailsPath}`. |
| A boolean attribute does not match the intended state | The value was written as a quoted string. | Pass a boolean expression, such as `disabled={isFull}`. |
| An event fires during rendering | The handler was called in the JSX expression. | Pass the function, such as `onClick={showAvailability}`. |
| Inline styles are ignored or malformed | `style` received a CSS string or kebab-case property. | Pass an object with camelCase property names. |
| `aria-disabled` still allows a click | ARIA describes the state but does not block interaction. | Use the real `disabled` attribute for a native control. |

---

## Practice

1. Add a `className` that changes when the workshop is featured.
2. Add a labeled email input. Match `htmlFor` with the input's `id` and give the input a useful `autoComplete` value.
3. Disable the availability button when no seats remain.
4. Use a dynamic `style` value for the card's accent color, then move its fixed layout styles into CSS.
5. Add `aria-expanded` to a details button and keep its value boolean. Check that its visible state and accessible state agree.

Check the result in the browser and keyboard-tab through the controls. Confirm that the label focuses the correct input, the button's disabled state is real, and focus remains visible.

---

## Quick self-check

1. When do you write `className` instead of `class`?
2. What is the difference between `href="detailsPath"` and `href={detailsPath}`?
3. Which name connects a label to an input in JSX?
4. What value type does `style` expect?
5. Does `aria-disabled="true"` stop a native button from being clicked?

**Answers:** Use `className` for a CSS class on a JSX element. The quoted form is fixed text; the braced form evaluates the JavaScript variable. Use `htmlFor` on the label and the matching `id` on the input. `style` expects an object with camelCase property names. No. Use `disabled` when a native button must not be used.

---

## Summary

- Use quotes for fixed strings and braces for values from JavaScript.
- Use `className` and `htmlFor`; common DOM property names in JSX follow camelCase.
- Keep `aria-*` and `data-*` attributes lowercase and hyphenated.
- Set boolean attributes with a boolean value, not a quoted word such as `"false"`.
- Pass event handler functions to camelCase event attributes; do not call them during rendering.
- Give `style` an object with camelCase CSS property names, and prefer CSS classes for reusable styling.
- Use native HTML behavior and accessible labels before adding ARIA descriptions.

You can now configure JSX elements with correct values and names, and verify that the resulting interface behaves accessibly in the browser.

<hr>

<a href="017-javascript-expressions-in-jsx.md"><img align="left" src="nav/previous-jsx-attributes.svg" alt="&#8592; Previous: JavaScript expressions in JSX"></a>
<a href="019-conditional-rendering-in-react.md"><img align="right" src="nav/next-conditional-rendering.svg" alt="Next: Conditional rendering in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
