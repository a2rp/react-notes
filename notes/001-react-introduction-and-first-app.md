# 001 - React Introduction and Your First App

**Level:** Beginner
**Course section:** Getting started
**Prerequisites:** Basic HTML, CSS, JavaScript, and a terminal
**Core idea:** React helps you describe a user interface as components. It calculates what the screen should show and keeps the browser page in sync with the data your app provides.

This chapter is a complete starting point. You will learn what React is for, what it is not, how a React app starts in the browser, how to read a small component, and how JSX fits into JavaScript. You will run a first screen for OpenBench, a fictional community workshop site.

These notes use JavaScript and modern React function components. They do not require TypeScript, React Native, or knowledge of another React course.

---

## What you will learn

After working through this chapter, you should be able to:

- Explain React in your own words and name a problem it helps solve.
- Recognize the difference between React, JavaScript, JSX, and the browser DOM.
- Identify the HTML element where a React app starts.
- Explain the job of createRoot and root.render.
- Read a function component and recognize where it returns JSX.
- Use a small JavaScript value inside JSX.
- Run and change a React page in your browser.
- Describe React's render and commit steps without needing to know its internal algorithms.

---

## Begin with the user interface

A web page is made from visible and interactive parts: headings, navigation, cards, fields, menus, dialogs, and messages. HTML describes the page structure. CSS controls its appearance. JavaScript adds behavior.

As an interface grows, putting every detail in one large file becomes difficult to understand and change. React lets you split the interface into components. A component can represent one small item, such as a search field, or a larger part, such as a page.

For example, a workshop directory could be organized like this:

- App describes the overall page.
- SiteHeader describes the site heading and navigation.
- WorkshopList describes a list of available workshops.
- WorkshopCard describes one workshop.

Each component has one clear job. The page is composed by placing components inside other components. Later chapters will pass data into reusable components and render a changing list. This first chapter focuses on getting one complete screen on the page.

---

## What React is

React is a JavaScript library for building user interfaces. You write components that describe the interface, and React helps keep the browser page aligned with the current data.

React is not:

- A new programming language. React code is written with JavaScript.
- A replacement for HTML or CSS. JSX resembles markup, and CSS still styles the page.
- A database or server. A React browser app can request data from a server, but React itself does not store your application's server data.
- A requirement for every website. A mostly static page may not need React.

React is useful when the interface has parts that need to respond to changing information. A search results list, shopping cart, sign-up form, dashboard, or booking screen can all be described as components whose visible output follows their data.

A React component is usually a JavaScript function that returns JSX:

~~~jsx
function WelcomeMessage() {
  return <h1>Welcome to OpenBench</h1>;
}
~~~

The function describes a piece of UI. It does not create a browser element by calling document.createElement. React calls the component when it needs to work out what the screen should display.

---

## React, JSX, and the browser DOM

These names refer to different things:

| Term | Meaning |
| --- | --- |
| JavaScript | The programming language used for component logic and data. |
| JSX | A syntax that lets JavaScript files describe markup-like UI. |
| React | The library that calls components and coordinates updates to the interface. |
| Browser DOM | The actual element tree the browser creates for a page. |

JSX is written inside JavaScript, but it is not a string of HTML. A build tool transforms JSX so the browser can run the application. You usually do not need to configure that transformation yourself because modern React project tools include it.

This is JSX:

~~~jsx
const heading = <h1>OpenBench workshops</h1>;
~~~

This is ordinary JavaScript containing a string:

~~~js
const headingText = 'OpenBench workshops';
~~~

Both examples contain a title, but they are different values. The first is a React element description. The second is text that could be inserted into JSX:

~~~jsx
const headingText = 'OpenBench workshops';

function PageTitle() {
  return <h1>{headingText}</h1>;
}
~~~

Curly braces inside JSX let you use a JavaScript expression. In the example, {headingText} evaluates to the string, and React displays that text inside the heading.

---

## How React puts a page on screen

A browser page and a React component are not the same thing. The browser owns the DOM. React uses a DOM element as the place where it can manage its part of the page.

A simple React app follows this path:

1. The browser loads index.html.
2. index.html contains an element reserved for the app, usually a div with the ID root.
3. JavaScript finds that element and creates a React root for it.
4. The root renders the top-level component, often named App.
5. React calls components to work out the UI and commits the needed changes to the browser DOM.

A modern Vite project connects the root and component in src/main.jsx:

~~~jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Could not find the root element in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
~~~

Read the file from top to bottom:

