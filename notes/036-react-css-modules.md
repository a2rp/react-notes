# 036 - CSS Modules in React

**Course section:** React UI basics<br>
**Prerequisites:** CSS classes, JSX `className`, and importing stylesheets. See [Styling React components with CSS](035-styling-react-components-with-css.md) and [React components](020-react-components.md).<br>
**Core idea:** A CSS Module lets a component import a mapping from local CSS class names to generated class names. Use the mapping in `className` so styles for one component are less likely to collide with styles from another component.

<hr>

<a href="035-styling-react-components-with-css.md"><img align="left" src="nav/previous-react-styling.svg" alt="&#8592; Previous: React styling"></a>
<a href="037-css-in-js-with-styled-components.md"><img align="right" src="nav/next-css-in-js-with-styled-components.svg" alt="Next: CSS-in-JS with styled-components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Suppose two parts of an app both use a class called `card`. With regular CSS, a rule for `.card` can affect both parts because the selector is global. A CSS Module gives a component a local class mapping, so each component can use familiar names such as `card` without depending on the same browser class string. This chapter builds a small session picker and shows how Vite connects a module stylesheet to a React component.

---

## What you will learn

- Explain what problem CSS Modules solve and what they do not change in React.
- Create a `.module.css` file and import its class mapping.
- Apply one or several module classes with `className`.
- Choose a module class from component state without changing the stylesheet.
- Keep page-wide styles separate from component-local styles.
- Find and fix common CSS Module naming and import mistakes.

---

## A module import gives you a class mapping

CSS Modules are provided by a build tool, not by React itself. In a Vite React project, a CSS file whose name ends in `.module.css` is treated as a module. Importing it returns a JavaScript object that maps the local names in that file to class names that the browser can use.

```css
/* SessionPicker.module.css */
.card {
  border: 1px solid #ccd5e2;
}
```

```jsx
import styles from "./SessionPicker.module.css";

<article className={styles.card}>Session details</article>
```

The `.card` class is read as `styles.card`. The build tool generates a class string for the browser and associates the CSS rule with it. You do not need to write, predict, or copy that generated string. Keep using the mapping from the import.

React still renders the same elements it would render with regular CSS. The module changes how the CSS class name is connected to the page. State, props, events, and component composition work as usual.

---

## Build a session picker with local styles

This example uses a JavaScript React project created with Vite. Create the following two files in `src/`. The app shows three sessions. Selecting one applies a local selected class to that card.

### `src/SessionPicker.jsx`

```jsx
import { useState } from "react";
import styles from "./SessionPicker.module.css";

const sessions = [
  {
    id: "forms",
    title: "Accessible forms",
    day: "Tuesday",
    seatsLeft: 6,
  },
  {
    id: "testing",
    title: "Testing React interfaces",
    day: "Thursday",
    seatsLeft: 2,
  },
  {
    id: "routing",
    title: "Planning a page flow",
    day: "Saturday",
    seatsLeft: 0,
  },
];

export default function SessionPicker() {
  const [selectedId, setSelectedId] = useState(sessions[0].id);

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>OpenBench workshops</p>
        <h1>Choose a session</h1>
        <p>Select a session to see it highlighted.</p>
      </header>

      <ul className={styles.sessionList}>
        {sessions.map((session) => {
          const isSelected = selectedId === session.id;
          const isFull = session.seatsLeft === 0;
          const cardClassName = isSelected
            ? `${styles.card} ${styles.cardSelected}`
            : styles.card;
          const availabilityClassName = isFull ? styles.full : styles.open;
          const buttonClassName = isFull
            ? `${styles.button} ${styles.buttonUnavailable}`
            : styles.button;

          return (
            <li className={cardClassName} key={session.id}>
              <div className={styles.cardHeading}>
                <h2>{session.title}</h2>
                <span
                  className={`${styles.badge} ${availabilityClassName}`}
                >
                  {session.seatsLeft > 0 ? "Seats open" : "Full"}
                </span>
              </div>

              <p className={styles.day}>{session.day}</p>
              <p className={styles.seats}>
                {session.seatsLeft === 0
                  ? "No seats remaining"
                  : `${session.seatsLeft} seats remaining`}
              </p>

              <button
                className={buttonClassName}
                type="button"
                disabled={isFull}
                aria-pressed={isSelected}
                onClick={() => setSelectedId(session.id)}
              >
                {isFull ? "Unavailable" : isSelected ? "Selected" : "Choose session"}
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
```

