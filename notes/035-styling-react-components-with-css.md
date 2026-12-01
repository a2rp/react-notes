# 035 - Styling React Components with CSS

**Course section:** React UI basics<br>
**Prerequisites:** JSX, components, props, and basic CSS selectors. See [JSX in React](016-jsx-in-react.md), [JSX attributes in React](018-jsx-attributes-in-react.md), and [React components](020-react-components.md).<br>
**Core idea:** React components describe which elements should appear. CSS controls how those elements look. Use `className` to connect JSX to stylesheet classes, and use the `style` prop for a small number of values that genuinely depend on JavaScript data.

<hr>

<a href="034-react-suspense.md"><img align="left" src="nav/previous-react-suspense.svg" alt="&#8592; Previous: React Suspense"></a>
<a href="036-react-css-modules.md"><img align="right" src="nav/next-react-css-modules.svg" alt="Next: CSS Modules &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A React app still uses ordinary CSS. The main React-specific detail is that JSX uses `className` instead of the HTML attribute `class`. This chapter styles a small workshop schedule with a regular CSS file, changes a class when a person selects a session, and uses one inline value for a data-based progress bar.

---

## What you will learn

- Connect JSX elements to CSS using `className`.
- Import a stylesheet into a Vite React project and understand its scope.
- Use a conditional class for a selected card.
- Pass a JavaScript style object for a value that changes with data.
- Choose when a CSS Module helps prevent class name collisions.
- Diagnose common styling problems without changing React's rendering model.

---

## React and CSS have separate jobs

React renders elements and their attributes. CSS rules match those elements and describe their appearance. For example, `className="session-card"` places a class name on the browser element. A CSS rule named `.session-card` can then set its padding, border, color, and layout.

```jsx
<article className="session-card">
  <h2>Accessible forms</h2>
</article>
```

```css
.session-card {
  padding: 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
}
```

The `className` value is a string. It can contain one class or several class names separated by spaces. The period in a CSS selector such as `.session-card` means that the rule matches an element with that class.

---

## Build a styled workshop schedule

The following example is for a JavaScript React project created with Vite. Replace the app component and its stylesheet with these files. Vite supports importing CSS from a JavaScript module, so the `App.css` import makes the styles available while this app runs.

### `src/App.jsx`

```jsx
import { useState } from "react";
import "./App.css";

const sessions = [
  {
    id: "forms",
    title: "Forms that feel simple",
    category: "Interface design",
    day: "Tuesday",
    seatsFilled: 14,
    capacity: 20,
    status: "open",
  },
  {
    id: "testing",
    title: "Testing useful behavior",
    category: "Quality practice",
    day: "Thursday",
    seatsFilled: 18,
    capacity: 20,
    status: "filling",
  },
];

function SessionCard({ session, isSelected, onSelect }) {
  const percentFilled = Math.round(
    (session.seatsFilled / session.capacity) * 100,
  );
  const cardClassName = isSelected
    ? "session-card session-card--selected"
    : "session-card";

  return (
    <article className={cardClassName}>
      <div className="session-card__topline">
        <p className="session-card__category">{session.category}</p>
        <span className={`session-status session-status--${session.status}`}>
          {session.status === "open" ? "Open" : "Filling soon"}
        </span>
      </div>

      <h2 className="session-card__title">{session.title}</h2>
      <p className="session-card__day">{session.day}</p>

      <div
        className="seat-meter"
        role="progressbar"
        aria-label={`${session.title} seats filled`}
        aria-valuemin={0}
        aria-valuemax={session.capacity}
        aria-valuenow={session.seatsFilled}
      >
        <span
          className="seat-meter__fill"
          style={{ width: `${percentFilled}%` }}
        />
      </div>
      <p className="session-card__seat-count">
        {session.seatsFilled} of {session.capacity} seats filled
      </p>

      <button
        className="session-card__button"
        type="button"
        aria-pressed={isSelected}
        onClick={onSelect}
      >
        {isSelected ? "Selected" : "Choose session"}
      </button>
    </article>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(sessions[0].id);

  return (
    <main className="schedule-page">
      <div className="schedule-page__content">
        <header className="page-heading">
          <p className="page-heading__eyebrow">OpenBench workshops</p>
          <h1>Choose a session</h1>
          <p>Pick a topic to see which workshop is selected.</p>
        </header>

        <section className="session-grid" aria-label="Available workshops">
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isSelected={selectedId === session.id}
              onSelect={() => setSelectedId(session.id)}
            />
          ))}
        </section>
      </div>
    </main>
  );
}
```

### `src/App.css`

