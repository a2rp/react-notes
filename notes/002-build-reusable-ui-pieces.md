# 002 - Build Reusable UI Pieces

**Level:** Beginner<br>
**Course section:** Core foundations<br>
**Prerequisites:** Basic JavaScript, HTML, CSS, a terminal, and npm<br>
**Core idea:** A component receives its information through props and returns a piece of UI. A parent can compose components and supply flexible nested content through `children`.

This chapter is self-contained. You do not need to read an earlier React chapter to follow it. It builds a small OpenBench workshop page from reusable cards and explains every React idea used in the example.

**Version note:** The examples use stable function components, JSX, and ordinary JavaScript props. They do not use experimental APIs or TypeScript.

---

## What you will learn

By the end of this chapter, you should be able to:

- Explain what a component is and why a screen is built from components.
- Create and use a function component with a capitalized name.
- Pass strings and JavaScript values to a component with props.
- Read props with parameter destructuring and choose sensible default values.
- Pass nested JSX through the special `children` prop.
- Compose a page from smaller components and move a reusable component into its own file.
- Keep components predictable by treating props as read-only inputs.

---

## Why split a screen into components?

A web page can begin as one large component. As it grows, the same visual pattern often appears more than once. Workshop cards, navigation items, profile summaries, and alert panels may share the same structure while showing different information.

Copying the same markup for every card creates a maintenance problem. If the card layout needs a change, every copy has to be found and updated. A **component** gives that pattern one named implementation. The parent screen can use it several times and provide different information each time.

Think of a component as a small UI function:

```text
input values (props) -> component -> returned UI (JSX)
```

For the OpenBench page, `App` will arrange the page, while `WorkshopCard` will define the repeated card layout. The card will not need to know which page uses it or where its text came from.

---

## Start a standalone practice app

If you already have a Vite React app, you can use it. Otherwise, create one with these commands:

```bash
npm create vite@latest openbench-components -- --template react
cd openbench-components
npm install
npm run dev
```

Open the local address printed by Vite. Keep that development server running while you edit. The React template may include demo styles or extra files. For this exercise, replace the contents of `src/main.jsx`, `src/App.jsx`, and `src/index.css`, and create `src/components/WorkshopCard.jsx`.

The HTML page must contain the root element React manages:

```html
<div id="root"></div>
```

The Vite template already includes this element and loads `src/main.jsx`. Do not open the `.jsx` source file directly in the browser. Use the development server so Vite can transform JSX.

---

## Create and use a function component

Create `src/components/WorkshopCard.jsx` and add:

```jsx
export default function WorkshopCard() {
  return (
    <article className="workshop-card">
      <h2>Build a tiny web page</h2>
      <p>A short introduction to shaping a page with React.</p>
    </article>
  );
}
```

This is a **function component**. It is an ordinary JavaScript function that returns JSX. Its name begins with a capital letter because uppercase JSX names refer to components. Lowercase names are treated as built-in HTML elements, such as `<article>` and `<p>`.

The `export default` statement makes this component available to other files. Now `src/App.jsx` can import and use it:

```jsx
import WorkshopCard from './components/WorkshopCard.jsx';

export default function App() {
  return (
    <main>
      <h1>OpenBench workshops</h1>
      <WorkshopCard />
      <WorkshopCard />
    </main>
  );
}
```

`<WorkshopCard />` is how a component is used in JSX. The two tags ask React to render two uses of the same component. At this point the cards look identical because the component has no inputs yet.

The import name must match the file path and letter case. `WorkshopCard.jsx` and `workshopCard.jsx` are different filenames on many systems. Keep the component function at the top level of its file. Do not create a new component function inside `App` while `App` is rendering.

---

## Pass different information with props

**Props** are the inputs passed from a parent component to a child component. They look like attributes on a JSX tag, but custom components can receive JavaScript values such as strings, numbers, booleans, objects, arrays, functions, and JSX.

Here, `App` passes two different sets of values:

```jsx
<WorkshopCard
  title="Build a tiny web page"
  date="Saturday, 10:00 AM"
/>

<WorkshopCard
  title="Make a simple browser game"
  date="Sunday, 1:00 PM"
/>
```

Read those values in the component function. React gives a function component one argument: an object containing its props. Destructuring selects the fields the component needs:

```jsx
function WorkshopCard({ title, date }) {
  return (
    <article className="workshop-card">
      <h2>{title}</h2>
      <p>{date}</p>
    </article>
  );
}
```

This parameter:

```js
function WorkshopCard({ title, date }) {
```

is a shorter way to write:

```js
function WorkshopCard(props) {
  const title = props.title;
  const date = props.date;
}
```

Use the form that makes the component easiest to read. Destructuring is common when the component needs a few named values.

### Pass a JavaScript value

Quoted JSX attributes pass strings. Use braces when the value comes from JavaScript:

