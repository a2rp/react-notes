# 001 - Your First React Screen

**Level:** Beginner<br>
**Course section:** Core foundations<br>
**Prerequisites:** Basic JavaScript, HTML, CSS, a terminal, and npm<br>
**Core idea:** A React component describes what the screen should look like. React uses that description to create and update the browser DOM.

This chapter uses the fictional **OpenBench** community workshop app. It creates one small screen, explains the files that connect React to a web page, and shows how JSX places JavaScript values into markup.

**Version note:** The examples use the current stable browser root API, `createRoot`, and ordinary JSX. They do not use experimental React APIs. The setup commands use the current Vite React template. Tool versions can change, so follow the official setup page if the prompts or generated files differ.

---

## What you will learn

By the end of this chapter, you should be able to:

- Start a small React project and run its development server.
- Find the HTML page, React entry file, and first component.
- Explain what the `#root` element, `createRoot`, and `root.render` do.
- Write a function component that returns JSX.
- Put JavaScript values into JSX and use `className` for CSS classes.
- Describe the basic render and commit steps in React.

You will not add state or event handlers yet. The first screen is intentionally static so you can understand how React displays UI before making it interactive.

---

## React describes the screen

With plain DOM code, you can find an element and change it directly. In React, you normally describe the UI you want from the data available to a component. React then keeps the browser DOM in sync with that description.

This is called a **declarative** approach. You describe the result. React handles the DOM work needed to show it.

For example, the data for one OpenBench session can be ordinary JavaScript:

```js
const workshop = {
  title: 'Build your first React screen',
  summary: 'A friendly introduction to building a page from small pieces.',
  date: 'Saturday, 10:00 AM',
  location: 'OpenBench Studio, Bengaluru',
};
```

The screen can display those values in markup:

```jsx
<h2>{workshop.title}</h2>
<p>{workshop.summary}</p>
```

The braces in JSX mean: evaluate this JavaScript expression and put its value here. React does not require the data to be written directly into the markup.

---

## Set up a small React app

For this course, Vite provides a small browser app so the early chapters can focus on React itself. This is a learning setup, not a rule that every production app should use Vite. React's current guidance recommends considering a framework for a new production app, while also documenting build-tool setups such as Vite for projects that need a custom setup or for learning the basics. Create React App is deprecated for new apps, so do not start a new project with `create-react-app`.

Install a supported Node.js version first. Then open a terminal and run:

```bash
npm create vite@latest openbench-first-screen -- --template react
cd openbench-first-screen
npm install
npm run dev
```

Vite prints a local address in the terminal, often `http://localhost:5173/`. Open the address it prints in your browser. Keep the terminal running while you work. To stop the server, focus the terminal and press `Ctrl+C`.

The `npm run dev` command works because the generated `package.json` defines a `dev` script. To see the commands available in a project, inspect the `scripts` section of its `package.json`. Do not open `index.html` as a file from Explorer. The development server processes JSX and serves the app correctly.

The starter normally includes these important files:

| File | Purpose |
| --- | --- |
| `index.html` | The browser page. It contains the element React will manage and points to the JavaScript entry file. |
| `src/main.jsx` | The entry file. It imports the app and asks React to render it. |
| `src/App.jsx` | The first app component. We will replace its starter content with the OpenBench screen. |
| `src/index.css` | The app's global styles. We will replace the starter styles in this chapter. |
| `package.json` | Project dependencies and scripts such as `dev` and `build`. |

In `index.html`, keep the Vite script and the root element, and give the page a useful title:

```html
<title>OpenBench | First React screen</title>
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

The `id="root"` value is an ordinary HTML element ID. The entry file will find this element and create a React root inside it.

---

## Connect React to the page

Replace the contents of `src/main.jsx` with:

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

Here is what each part does:

- `createRoot` comes from `react-dom/client`. It connects React to a browser DOM element.
- `document.getElementById('root')` finds the element from `index.html`.
- `rootElement` is checked so a typo in the HTML produces a useful error instead of a confusing failure later.
- `.render(...)` tells React what UI to display inside that element.
- `<App />` means render the `App` component. Component names start with a capital letter.
- `<StrictMode>` enables extra development checks that help reveal mistakes. It does not add visible UI. Some component code may run more than once in development so React can find unsafe behavior. We will examine this in the Hooks and debugging chapters.
- The imports load the component and global CSS. Modern JSX projects do not need a default `React` import just to write JSX, but React APIs such as `StrictMode` must be imported when used.

A regular client-rendered React app usually creates one root for the app. A framework may create that root for you. If a page was rendered on the server and already contains React-generated HTML, it needs `hydrateRoot` instead. That is an advanced rendering topic, not part of this first client-only screen.

---

## Build the OpenBench screen

Replace the contents of `src/App.jsx` with this component:

```jsx
const workshop = {
  title: 'Build your first React screen',
  summary: 'A friendly introduction to building a page from small pieces.',
  date: 'Saturday, 10:00 AM',
  location: 'OpenBench Studio, Bengaluru',
};