```css
:root {
  font-family: Inter, system-ui, sans-serif;
  color: #172033;
  background: #f3f6fb;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

button {
  font: inherit;
}

.schedule-page {
  min-height: 100vh;
  padding: 3rem 1.25rem;
}

.schedule-page__content {
  width: min(100%, 62rem);
  margin: 0 auto;
}

.page-heading {
  margin-bottom: 2rem;
}

.page-heading h1 {
  margin: 0.35rem 0;
  font-size: clamp(2rem, 5vw, 3rem);
}

.page-heading > p:last-child {
  margin: 0;
  color: #566176;
}

.page-heading__eyebrow,
.session-card__category {
  color: #4c5f86;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.session-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 1rem;
}

.session-card {
  padding: 1.25rem;
  border: 1px solid #d3dae6;
  border-radius: 1rem;
  background: #fff;
  box-shadow: 0 0.4rem 1.2rem rgb(26 44 77 / 6%);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.session-card--selected {
  border-color: #3869c8;
  box-shadow: 0 0 0 3px rgb(56 105 200 / 15%);
}

.session-card__topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.session-card__category {
  margin: 0;
}

.session-status {
  padding: 0.3rem 0.55rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
}

.session-status--open {
  color: #17633c;
  background: #e5f6ec;
}

.session-status--filling {
  color: #89510c;
  background: #fff1d6;
}

.session-card__title {
  margin: 1rem 0 0.35rem;
  font-size: 1.2rem;
}

.session-card__day,
.session-card__seat-count {
  color: #566176;
  font-size: 0.9rem;
}

.seat-meter {
  height: 0.55rem;
  overflow: hidden;
  border-radius: 999px;
  background: #e8edf5;
}

.seat-meter__fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #3869c8;
  transition: width 180ms ease;
}

.session-card__button {
  width: 100%;
  margin-top: 0.75rem;
  padding: 0.7rem 0.9rem;
  border: 1px solid #3869c8;
  border-radius: 0.6rem;
  color: #244c9d;
  background: #fff;
  cursor: pointer;
}

.session-card__button:hover {
  background: #edf3ff;
}

.session-card__button:focus-visible {
  outline: 3px solid #9bb8f4;
  outline-offset: 2px;
}

.session-card--selected .session-card__button {
  color: #fff;
  background: #244c9d;
}

@media (max-width: 36rem) {
  .schedule-page {
    padding: 2rem 1rem;
  }
}
```

Run the project with `npm run dev` from its project folder. The page should show two workshop cards. Selecting one changes the button label and gives that card a blue outline. The progress bar widths come from each session's data.

`className` on `article` is a regular string built from the selected state. CSS contains the fixed appearance, responsive layout, hover state, and keyboard focus style. The inline `width` is the one value calculated from data. The rest of the card does not need to be rebuilt as inline styles.

---

## Choose a stylesheet class for most design rules

Use a CSS class for styles that describe the design of an element: spacing, colors, type, responsive layout, hover states, and focus indicators. A rule can be reused by many elements, adjusted in one place, and combined with CSS selectors such as `:hover` and `:focus-visible`.

In a Vite app, importing `./App.css` from `App.jsx` makes that stylesheet part of the app. The CSS rules themselves are ordinary browser CSS. The import does not limit normal CSS selectors to the component that imported the file. A selector such as `button` can affect every matching button in the app, so prefer clear class names and use broad selectors only for intentional defaults.

Do not write `class` in JSX:

```jsx
<button className="session-card__button">Choose session</button>
```

`className` is the JSX property React uses for the browser element's class attribute. The class name inside the string still follows regular CSS naming rules. Hyphens and underscores are fine in the string.

---

## Use inline styles for data-driven values

The `style` prop receives a JavaScript object, not a CSS text string. The outer braces in JSX mean "evaluate this JavaScript expression". The inner braces create the object:

```jsx
<span style={{ width: `${percentFilled}%` }} />
```

If the percentage is `70`, React sets the width to `70%`. This is useful when a value comes from data, a calculation, or a prop. Fixed rules such as height, color, borders, and transitions remain in CSS.

Style object property names use JavaScript-friendly camelCase:

```jsx
<div style={{ backgroundColor: "#edf3ff", marginTop: 12 }}>
  Session details
</div>
```

Use `backgroundColor` rather than `background-color`. A numeric value for a length such as `marginTop: 12` is treated as pixels. Use a string when you need another unit, for example `width: "70%"` or `marginTop: "1rem"`. Some CSS properties such as `opacity` and `lineHeight` are unitless, so their numeric values do not receive `px`.

Inline styles are not a replacement for a stylesheet. A style object is not a place to write selectors, `:hover`, media queries, or keyframe rules. Put those in CSS. Use inline styles only for values that are genuinely dynamic.