- createRoot comes from react-dom/client. It connects React to a browser DOM element.
- document.getElementById('root') finds the element that index.html reserved for React.
- The error check gives a readable message if that element is missing.
- render with App tells the root to display the App component.
- StrictMode enables extra development checks that help reveal some mistakes. It does not add a visible element to the page.

A project normally has one createRoot call for its main React app. If you use a framework, the framework often creates this root for you.

---

## Render and commit in plain language

React work is often described in two important steps:

1. **Render:** React calls your component functions to calculate what the UI should look like for the current inputs.
2. **Commit:** React applies the required changes to the browser DOM.

On the first page load, React renders the component tree and commits the initial UI. Later, when relevant state or props change, React can render again and commit the updates that are needed.

A render does not mean the entire browser page is thrown away and recreated. A component may run again while the resulting DOM stays the same. React compares the new UI description with the previous one and applies the necessary updates. You should focus on describing the right UI, not on manually calculating DOM changes.

This distinction gives React components a useful job: calculate what should appear. A component should not directly add and remove its own rendered elements with browser DOM methods. You will learn the safe, specific cases for DOM access later.

---

## A careful note about the Virtual DOM

You may hear the phrase **Virtual DOM** in React introductions. It is a shorthand people use when explaining that React creates a description of the UI before applying needed changes to the browser DOM.

It can be a useful first picture, but it is easy to take too literally. It does not mean that you need to create or manage a second DOM yourself. It also does not mean every component render causes the whole page to be replaced. The practical model for this course is:

- Your component returns a description of the UI.
- React renders components to calculate the next description.
- React commits required changes to the real browser DOM.
- You use props and state to describe what should appear, and React handles DOM updates.

The term is useful context, not an API you need to call. Learn the render and commit model first; it is a clearer guide for everyday React code.

---

## What you should know before starting

You do not need to be an expert. These basics make the first app easier to follow.

### HTML

Know what common elements are for:

- Headings such as h1 and h2.
- Paragraphs, links, buttons, and lists.
- Inputs and labels.
- Semantic page areas such as main, header, and section.

### CSS

Be familiar with:

- Selectors and class names.
- The box model: content, padding, border, and margin.
- Basic layout with Flexbox or Grid.
- How styles from a CSS file affect matching HTML elements.

### JavaScript

Recognize:

- Variables declared with const and let.
- Functions and arrow functions.
- Strings, numbers, arrays, and objects.
- Importing a value from another file.
- Calling a function and returning a value.

You will also see map, destructuring, and async/await in later lessons. If one of these is new, review it when it first appears. The React course will explain the syntax used in its examples, but learning all of JavaScript is a separate subject.

### Terminal and npm

You should be able to:

- Open a terminal in a project folder.
- Run a command and wait for it to finish.
- Read the local web address printed by a development server.
- Stop the development server with Ctrl+C.

---

## Create a small React project

For this course's first practice app, use Vite to create a small JavaScript project. Vite starts a local development server and transforms JSX while you work.

Run these commands:

~~~bash
npm create vite@latest openbench-react-intro -- --template react
cd openbench-react-intro
npm install
npm run dev
~~~

Before starting, make sure Node.js and npm are installed. Check them in a terminal with `node --version` and `npm --version`. Vite's supported Node.js versions can change; check its [current setup guide](https://vite.dev/guide/) if the create command reports a version error. At the time these notes were written, Vite lists Node.js 20.19+ or 22.12+.

Open the local address shown in the terminal. Vite's React template includes files such as `index.html`, `src/main.jsx`, `src/App.jsx`, and CSS files. The exact starter contents can change, so use the project you created and replace the contents of the files shown below.

This lightweight setup is for learning React fundamentals. React's current documentation recommends considering a framework when starting a production application, because a framework can provide common solutions for routing, data loading, rendering, and deployment. A small Vite project is useful here because it lets you see the React entry point directly.

---

## Build the first OpenBench screen

Replace src/App.jsx with this component:

~~~jsx
function WelcomePanel() {
  const workshopTitle = 'Build your first useful interface';
  const workshopDescription =
    'A beginner workshop for turning a simple idea into a clear web page.';

  return (
    <section className="welcome-card" aria-labelledby="workshop-title">
      <p className="eyebrow">Featured workshop</p>
      <h2 id="workshop-title">{workshopTitle}</h2>
      <p>{workshopDescription}</p>
      <a className="text-link" href="#next-steps">
        See what comes next
      </a>
    </section>
  );
}