```jsx
const sessionDate = 'Saturday, 10:00 AM';

<WorkshopCard title="Build a tiny web page" date={sessionDate} />
```

The same rule applies to numbers and booleans:

```jsx
<WorkshopCard title="OpenBench basics" seatCount={8} featured={true} />
```

In JSX, a boolean prop can be shortened to `featured` when its value is `true`:

```jsx
<WorkshopCard featured />
```

Strings, expressions, and boolean props are still just values supplied by the parent. A child should not need to know how the parent chose them.

### Give a prop a default value

If a component has a useful fallback, set it in the destructured parameter:

```jsx
function WorkshopCard({ title, level = 'All levels' }) {
  return (
    <article className="workshop-card">
      <h2>{title}</h2>
      <p>{level}</p>
    </article>
  );
}
```

If the parent omits `level`, the component displays `All levels`. A default parameter is used when the value is missing or `undefined`. It does not replace an explicit value such as `null` or an empty string, so prefer passing meaningful values from the parent.

---

## Use `children` to compose flexible content

Some components provide a wrapper or layout but should let their parent decide what goes inside. JSX passes nested content to a component in a prop named `children`.

The parent can write:

```jsx
<WorkshopCard title="Build a tiny web page">
  <p>Bring a laptop and a question to explore.</p>
</WorkshopCard>
```

The component receives and places that nested JSX:

```jsx
function WorkshopCard({ title, children }) {
  return (
    <article className="workshop-card">
      <h2>{title}</h2>
      <div className="workshop-card__extra">{children}</div>
    </article>
  );
}
```

The component does not need to understand whether `children` is a paragraph, an icon, or a group of elements. It provides a place for the parent to insert the content. Use named props such as `title`, `date`, or `level` for information with a clear meaning. Use `children` for content that belongs inside a wrapper or layout.

---

## Build the complete workshop page

The following files make a complete browser example. They repeat the small amount of setup required to make this chapter usable on its own.