---

## Keep component styles from colliding with CSS Modules

Regular CSS class names are global to the loaded stylesheets. If two unrelated components both define `.title`, a rule from one file can unintentionally affect the other. A CSS Module gives a component a mapping of local class names to generated browser class names.

In Vite, a filename ending in `.module.css` is treated as a CSS Module. Import it as an object and use the mapped class value:

### `src/StatusBadge.module.css`

```css
.badge {
  display: inline-flex;
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
}

.positive {
  color: #17633c;
  background: #e5f6ec;
}

.neutral {
  color: #4c5f86;
  background: #edf1f7;
}
```

### `src/StatusBadge.jsx`

```jsx
import styles from "./StatusBadge.module.css";

export default function StatusBadge({ children, tone = "neutral" }) {
  const toneClassName = tone === "positive" ? styles.positive : styles.neutral;

  return (
    <span className={`${styles.badge} ${toneClassName}`}>
      {children}
    </span>
  );
}
```

Use it as `<StatusBadge tone="positive">Open</StatusBadge>`. In the component, `styles.badge` is the generated class for `.badge`. The local names in the CSS module will not accidentally match a `.badge` class from an unrelated stylesheet. CSS Modules are a build-tool feature, not a special React API. Choose them when a project benefits from local class names; a small app can work well with plain CSS files and clear naming.

---

## Common styling problems

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| A class rule has no effect | JSX uses `class` or the spelling differs from the CSS selector. | Use `className` and compare the complete class string with the CSS selector. |
| None of the file's styles appear | The stylesheet is not imported, or the import path is wrong. | Import the CSS file from a loaded JavaScript module and check the path and filename case. |
| A CSS Module class is `undefined` | The file was imported as a module incorrectly, or the local class name is misspelled. | Use a `.module.css` file and read the matching property from its imported object. |
| `background-color` fails in a style object | CSS declaration syntax was used as a JavaScript object key. | Write `backgroundColor` in the style object. |
| A normal CSS class affects unrelated elements | The stylesheet uses a broad global selector or a generic class name. | Use a descriptive class name, narrow the selector, or use a CSS Module. |
| A hover or mobile rule is difficult to express inline | Inline styles do not define selectors or media queries. | Move that design rule to a CSS file. |

When a rule appears to be ignored, inspect the element in the browser's developer tools. Confirm that the class is present, find which selector matched it, and check whether another rule overrides the property.

---

## Practice

1. Change the page background and card padding in `App.css`. Confirm that the content updates without changing the JSX.
2. Add a third workshop with different seat counts. Verify that its progress bar uses its own data.
3. Add a `session-card--full` class for a session with no remaining seats, and change its button text to `Full`.
4. Replace one fixed status class with a `StatusBadge` CSS Module component. Check that the positive and neutral tones use their local styles.
5. Resize the browser and use Tab to move to the session buttons. Confirm the grid responds and the focused button has a visible outline.

The app is working when selection changes visibly, each progress bar reflects the matching session, and keyboard focus remains easy to see.

---

## Self-check

1. Why does JSX use `className` instead of `class`?
2. Does importing a regular CSS file make its selectors local to one component?
3. When is the `style` prop a good fit?
4. Why is `backgroundColor` written in camelCase in a style object?
5. What does a CSS Module change about the class names a component uses?
6. Where should `:hover` and responsive media query rules live?

**Answers:** `class` is a JavaScript language keyword, so JSX uses the DOM property name `className`. No, regular CSS selectors apply wherever they match in the loaded page. The `style` prop is useful for a value that depends on data or a calculation. A style object uses JavaScript property names, which use camelCase. A CSS Module maps local names to generated class names so unrelated component styles are less likely to collide. Put hover and responsive rules in CSS.

---

## Summary

- Use `className` in JSX to connect an element to CSS classes.
- Use regular CSS files for most design rules, including layout, responsive behavior, hover, and focus.
- Import CSS into the app through its JavaScript entry or a loaded component. A regular CSS import does not scope selectors.
- Use the `style` prop for a few values that come from JavaScript data, with camelCase property names.
- Use CSS Modules when local class names help keep a larger component set organized.
- Keep styling declarative. Let React choose classes from state and let CSS describe how those classes look.

You can now style an interface with regular CSS, connect those rules to React state, and reserve inline styles for changing values. CSS Modules are useful when a project needs stronger class name isolation.

<hr>

<a href="034-react-suspense.md"><img align="left" src="nav/previous-react-suspense.svg" alt="&#8592; Previous: React Suspense"></a>
<a href="036-react-css-modules.md"><img align="right" src="nav/next-react-css-modules.svg" alt="Next: CSS Modules &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
