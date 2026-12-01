# 016 - JSX in React

**Course section:** React UI basics<br>
**Prerequisites:** JavaScript functions, strings, objects, and the first React app.<br>
**Core idea:** JSX is JavaScript syntax for describing the elements a component should render. Learn its rules so you can write readable, dynamic interfaces without confusing JSX with HTML strings.

<hr>

<a href="015-template-literals-in-react.md"><img align="left" src="nav/previous-template-literals.svg" alt="&#8592; Previous: Template literals in React"></a>
<a href="017-javascript-expressions-in-jsx.md"><img align="right" src="nav/next-jsx-expressions.svg" alt="Next: JavaScript expressions in JSX &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

JSX lets a component describe its screen with familiar, readable markup while still using JavaScript values. It is useful for nearly every React feature, from a heading with a changing title to a card made from data. This chapter builds an informational workshop card and explains the JSX rules that prevent common errors.

---

## What you will learn

- Explain what JSX represents and how it differs from an HTML string.
- Convert a small piece of HTML into valid JSX.
- Group multiple elements, close tags, and choose between a wrapper and a Fragment.
- Insert JavaScript expressions into element content and attributes.
- Use common JSX attribute names such as `className` and `htmlFor`.
- Recognize component names, JSX comments, and common mistakes.
- Build and verify a complete JSX screen in a React app.

---

## JSX describes a user interface

JSX is a syntax extension used in JavaScript files. It looks similar to HTML, but a JSX expression is not an HTML string. Project tooling transforms JSX into JavaScript that React can use to render the interface. The browser receives regular DOM elements after the app runs.

```jsx
const heading = <h1>Saturday workshops</h1>;
```

Here `heading` is a React element description. It is not the text `"<h1>Saturday workshops</h1>"`. If you put markup inside a string, React displays that string as text. Write JSX elements when you want actual interface structure.

JSX is optional to React, but it is the standard way most React apps describe their UI. You do not need to create HTML strings or manually update the DOM.

---

## Write valid JSX

JSX is stricter than browser HTML. Apply three rules whenever a component returns markup.

### Return one root element

A component must return one outer JSX element. If the page needs several sibling elements, wrap them in a meaningful HTML element such as `<main>` or use a Fragment:

```jsx
return (
  <main>
    <h1>Saturday workshops</h1>
    <p>Choose a session to attend.</p>
  </main>
);
```

If an extra DOM wrapper would have no purpose, use the short Fragment syntax:

```jsx
return (
  <>
    <h1>Saturday workshops</h1>
    <p>Choose a session to attend.</p>
  </>
);
```

The Fragment groups the elements for React but does not add a wrapper element to the browser DOM. Prefer semantic HTML when the group has meaning, such as `<main>`, `<section>`, or `<article>`.

### Close every tag

Close both container tags and tags without children. HTML sometimes permits omitted closing tags, but JSX requires them:

```jsx
<section>
  <h2>Workshop details</h2>
  <img src="/workshop.png" alt="A workshop table with a laptop" />
</section>
```

Write `<img />`, `<input />`, and `<br />` with a slash before the closing angle bracket. Write a matching end tag for elements such as `<p>`, `<li>`, and `<section>`.

### Nest tags correctly

An inner tag must close before its parent closes. This is valid:

```jsx
<p>Bring <strong>a laptop</strong> to the session.</p>
```

This is invalid because the tags overlap:

```jsx
<p>Bring <strong>a laptop</p></strong>
```

When a JSX error points to a closing tag, check the nearby opening tags and close them in reverse order.

---

## Put JavaScript values in JSX

Use curly braces to insert a JavaScript expression into JSX. An expression produces a value, such as a variable, a calculation, or a function result:

```jsx
const workshopName = 'Build a weather dashboard';
const durationMinutes = 90;

return (
  <section>
    <h1>{workshopName}</h1>
    <p>{durationMinutes} minutes</p>
    <p>{durationMinutes / 60} hours</p>
  </section>
);
```

Text outside braces is written as JSX text. A value inside braces is evaluated as JavaScript. For an attribute, quoted text is a fixed string and braces supply a JavaScript value:

```jsx
const imagePath = '/workshop.png';

<img src={imagePath} alt="Workshop materials" />
<p className="muted">Registration details</p>
```

Do not put a variable name in quotes and expect it to be evaluated. `src="{imagePath}"` passes the literal characters `{imagePath}`. Use `src={imagePath}`.