function App() {
  return (
    <main className="page">
      <header className="intro">
        <p className="eyebrow">OpenBench / Community workshops</p>
        <h1>Make something useful, together.</h1>
        <p className="intro-copy">
          Small, beginner-friendly sessions for people who like learning by
          building.
        </p>
      </header>

      <section className="workshop" aria-labelledby="workshop-title">
        <div className="workshop-heading">
          <p className="eyebrow">Next workshop</p>
          <span className="level">Beginner friendly</span>
        </div>

        <h2 id="workshop-title">{workshop.title}</h2>
        <p className="workshop-summary">{workshop.summary}</p>

        <dl className="details" id="workshop-details">
          <div>
            <dt>When</dt>
            <dd>{workshop.date}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>{workshop.location}</dd>
          </div>
        </dl>

        <a className="details-link" href="#about-openbench">
          About OpenBench
        </a>
      </section>

      <p className="footer-note" id="about-openbench">
        OpenBench is a fictional community project used for these learning notes.
      </p>
    </main>
  );
}

export default App;
```

Replace the contents of `src/index.css` with:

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

a {
  color: inherit;
}

.page {
  width: min(100% - 2rem, 64rem);
  margin-inline: auto;
  padding-block: clamp(3rem, 8vw, 6.5rem);
}

.intro {
  max-width: 45rem;
  margin-block-end: 2rem;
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
  max-width: 15ch;
  margin: 0.8rem 0 1rem;
  font-size: clamp(2.4rem, 7vw, 4.8rem);
  line-height: 0.98;
  letter-spacing: -0.055em;
}

.intro-copy,
.workshop-summary {
  color: #bdcbe0;
  line-height: 1.7;
}

.intro-copy {
  max-width: 55ch;
  font-size: 1.075rem;
}

.workshop {
  padding: clamp(1.4rem, 4vw, 2.25rem);
  border: 1px solid #31435d;
  border-radius: 1.25rem;
  background: linear-gradient(145deg, #17243a, #101a2a 72%);
  box-shadow: 0 1.5rem 4rem rgb(0 0 0 / 22%);
}

.workshop-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.level {
  padding: 0.4rem 0.7rem;
  border: 1px solid #3c5475;
  border-radius: 999px;
  color: #c7d9f3;
  font-size: 0.85rem;
}

.workshop h2 {
  margin: 1.4rem 0 0.5rem;
  font-size: clamp(1.4rem, 3vw, 2rem);
}

.workshop-summary {
  max-width: 60ch;
  margin-block: 0;
}

.details {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin: 1.75rem 0;
  padding-block: 1.25rem;
  border-block: 1px solid #2b3a50;
}

.details dt {
  margin-block-end: 0.35rem;
  color: #9eacc0;
  font-size: 0.8rem;
}

.details dd {
  margin: 0;
  font-weight: 600;
}

.details-link {
  color: #a9ceff;
  font-weight: 700;
  text-underline-offset: 0.2em;
}

.details-link:focus-visible {
  outline: 3px solid #a9ceff;
  outline-offset: 4px;
  border-radius: 2px;
}

.footer-note {
  margin-block: 1.5rem 0;
  color: #9eacc0;
  font-size: 0.9rem;
  line-height: 1.6;
}

@media (max-width: 38rem) {
  .workshop-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .details {
    grid-template-columns: 1fr;
  }
}
```

Save both files. Vite should refresh the browser and show a dark page with a large introduction and a workshop card. The CSS is here to make the first screen readable on small and large screens. Later chapters explain styling choices in more depth.

---

## Read the JSX and JavaScript

The first screen uses a few pieces of everyday JavaScript and JSX:

| Code | Meaning |
| --- | --- |
| `const workshop = { ... }` | `const` creates a variable binding that cannot be reassigned. The object stores the workshop's data. The object itself could still be mutated, so treat data used by React as read-only. |
| `function App() { ... }` | A function whose name begins with a capital letter can be used as a React component in JSX. |
| `return ( ... )` | The function returns the UI description for that component. Parentheses make multi-line JSX easier to read. |
| `<App />` | JSX syntax for rendering the component. Do not call it as `App()` yourself. React calls components while rendering. |
| `{workshop.title}` | A JavaScript expression placed inside JSX. The same pattern displays the summary, date, and location. |
| `className="workshop"` | JSX uses `className` to set the HTML `class` attribute. The CSS selector `.workshop` styles that element. |
| `export default App` and `import App ...` | JavaScript modules let one file make a component available to another file. |

JSX looks like HTML, but it is JavaScript syntax that a React build tool transforms for the browser. This is why the app runs through Vite instead of opening the source `.jsx` file directly. In modern React projects, you write JSX inside a component and return it. A component must return one parent element. If you do not want an extra HTML wrapper, use a fragment:

```jsx
function Welcome() {
  return (
    <>
      <h1>Welcome to OpenBench</h1>
      <p>Choose a workshop to explore.</p>
    </>
  );
}
```

The `<>...</>` fragment groups sibling JSX without adding a new element to the page. Tags must be properly closed, including elements such as `<img />` and `<br />`.