### `src/SessionPicker.module.css`

```css
.page {
  width: min(100% - 2rem, 52rem);
  margin: 0 auto;
  padding: 2.5rem 0;
  color: #1d2939;
  font-family: system-ui, sans-serif;
}

.heading {
  margin-bottom: 1.5rem;
}

.heading h1 {
  margin: 0.25rem 0;
  font-size: clamp(2rem, 5vw, 2.8rem);
}

.heading > p:last-child,
.day,
.seats {
  color: #58667a;
}

.eyebrow {
  margin: 0;
  color: #405f9c;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sessionList {
  display: grid;
  gap: 0.9rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  padding: 1.1rem;
  border: 1px solid #ccd5e2;
  border-radius: 0.85rem;
  background: #fff;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.cardSelected {
  border-color: #3765bd;
  box-shadow: 0 0 0 3px rgb(55 101 189 / 15%);
}

.cardHeading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.cardHeading h2 {
  margin: 0;
  font-size: 1.15rem;
}

.badge {
  flex: none;
  padding: 0.3rem 0.55rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
}

.open {
  color: #17633c;
  background: #e5f6ec;
}

.full {
  color: #8a3b36;
  background: #fde9e7;
}

.day,
.seats {
  margin: 0.75rem 0 0;
  font-size: 0.9rem;
}

.button {
  margin-top: 1rem;
  padding: 0.65rem 0.85rem;
  border: 1px solid #3765bd;
  border-radius: 0.55rem;
  color: #244b92;
  background: #fff;
  font: inherit;
  cursor: pointer;
}

.button:hover {
  background: #eff4ff;
}

.button:focus-visible {
  outline: 3px solid #9bb8f4;
  outline-offset: 2px;
}

.buttonUnavailable {
  border-color: #d5dce6;
  color: #697586;
  background: #f3f5f8;
  cursor: not-allowed;
}

@media (max-width: 30rem) {
  .cardHeading {
    flex-direction: column;
    gap: 0.6rem;
  }
}
```

Use `<SessionPicker />` from the app component to display it. Run the app with `npm run dev`. The first session begins selected. Click another button and its card receives the selected border. The availability badges use a second mapped class, and the final session shows the full state.

The `styles` object is imported once at the top of the module. For example, `styles.card` provides the class for `.card`, while `styles.cardSelected` provides the selected appearance. The template string combines the base class with the optional selected class. React receives one ordinary string in `className`.

---

## Combine and choose classes

An element can use more than one CSS Module class. Read each local class from the mapping and join the strings with a space:

```jsx
<span className={`${styles.badge} ${styles.open}`}>
  Seats open
</span>
```

For a state-based class, choose between known mappings:

```jsx
const cardClassName = isSelected
  ? `${styles.card} ${styles.cardSelected}`
  : styles.card;
```

This keeps the list of possible styles explicit. Avoid creating a class name from arbitrary user text. If a CSS class contains a hyphen, access its exact key with bracket notation, such as `styles["card-title"]`. Names written in camelCase, such as `.cardTitle`, can be accessed with dot notation as `styles.cardTitle`.

---

## Keep global and local styles intentional

Use CSS Modules for component styles that should not accidentally match another component's class names. Keep page-wide defaults, such as the document font, body margin, and a shared color palette, in a regular global stylesheet such as `src/index.css`.

CSS Modules do not make every selector local. A local class such as `.card` is mapped, but a bare selector such as `button` still matches button elements globally. Anchor rules to one of the module's local classes, for example `.card button`, when the rule belongs to that component. Put an intentional global element rule in the global stylesheet.