Create or replace `src/main.jsx`:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('The page is missing its #root element.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Create or replace `src/components/WorkshopCard.jsx`:

```jsx
export default function WorkshopCard({
  title,
  summary,
  date,
  location,
  level = 'All levels',
  children,
}) {
  return (
    <article className="workshop-card">
      <div className="workshop-card__topline">
        <span className="level-tag">{level}</span>
      </div>

      <h3>{title}</h3>
      <p className="workshop-card__summary">{summary}</p>

      <dl className="workshop-card__details">
        <div>
          <dt>When</dt>
          <dd>{date}</dd>
        </div>
        <div>
          <dt>Where</dt>
          <dd>{location}</dd>
        </div>
      </dl>

      <div className="workshop-card__extra">{children}</div>
    </article>
  );
}
```

Create or replace `src/App.jsx`:

```jsx
import WorkshopCard from './components/WorkshopCard.jsx';

const firstWorkshop = {
  title: 'Build a tiny web page',
  summary: 'Shape a clear page from a heading, a short description, and useful details.',
  date: 'Saturday, 10:00 AM',
  location: 'OpenBench Studio, Bengaluru',
  level: 'First steps',
};

const secondWorkshop = {
  title: 'Make a simple browser game',
  summary: 'Plan a small game screen and learn how its interface can be organized.',
  date: 'Sunday, 1:00 PM',
  location: 'OpenBench Studio, Bengaluru',
  level: 'Beginner friendly',
};

export default function App() {
  return (
    <main className="page">
      <header className="page-heading">
        <p className="eyebrow">OpenBench / Learn together</p>
        <h1>Choose a workshop</h1>
        <p className="page-intro">
          Small, friendly sessions for learning by making something practical.
        </p>
      </header>

      <section aria-labelledby="sessions-title">
        <h2 className="section-title" id="sessions-title">
          Upcoming sessions
        </h2>

        <div className="workshop-grid">
          <WorkshopCard
            title={firstWorkshop.title}
            summary={firstWorkshop.summary}
            date={firstWorkshop.date}
            location={firstWorkshop.location}
            level={firstWorkshop.level}
          >
            <p>Bring a laptop and one small question to explore.</p>
          </WorkshopCard>

          <WorkshopCard
            title={secondWorkshop.title}
            summary={secondWorkshop.summary}
            date={secondWorkshop.date}
            location={secondWorkshop.location}
            level={secondWorkshop.level}
          >
            <p>No game development experience is needed.</p>
          </WorkshopCard>
        </div>
      </section>
    </main>
  );
}
```

Create or replace `src/index.css`:

```css
:root {
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  color: #edf3ff;
  background: #09111f;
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
  background:
    radial-gradient(ellipse at 15% 0%, #1b3154 0, transparent 42%),
    #09111f;
}

.page {
  width: min(100% - 2rem, 68rem);
  margin-inline: auto;
  padding-block: clamp(3rem, 8vw, 6rem);
}

.page-heading {
  max-width: 44rem;
  margin-block-end: 3rem;
}

.eyebrow {
  margin: 0;
  color: #9bc4ff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0.8rem 0 1rem;
  font-size: clamp(2.5rem, 7vw, 4.5rem);
  line-height: 1;
  letter-spacing: -0.05em;
}

.page-intro,
.workshop-card__summary {
  color: #bdcbe0;
  line-height: 1.7;
}

.page-intro {
  max-width: 55ch;
  font-size: 1.1rem;
}

.section-title {
  margin-block: 0 1.25rem;
  font-size: 1.35rem;
}

.workshop-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.workshop-card {
  padding: clamp(1.3rem, 3vw, 2rem);
  border: 1px solid #31435d;
  border-radius: 1.1rem;
  background: linear-gradient(145deg, #17243a, #101a2a 72%);
  box-shadow: 0 1.25rem 3.5rem rgb(0 0 0 / 18%);
}

.workshop-card__topline {
  display: flex;
  justify-content: flex-start;
}

.level-tag {
  padding: 0.4rem 0.7rem;
  border: 1px solid #3c5475;
  border-radius: 999px;
  color: #c7d9f3;
  font-size: 0.8rem;
}

.workshop-card h3 {
  margin: 1.15rem 0 0.5rem;
  font-size: 1.4rem;
  line-height: 1.25;
}

.workshop-card__summary {
  margin-block: 0;
}

.workshop-card__details {
  display: grid;
  gap: 0.85rem;
  margin: 1.4rem 0;
  padding-block: 1.1rem;
  border-block: 1px solid #2b3a50;
}

.workshop-card__details dt {
  margin-block-end: 0.25rem;
  color: #9eacc0;
  font-size: 0.78rem;
}

.workshop-card__details dd {
  margin: 0;
  font-weight: 600;
}

.workshop-card__extra {
  color: #a9ceff;
  font-size: 0.9rem;
  line-height: 1.6;
}

.workshop-card__extra p {
  margin: 0;
}

@media (max-width: 42rem) {
  .workshop-grid {
    grid-template-columns: 1fr;
  }
}
```

The same `WorkshopCard` component now appears twice with different props and different nested notes. Its structure and styles stay in one place. The page decides which workshop values and extra content belong in each card.

---

## Follow the component tree

The example is composed in this order:

```text
App
└── page section
    ├── WorkshopCard for the first session
    │   └── nested note passed as children
    └── WorkshopCard for the second session
        └── a different nested note passed as children
```

`App` is the parent of both `WorkshopCard` uses. It passes each card its data through props. Each card is a child component of `App`, and its nested note is provided through `children`.

This is **composition**: build a larger interface by placing smaller components inside one another. A component does not need to know everything about its parent. It needs a clear set of inputs and a clear piece of UI to return.

---

## Choose props or children

Use named props when the value has a stable role in the component:

| Need | Good choice | Example |
| --- | --- | --- |
| A card's heading | Named prop | `title="Build a tiny web page"` |
| A date shown in a known field | Named prop | `date={firstWorkshop.date}` |
| A default level label | Named prop with a fallback | `level = 'All levels'` |
| A note, icon, or custom content inside the card | `children` | `<WorkshopCard>...</WorkshopCard>` |

Do not turn every text fragment into a prop if the parent needs to control a flexible piece of nested UI. Also do not use `children` for data that has a specific meaning, such as a date or location. A clear interface makes the component easier to reuse correctly.

Props can also contain callback functions. A parent can pass a function so a child can report that a user did something. The child still does not change its own props. We will use this pattern in the events chapter.

---

## Keep component inputs read-only

Props are **read-only inputs** for a render. A child component should use them to calculate its output, not overwrite them.

Do not do this:

```jsx
function WorkshopCard({ title }) {
  title = title.toUpperCase();
  return <h2>{title}</h2>;
}
```

Instead, create a separate value for presentation:

```jsx
function WorkshopCard({ title }) {
  const displayTitle = title.toUpperCase();
  return <h2>{displayTitle}</h2>;
}
```

For objects and arrays, do not change their contents either. If a card receives `workshop`, do not assign to `workshop.title`. A parent that needs new information should pass updated props. State, which lets a component respond to user actions, is a different concept taught later.

Keeping a component pure means that the same props produce the same UI and that rendering does not perform unrelated work. Do not send requests, start timers, or edit the browser DOM inside the component body. React may render a component again when it needs to calculate an update.

---

## Organize component files

For this small example, `App.jsx` is the page composition and `WorkshopCard.jsx` is the reusable card. A separate file is useful because the card has a clear purpose and can be used in more than one place.

Useful everyday conventions:

- Use a capitalized function name for a component and a filename that clearly names it, such as `WorkshopCard.jsx`.
- Use a default export when a file is centered on one main component. The import name can technically differ, but keep it the same as the component name so the code is easy to scan.
- Use a named export when a file intentionally provides several related values or components. A named export must be imported with its matching name inside braces.
- Keep a component at the top level of a module. Defining a component function inside another component creates a new component type during rendering and can reset the nested UI's state.
- Split a component when it has a meaningful job, repeated structure, or its own styling and behavior. Do not create a new file for every single HTML element.

Default and named exports look like this:

| Export | Import |
| --- | --- |
| `export default function WorkshopCard() {}` | `import WorkshopCard from './WorkshopCard.jsx';` |
| `export function WorkshopBadge() {}` | `import { WorkshopBadge } from './WorkshopBadge.jsx';` |

For a single card component, the example uses a default export. The export and import syntax must agree. Trying to import a default export with braces, or a named export without braces, causes a module error.

---

## Common mistakes and fixes

### Passing a value but not using it

The parent can pass `title="..."`, but the card must receive and display that prop. Check both sides: the JSX tag where the prop is passed and the component parameter where it is read.

### Forgetting braces around a JavaScript value

This passes the literal text `firstWorkshop.title`:

```jsx
<WorkshopCard title="firstWorkshop.title" />
```

This passes the value stored in the variable:

```jsx
<WorkshopCard title={firstWorkshop.title} />
```

Quoted attributes are strings. Braces evaluate JavaScript expressions.

### Calling the component like a regular function

Do not write `WorkshopCard({ title: '...' })` inside JSX. Use `<WorkshopCard title="..." />`. React owns the rendering process and must be able to track component identity and updates.

### Trying to edit a prop

Props are not local variables for changing parent data. Calculate a new display value or ask the parent to pass a different value through a callback when the interface needs interaction.

### Confusing a component with its children

`<WorkshopCard />` is the component. The text nested between `<WorkshopCard>` and `</WorkshopCard>` is passed to it as `children`. The component must render `{children}` somewhere for that nested content to appear.

### Making a component for every wrapper

Abstraction is useful when it gives a name to a repeated pattern or a meaningful responsibility. If a component is used only once and adds no clarity, a simple HTML element may be better.

### Defining a component inside another component

Keep `WorkshopCard` outside `App`, usually in its own file. Defining it inside `App` causes React to see a new component type on each render, which can reset child state and is harder to debug.

---

## Practice

1. Add a `duration` prop to `WorkshopCard` and display it with a `Duration` label in the details list.
2. Add a third workshop using the same component. Do not copy the card's internal markup into `App`.
3. Omit `level` from one card and confirm that its default text appears.
4. Change the nested paragraph of one card without changing the other card's note. This demonstrates why `children` is flexible.
5. Move the order of the `WorkshopCard` attributes around. Confirm that the component still works because each value is read by its prop name.
6. Make a small visual change in `WorkshopCard.jsx` and verify it appears in both cards.

**Practice check:** The two cards should share the same HTML structure and CSS rules. Their title, summary, date, location, level, and nested note should remain independently configurable from `App.jsx`.

---

## Quick self-check

1. **What are props?** - Values a parent passes to a child component as inputs.

2. **How do you read two props with destructuring?** - Write them in the component's parameter, such as `function WorkshopCard({ title, date })`.

3. **What does nested JSX become inside a component?** - It is passed through the `children` prop.

4. **Can a child overwrite a prop to update the parent's value?** - No. Props are read-only. The parent chooses what values to pass.

5. **When should you create a reusable component?** - When a UI pattern repeats or a piece of UI has a clear responsibility that makes the page easier to understand.

6. **What is the difference between a default export and a named export?** - A file has at most one default export, imported without braces. Named exports are imported by name inside braces.

---

## Key points

- A function component accepts props and returns JSX.
- Use a capitalized component name and render it with JSX, such as `<WorkshopCard />`.
- Props make one component configurable without copying its implementation.
- Use named props for meaningful data and `children` for flexible nested content.
- Props are read-only inputs. A component should not mutate them or perform side effects during render.
- Composition means arranging small components to build a larger interface.
- Keep components at the top level of a file and split them when that improves reuse or clarity.

This chapter contains everything needed to understand components, props, children, and composition. The next topic introduces conditions and lists. This example intentionally uses two explicit card instances so you can focus on component reuse before learning list rendering.

---

## References

- [Your first component](https://react.dev/learn/your-first-component)
- [Importing and exporting components](https://react.dev/learn/importing-and-exporting-components)
- [Passing props to a component](https://react.dev/learn/passing-props-to-a-component)
- [Keeping components pure](https://react.dev/learn/keeping-components-pure)
- [Rules of React](https://react.dev/reference/rules)
- [Vite guide](https://vite.dev/guide/)