The next chapters build on the JavaScript ideas used here. Components and props are expanded in [Chapter 002](./002-build-reusable-ui-pieces.md). Conditions, arrays, `.map()`, and stable list keys are covered in [Chapter 003](./003-show-the-right-data.md). Those chapters introduce the concepts where they become useful instead of front-loading them all into the first screen.

---

## Understand render and commit

On the first page load, React roughly does this:

1. **Render:** React calls `App` and works out the UI described by its JSX.
2. **Commit:** React applies the necessary changes to the browser DOM inside `#root`.
3. **Display:** The browser paints the updated page for the person using it.

When a component's inputs change later, React renders again and commits the changes needed to make the DOM match the latest UI. React can reuse existing DOM nodes. You describe what the screen should be for the current data; you do not manually rebuild the entire page after every change.

The render step should describe UI, not perform unrelated work. Do not send a request, start a timer, or directly change the DOM while a component is rendering. User-triggered work belongs in event handlers, and synchronization with browser or network systems is covered later. Keeping rendering predictable lets React safely calculate updates.

In this example, the `workshop` object is constant, so the page has no changing data yet. The state chapter will show how a user action can change state and make React render the updated screen.

---

## Common first-screen mistakes

### Using `class` in JSX

Use `className` in JSX:

```jsx
<section className="workshop">...</section>
```

The matching CSS selector still uses a period: `.workshop`.

### Starting a component name with a lowercase letter

Write `function App()`, then use `<App />`. A lowercase tag such as `<app />` is treated like a built-in HTML tag, not your component.

### Passing JSX to `createRoot`

`createRoot` needs a browser DOM element. Pass your component to the root's `render` method:

```jsx
const root = createRoot(rootElement);
root.render(<App />);
```

Do not write `createRoot(<App />)`. `<App />` is React UI, not a DOM container.

### Creating multiple roots for one app

For an app built entirely with React, create one root and put the rest of the UI inside its component tree. You do not need a new root for each page section or card.

### Editing React-managed DOM by hand

Avoid changing children inside `#root` with `innerHTML` or manual DOM methods while React manages that area. React may overwrite those changes on its next commit. Use JSX to describe React-owned UI. Direct DOM access has specific uses, such as focusing an input, which we will cover later with refs.

### Expecting the button or link to work without behavior

This first screen has one real in-page link. A visual button without an action would mislead users, so this screen does not include one. Events and interactive controls belong in the next chapter on user actions.

---

## Practice

Complete these tasks without changing the project's setup:

1. Change the workshop title, date, and location in the `workshop` object. Confirm the matching text changes in the page.
2. Add a `duration` property to the object and display it in the details list with a clear label.
3. Change the eyebrow color and card border in CSS. Observe how `className` connects JSX to CSS selectors.
4. Narrow the browser window. Adjust the breakpoint or spacing so the card remains comfortable to read.
5. Trace the startup path aloud: `index.html` contains `#root`, `main.jsx` creates a root, and that root renders `<App />`.

**Stretch task:** Add a second workshop object and sketch how the page could show both sessions. Do not copy the entire card markup yet. Chapter 002 will help you identify reusable components, and Chapter 003 will show how to render a list with keys.

---

## Quick self-check

1. **What does `createRoot` receive?** - A browser DOM element, such as the element with `id="root"`.

2. **What does `root.render(<App />)` do?** - It asks React to display the `App` component inside the root.

3. **Why does JSX use braces around `workshop.title`?** - Braces let JSX evaluate a JavaScript expression and put its value into the UI.

4. **Why should this example not use `document.querySelector(...).innerHTML` to build the card?** - React manages the contents of its root. The component should describe that UI so React can keep the DOM in sync.

5. **Why does `App` start with a capital letter?** - Capitalized JSX names refer to React components. Lowercase names are treated as HTML tags.

---

## Key points

- A component is a JavaScript function that returns a description of UI, usually written in JSX.
- JSX can display JavaScript expressions with braces and uses `className` for CSS classes.
- The HTML root element is the place where React takes control of the page content.
- `createRoot` connects React to that DOM element, and `root.render` displays the component.
- Vite runs and transforms the learning app. React frameworks and production architecture are discussed later.
- Render describes the next UI; commit applies the required DOM changes.

You now have a working first React screen. Continue to [Chapter 002](./002-build-reusable-ui-pieces.md) to split the screen into reusable components and pass data through props.

---

## References

- [React Quick Start](https://react.dev/learn)
- [Creating a React app](https://react.dev/learn/creating-a-react-app)
- [Your first component](https://react.dev/learn/your-first-component)
- [Writing markup with JSX](https://react.dev/learn/writing-markup-with-jsx)
- [Render and commit](https://react.dev/learn/render-and-commit)
- [React `createRoot` reference](https://react.dev/reference/react-dom/client/createRoot)
- [Vite guide](https://vite.dev/guide/)
- [React announcement about Create React App](https://react.dev/blog/2025/02/14/sunsetting-create-react-app)