CSS Modules are not a React feature and are not a security boundary. Generated browser class names can be inspected in developer tools. Their purpose is to reduce accidental style name collisions and make the component's class choices easier to trace.

---

## When to use a CSS Module

| Situation | Useful choice |
| --- | --- |
| A small app with a few shared styles | A regular CSS file with clear class names is simple and works well. |
| A reusable component has styles that should stay close to it | A CSS Module keeps its local class names together with the component. |
| Several components use generic names such as `card`, `title`, or `button` | CSS Modules reduce accidental collisions between those classes. |
| A rule is intentionally shared across the whole app | A regular global stylesheet is clearer. |

CSS Modules do not replace CSS. You still write selectors, responsive rules, hover styles, and focus styles with normal CSS. The build tool only connects local class names to generated names for the app.

---

## Common mistakes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `styles.card` is undefined | The selector name and property name do not match, or the file is not treated as a module. | Check spelling and use the `.module.css` filename convention supported by the project. |
| A class is visible in the file but not on the element | JSX uses a plain string instead of the imported mapping. | Use `className={styles.card}` or combine mapping values into a string. |
| A hyphenated class lookup fails | Dot notation cannot read a key containing a hyphen as one property name. | Use `styles["card-title"]`, or use a camelCase local class. |
| A bare `button` selector changes buttons elsewhere | Element selectors are not made local by CSS Modules. | Scope the selector under a local class, or move an intentional global rule to `index.css`. |
| A generated class name is hard-coded | Generated names are build output and can change. | Always use the mapping from the module import. |
| The module does not load | The import path or filename case is wrong. | Match the file name and relative path exactly. |

When a style is missing, inspect the element and its class attribute in the browser developer tools. Confirm that the imported mapping returned a class, then check the matching selector and its CSS properties.

---

## Practice

1. Add an `isPopular` field to one session and apply a local `featured` class to its card.
2. Add a focus-visible style to the session card without removing the button's keyboard focus indicator.
3. Rename one local class and update every matching `styles` lookup. Confirm no old class names remain.
4. Add a global body font to `src/index.css`. Keep session-specific typography in `SessionPicker.module.css`.
5. Create a separate component with its own `.module.css` file and give it a local class also named `.card`. Confirm the two components keep their own styles.

The app is correct when each card responds to its own classes, the selected style follows React state, and changing one module's local class does not restyle the other component.

---

## Self-check

1. Does React itself generate the CSS Module mapping?
2. What does `styles.card` refer to?
3. How do you apply a base class and an optional selected class together?
4. Does a CSS Module make a bare `button` selector local?
5. Where should a page-wide body rule live?
6. Should generated class strings be hard-coded in JSX or tests?

**Answers:** No, the project's build tool handles CSS Modules. `styles.card` reads the generated class mapping for the local `.card` selector. Join the mapping values into a space-separated `className` string. No, a bare element selector remains global unless it is scoped beneath a local class. Page-wide defaults belong in the global stylesheet. No, generated strings can change; use the imported mapping.

---

## Summary

- A CSS Module is a build-tool feature that returns a mapping for local CSS class names.
- In a Vite project, use the `.module.css` filename convention and import the mapping into the component.
- Read local classes from the mapping and combine them when a component needs more than one class.
- Choose a class from React state or props instead of writing generated class strings by hand.
- Keep app-wide defaults in global CSS, and scope component selectors under local classes.
- CSS Modules help prevent accidental collisions, but they do not replace CSS or provide security.

You can now keep component styles local while continuing to write regular CSS. Use modules when they make a growing component set easier to maintain, and keep truly shared rules global.

<hr>

<a href="035-styling-react-components-with-css.md"><img align="left" src="nav/previous-react-styling.svg" alt="&#8592; Previous: React styling"></a>
<a href="037-css-in-js-with-styled-components.md"><img align="right" src="nav/next-css-in-js-with-styled-components.svg" alt="Next: CSS-in-JS with styled-components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