export default function App() {
  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">OpenBench</p>
        <h1>Learn React by building a real screen</h1>
        <p>
          Start with one page, understand its pieces, and make it more useful
          as you learn.
        </p>
      </header>

      <WelcomePanel />

      <section className="next-steps" id="next-steps">
        <h2>Your first step</h2>
        <p>
          Read the page as a component tree: the page contains a heading and a
          workshop panel.
        </p>
      </section>
    </main>
  );
}
~~~

Now replace src/index.css with:

~~~css
:root {
  font-family: system-ui, sans-serif;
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

a {
  color: inherit;
}

.page-shell {
  width: calc(100% - 2rem);
  max-width: 68rem;
  margin: 0 auto;
  padding: 4rem 0;
}

.page-heading {
  max-width: 44rem;
  margin-bottom: 2rem;
}

.page-heading h1 {
  margin: 0.25rem 0 0.75rem;
  font-size: clamp(2rem, 5vw, 3.5rem);
  line-height: 1.08;
}

.page-heading > p:last-child,
.welcome-card > p:not(.eyebrow),
.next-steps p {
  color: #4b5870;
  line-height: 1.7;
}

.eyebrow {
  margin: 0;
  color: #345db5;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.welcome-card,
.next-steps {
  padding: 1.5rem;
  border: 1px solid #d5deec;
  border-radius: 1rem;
  background: #fff;
}

.welcome-card {
  max-width: 42rem;
}

.welcome-card h2,
.next-steps h2 {
  margin: 0.5rem 0;
}

.text-link {
  display: inline-block;
  margin-top: 0.5rem;
  color: #234ba0;
  font-weight: 700;
}

.next-steps {
  max-width: 42rem;
  margin-top: 1rem;
}

@media (max-width: 600px) {
  .page-shell {
    padding: 2rem 0;
  }

  .welcome-card,
  .next-steps {
    padding: 1.125rem;
  }
}
~~~

Save both files. Vite should refresh the browser. You should see an OpenBench page with a large heading, one workshop card, a link that moves to the next section, and responsive spacing.

### Read the component from top to bottom

In App.jsx:

- WelcomePanel is a component because it is a JavaScript function whose name starts with a capital letter and whose return value is JSX.
- The two const declarations hold ordinary JavaScript strings. They are not React state.
- {workshopTitle} and {workshopDescription} insert those values into JSX.
- className gives an element a CSS class. JSX uses className for the browser's class attribute.
- `<WelcomePanel />` places that component inside `App`.
- export default makes App the main component that main.jsx imports.

App is the root component for this page, but it does not create the browser root. main.jsx connects the component to the root DOM element. Keeping these jobs separate makes it easier to find where startup happens and where the screen is described.

The link uses a regular href because it moves to a section in the document. Do not use a button for something that is really navigation. Later lessons explain how React handles actions such as saving a form or changing a selected item.

---

## JSX rules to remember

JSX looks familiar if you know HTML, but it follows JavaScript rules:

- Return one parent element. Use a meaningful element such as `main` or a fragment `<>...</>` if you need to group several siblings.
- Close every element. Write self-closing input and image tags, not unclosed HTML-style tags.
- Use `className` for CSS classes.
- Put JavaScript expressions inside braces, for example `{workshopTitle}`.
- Put static text and attribute values in quotes, for example href="#next-steps".
- Use a capitalized name for a React component, such as `<WelcomePanel />`.
- Use lowercase names for built-in HTML elements, such as `section` and `h1`.

A JSX expression can contain a value or a calculation:

~~~jsx
const attendeeCount = 8;

<p>{attendeeCount} places are available.</p>
<p>{attendeeCount + 2} places after adding two more.</p>
~~~

Curly braces are not required around ordinary text:

~~~jsx
<p>Registration opens on Monday.</p>
~~~

Do not put arbitrary statements such as if directly inside JSX braces. JSX expects an expression that produces a value. You will learn common ways to show conditional content in the chapter about displaying data.

---

## What this first app does and does not do

This page is intentionally static. The workshop title and description are JavaScript constants, so the card displays the same information each time it renders. The link uses standard browser navigation to another section of the same page.

It does not yet have:

- A button that changes data.
- A form that submits registration.
- A list loaded from a server.
- A route to another page.

Those features need additional React ideas. They will be introduced one at a time in later notes. A static first screen is useful because you can focus on how the project starts, how components return JSX, and how CSS styles the result.

---

## Check your work

Use this short checklist:

- The terminal shows a local address and no build error.
- The browser displays the OpenBench title and workshop card.
- The See what comes next link moves to the lower section.
- The page still fits a narrow browser window.
- Changing workshopTitle changes the card heading after you save the file.
- Changing the className spelling or removing a closing tag causes a visible style or build problem that you can locate and fix.

Open the browser developer tools if the page is blank. Check the Console for a useful error message. Check the terminal for build errors. Verify that index.html still contains the root element, main.jsx looks for the same ID, and App.jsx exports a component.

---

## Common beginner questions

### Do I need to write React imports in every JSX file?

Modern React project tools support the automatic JSX transform, so this example does not need a default React import just to write JSX. You still import individual React APIs when you use them, such as useState in a later lesson.

### Is React a framework?

React describes itself as a library for building user interfaces. A complete web application may also use a framework or separate tools for routing, server data, and deployment. You can learn React fundamentals before choosing those tools.

### Does React replace the browser DOM?

No. The browser DOM is still the page that the browser displays and interacts with. React manages the part of that DOM assigned to its root.

### Does every React render change the browser DOM?

No. Rendering means React calls components to calculate the next UI. If the result does not require a DOM change, React may commit no visible update for that part.

### What is the Virtual DOM?

It is a common shorthand for React's in-memory description of UI. It can help explain that React works out updates before applying needed changes, but you do not create or manage it directly. The render and commit model is more useful when writing application code.

### Do I need to memorize React's origin or latest version number?

No. Project history can be interesting, and version compatibility matters when installing packages, but neither is needed to build your first component. Check the official documentation and the project dependencies when you need version-specific details.

### Should I use a React framework right away?

For learning the basics, a small Vite app makes the entry point visible. For a production application, compare the framework options in the official React setup guide because a framework can provide routing, data loading, and rendering decisions.

---

## Practice

Make the OpenBench first screen your own:

1. Change the workshop title and description to describe a topic you would attend.
2. Add a second paragraph that explains who the workshop is for.
3. Add a second section with a heading and a list of three things someone will practice.
4. Create a WorkshopSummary component for that section and include it from App.
5. Add a link at the top that points to the new section. Use an ID on the target.
6. Change the CSS colors and spacing while keeping the text readable on both a wide and narrow screen.
7. Explain which file starts the app, which component is the page, and which file styles it.

Do not add state, click handlers, or a UI library yet. The next learning steps will introduce interaction after the basic component and JSX structure feels familiar.

---

## Quick self-check

Try answering these without looking at the answers above:

1. In one sentence, what problem does React help solve?
2. What is the difference between JSX and the browser DOM?
3. What does createRoot connect, and what does root.render display?
4. Why does a component name such as WelcomePanel start with a capital letter?
5. Why can a component run again without the browser replacing the whole page?
6. Why does JSX use className in this example?
7. Which file would you inspect first if the browser says the root element is missing?

You are ready to continue when you can answer these and run your modified screen without copying the complete example.

---

## What introductory React material should establish

A beginner introduction should establish what React helps build, what background knowledge is useful, and how a component becomes visible in a browser. It should also explain React's rendering model without implying that learners need to manually manage an in-memory DOM.

The referenced W3Schools introduction is a compact starting point: it introduces React as a UI library, names UI components, gives a high-level rendering explanation, lists HTML, CSS, and JavaScript as prerequisites, and includes brief project history. This chapter keeps those useful entry topics, then adds a runnable JavaScript project, the modern browser root, a concrete first screen, practical JSX rules, and a more precise render-and-commit explanation.

A specific React release number and detailed origin history are not prerequisites for learning the first app. Release information changes, so use current documentation when a version matters. The wording, examples, exercise, and course scenario in this chapter are written for these notes rather than copied from the reference.

---

## Summary

- React is a JavaScript library for describing user interfaces with components.
- Components return JSX, which is transformed by the project tooling.
- index.html provides a DOM element for the app, and createRoot connects React to it.
- React renders components to calculate the UI and commits the changes that are needed.
- The browser DOM remains real; React manages the portion assigned to its root.
- JSX uses a few rules that differ from HTML, including className, braces for JavaScript expressions, closed tags, and one parent element.
- A small static page is the right first step. Events, state, forms, lists, and server data come later.
- You can learn React fundamentals with JavaScript before choosing a production framework.

The next chapter will build more reusable components and explain how to pass information to them.

---

## References

- [W3Schools: React Introduction](https://www.w3schools.com/react/react_intro.asp)
- [React Quick Start](https://react.dev/learn)
- [React: Render and Commit](https://react.dev/learn/render-and-commit)
- [React: Creating a React App](https://react.dev/learn/creating-a-react-app)
- [React DOM: createRoot](https://react.dev/reference/react-dom/client/createRoot)
- [React DOM: Common JSX Elements](https://react.dev/reference/react-dom/components/common)
- [Vite: Getting Started](https://vite.dev/guide/)