Curly braces accept expressions, not statements. A ternary expression can choose one of two pieces of content:

```jsx
<p>{seatsLeft > 0 ? 'Registration is open' : 'Join the waitlist'}</p>
```

For longer decisions, calculate a value before the `return` or use a separate component. Do not put an `if` statement directly between JSX braces.

Strings and numbers can appear as children. A boolean or `null` does not create visible text. A plain object is not a text child, so `{workshop}` is invalid. Render a useful property such as `{workshop.title}` instead.

---

## Use JSX attributes

JSX attributes configure an element. Many familiar HTML attributes keep the same spelling, including `id`, `title`, `href`, `alt`, and `type`. A few use JavaScript-friendly names:

| In JSX | Purpose |
| --- | --- |
| `className` | Assign CSS classes. |
| `htmlFor` | Connect a `<label>` to a form control's `id`. |
| `tabIndex` | Set keyboard focus order when a custom focus behavior is needed. |
| `onClick` | Provide a JavaScript click handler. |

For example:

```jsx
<label htmlFor="email">Email address</label>
<input id="email" className="email-field" type="email" autoComplete="email" />
```

Most JSX event names use camelCase. Pass a function reference as the value, such as `onClick={saveWorkshop}`. Do not pass a quoted JavaScript string such as `onClick="saveWorkshop()"`. Event behavior is covered separately; the important JSX point is that braces pass a JavaScript value.

Boolean attributes can be written with a JavaScript value:

```jsx
<button disabled={seatsLeft === 0}>Reserve a seat</button>
```

When a boolean attribute should always be true, its shorthand is also valid: `<input required />`. Use `aria-*` and `data-*` attributes with their hyphens, for example `aria-label` and `data-testid`.

Use CSS classes for most styling. If an inline style is useful for a value computed in JavaScript, `style` receives an object with camelCase property names:

```jsx
<p style={{ color: statusColor }}>Registration status</p>
```

The outer braces insert a JavaScript value into JSX. The inner braces create the JavaScript object.

---

## Tell HTML elements and components apart

Lowercase JSX tags refer to browser elements such as `<main>`, `<p>`, and `<button>`. A component's name starts with a capital letter, and you render it like an element:

```jsx
<WorkshopCard />
```

React treats `<workshopCard />` as an unknown lowercase HTML tag, not as the `WorkshopCard` component. Keep component names capitalized. How to split a screen into components and pass values between them is explained in later chapters.

---

## Add a comment and handle text spacing

JavaScript comments cannot be placed directly as plain content in a JSX tree. Put a comment inside braces:

```jsx
<section>
  {/* Keep the heading connected to the card below. */}
  <h2>Next session</h2>
</section>
```

Write normal text directly. JSX collapses ordinary whitespace similarly to HTML, so indentation in your source does not add large gaps to the page. If adjacent text needs an explicit space, add one with `{' '}`:

```jsx
<p>
  {workshopName}{' '}is open for registration.
</p>
```

Usually a normal sentence in one element is easier to read than adding manual spaces.

---

## Build a workshop card

Use the following example in a React project created in the earlier setup chapter. It renders a workshop card from JavaScript data. The same data object supplies the heading, schedule, seat message, and topic list.

Replace `src/App.jsx` with:

```jsx
import './App.css';

const workshop = {
  title: 'Build a weather dashboard',
  date: 'Saturday, June 20',
  durationMinutes: 90,
  seatsLeft: 4,
  topics: ['Components', 'JSX', 'CSS'],
};

export default function App() {
  const titleId = 'workshop-title';

  return (
    <main className="page">
      <article className="workshop-card" aria-labelledby={titleId}>
        <p className="workshop-card__eyebrow">OpenBench / weekend workshop</p>
        <h1 id={titleId}>{workshop.title}</h1>
        <p className="workshop-card__details">
          {workshop.date} {' | '} {workshop.durationMinutes} minutes
        </p>
        <p className="workshop-card__availability">
          {workshop.seatsLeft === 0
            ? 'Join the waitlist'
            : `${workshop.seatsLeft} seats are available`}
        </p>

        <h2>What you will practice</h2>
        <ul className="workshop-card__topics">
          {workshop.topics.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
      </article>
    </main>
  );
}
```

Replace `src/App.css` with:

```css
#root {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 2rem 1rem;
}

.page {
  width: min(100%, 42rem);
  margin: 0 auto;
}

.workshop-card {
  padding: 2rem;
  border: 1px solid #cbd5e1;
  border-radius: 1rem;
  background: #f8fafc;
  color: #172033;
}

.workshop-card__eyebrow {
  color: #475569;
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.workshop-card__details,
.workshop-card__availability {
  color: #334155;
}

.workshop-card__topics {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0;
  list-style: none;
}

.workshop-card__topics li {
  padding: 0.4rem 0.7rem;
  border-radius: 999px;
  background: #dbeafe;
}
```

The `className` values connect the markup to CSS. Braces read values from `workshop`; the ternary changes the availability sentence; and `map()` turns each topic into an `<li>`. The `key` gives each list item a stable identity when the list changes. The `aria-labelledby` value connects the article to its visible heading.

Run the project with its development command, usually `npm run dev`, and open the local address printed in the terminal. You should see a centered workshop card with three topic labels. Change `seatsLeft` to `0`; the availability sentence should become “Join the waitlist”. Change the title or add a topic and confirm the browser updates.

---

## Fix common JSX mistakes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| A component says it returned multiple elements | Sibling elements have no shared root. | Wrap them in a semantic element or a Fragment. |
| The build reports a JSX syntax error near a tag | A tag is unclosed or the nesting order is wrong. | Close each tag and check the nested pairs. |
| A CSS class is missing | The markup uses HTML's `class` attribute. | Write `className`. |
| An image or value uses the literal text `{imagePath}` | A dynamic value was put inside quotes. | Write `src={imagePath}`. |
| The page shows an object-child error | An object itself was inserted between tags. | Render a property such as `{workshop.title}`. |
| The page shows `0` where no text was expected | A number expression evaluated to zero. | Choose the desired output with a condition instead of rendering the raw number. |
| A component appears as an unknown tag | Its name begins with a lowercase letter. | Capitalize the component, for example `<WorkshopCard />`. |

Read the first error in the terminal or browser console. JSX errors often point near the place where a tag was opened or a value was inserted incorrectly.

---

## Practice

1. Change the workshop title and date in the data object. Confirm both values update without changing the markup.
2. Add a `location` value and render it in a paragraph with a suitable `className`.
3. Change `seatsLeft` to `0`, then to `1`. Check the waitlist message and the plural wording. Improve the expression so one seat displays “1 seat is available”.
4. Add a fourth topic and confirm it appears as a separate list item.
5. Add a semantic link or button only if you can give it a real destination or behavior. Keep its accessible name clear.

You are ready to continue when you can read the example, predict what each brace evaluates to, and fix an unclosed tag or missing root without copying the whole component.

---

## Quick self-check

1. Is `<h1>Schedule</h1>` a string containing HTML?
2. When should you use a Fragment?
3. What is the difference between `title="workshop.title"` and `title={workshop.title}`?
4. Why is `<img src="/poster.png">` not valid JSX?
5. Why does JSX use `className`?
6. What does React render for `{workshop}` if `workshop` is a plain object?

**Answers:** No. It is JSX that describes an element. Use a Fragment to group sibling elements without adding a DOM wrapper. The quoted form is fixed text; the braced form reads the JavaScript property. JSX requires the image tag to be self-closed as `<img src="/poster.png" />`. `className` is the JSX property name for assigning a CSS class. A plain object is not a valid text child, so render one of its properties or use it as an attribute value.

---

## Summary

- JSX describes React UI in JavaScript and is transformed by project tooling.
- Return one root, close every tag, and nest tags in the right order.
- Use curly braces for JavaScript expressions and unquoted dynamic attribute values.
- Use JSX attribute names such as `className` and `htmlFor`; keep `aria-*` and `data-*` names hyphenated.
- Use lowercase tags for browser elements and capitalized tags for React components.
- Render object properties instead of plain objects, and use CSS classes for most styling.
- A small, complete example makes JSX easier to read: data stays in JavaScript and structure stays in JSX.

You can now write a valid JSX screen, connect it to data, and identify the common syntax mistakes that stop a component from rendering.

<hr>

<a href="015-template-literals-in-react.md"><img align="left" src="nav/previous-template-literals.svg" alt="&#8592; Previous: Template literals in React"></a>
<a href="017-javascript-expressions-in-jsx.md"><img align="right" src="nav/next-jsx-expressions.svg" alt="Next: JavaScript expressions in JSX &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
