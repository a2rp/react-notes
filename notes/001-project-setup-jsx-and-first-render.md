# 001 - Project Setup, JSX, and First Render

> **Level:** Beginner - **Section:** React foundations - **Prerequisites:** Basic JavaScript, HTML, CSS, and npm
>
> **Goal:** Start a small React project, run it in a browser, understand the files that launch it, and edit its first screen with JSX.

## What you will learn

- What React does and what a development tool such as Vite does.
- How to create and run a small React project locally.
- Where the HTML page and React entry point are.
- How to edit a component and see the browser update.
- The JSX rules you will use every day.
- How to run a production build and recognize common setup mistakes.

---

## 1. React and the project tool have different jobs

React is the UI library. You write components that describe what the page should show. A browser tool such as Vite runs a local development server, transforms JSX for the browser, reloads your page as you edit, and prepares the files for a production build.

For this first chapter, use Vite to learn the React basics in a small client-rendered app. React's current guidance recommends starting most new production applications with a framework, while also documenting a from-scratch setup for learning React or for cases where a framework is not a fit. Chapter 018 will explain the framework choice in more detail. Avoid older tutorials that start with Create React App, which React has deprecated.

---

## 2. Check your local tools

Open a terminal and check that Node.js and npm are available:

~~~bash
node --version
npm --version
~~~

Use a Node.js version supported by the current Vite release. The current Vite guide requires Node.js 20.19+ or 22.12+; template requirements can be higher. If the project setup reports an unsupported version, follow the current [Vite compatibility instructions](https://vite.dev/guide/).

You should also be comfortable with basic JavaScript functions, arrays, objects, imports and exports, plus simple HTML and CSS. React uses those foundations directly.

---

## 3. Create and run the starter project

Create a JavaScript React project:

~~~bash
npm create vite@latest react-basics -- --template react
cd react-basics
npm install
npm run dev
~~~

Open the local URL printed by the dev server in your browser. Vite commonly uses localhost port 5173, but the terminal output is the source of truth if that port is busy.

The command creates a starter project with React and Vite configured. The install command downloads the packages declared by the project. The dev command starts the local development server. Keep that terminal running while you work; stop it with Ctrl+C when you are finished.

If you already have a project, do not create another one just to follow this chapter. Chapter 018 covers project organization and framework setup choices.

---

## 4. Know the few files you will edit

A new Vite React project includes more files, but these are the useful starting points:

| File or folder | What it does |
| --- | --- |
| `index.html` | The browser page. It contains the root element and loads the React entry module. |
| `src/main.jsx` | The JavaScript entry point that creates the React root and renders the app. |
| `src/App.jsx` | The starter screen. You will edit this component first. |
| `src/index.css` | Global styles imported by the entry point. |
| `package.json` | Project metadata, dependencies, and commands such as dev and build. |
| `package-lock.json` | Records the resolved npm dependency versions for repeatable installs. |
| `node_modules/` | Installed packages. npm recreates this folder, so do not edit it or commit it. |

In `index.html`, Vite's starter page has a root element and a script that loads `src/main.jsx`. React renders the app inside that root element. The project can have other files and folders; you only need this path to understand where the first screen comes from.

---

## 5. Edit the first screen

Open `src/App.jsx` and replace the starter screen with this component:

~~~jsx
function App() {
  const subject = "React";

  return (
    <main>
      <h1>Hello, {subject}</h1>
      <p>I am learning to build a web page with React.</p>
    </main>
  );
}

export default App;
~~~

Save the file. Vite updates the page in the browser. You should see a heading that says "Hello, React" and the sentence below it.

A component is a JavaScript function whose name starts with a capital letter. Here, App returns JSX, which describes the elements to display. The subject variable is ordinary JavaScript. Curly braces insert its value into JSX.

The component is exported so another file can import it. Keep the export at the top level of the file. Do not define a component inside another component; later chapters cover component composition and reuse.

---

## 6. JSX rules you need right away

JSX looks like HTML, but it is written inside JavaScript and follows a few important rules:

- Return one parent element. Use a semantic element such as main when it fits, or a Fragment written as `<>...</>` when you need a wrapper with no extra DOM element.
- Close every tag. Write `<img />` and `<input />` for elements that do not have children.
- Use `className` for a CSS class and `htmlFor` for a label's for attribute.
- Use curly braces for JavaScript expressions, such as `{subject}` or `{2 + 2}`. JSX braces accept expressions, not statements such as a regular if block.
- Component names start with a capital letter, like `<App />`. Lowercase names such as `<main>` refer to built-in HTML elements.
- Put multiline returned markup in parentheses after return. JavaScript inserts a semicolon after a line that ends with return, so a newline before the JSX would return nothing.

For example:

~~~jsx
function Welcome() {
  const name = "Asha";

  return (
    <>
      <h1 className="welcome">Welcome, {name}</h1>
      <p>Glad you are here.</p>
    </>
  );
}
~~~

A Fragment groups sibling JSX without adding a wrapper element to the rendered HTML. For page-level content, prefer meaningful HTML such as main, header, or section when the element describes the content.

---

## 7. Follow the entry point to the browser

Open `src/main.jsx`. The Vite starter usually contains code like this:

~~~jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
~~~

The imports load React's development checks, the function that attaches React to a browser page, the App component, and the CSS file.

`document.getElementById("root")` finds the element in `index.html`. `createRoot(...)` creates a React root for that element. Calling `.render(<App />)` asks React to display the component there. The root is normally created once in the app entry point, not in every component.

`StrictMode` enables extra development checks that can help reveal mistakes. It does not add a visible element to the page and does not change the production build. If the starter uses a slightly different but equivalent entry point, keep its structure and understand the root element, import, and render call.

---

## 8. Use the normal edit and check loop

For everyday work:

1. Start the dev server with `npm run dev`.
2. Edit files under `src/`.
3. Save and check the browser and terminal.
4. Fix the first error reported before chasing later errors.
5. Stop the server with Ctrl+C when done.

Before sharing or deploying the app, check a production build:

~~~bash
npm run build
npm run preview
~~~

The build command creates optimized output, normally in `dist/`. The preview command serves that output locally so you can check the built app. It is a local preview command, not a production hosting service.

The available commands are in the scripts section of `package.json`. Use `npm run` to list them.

---

## 9. Common setup and JSX problems

### The terminal says a command is not recognized

Node.js or npm may not be installed, or the terminal may not have picked up a recent installation. Check the version commands from section 2, then open a new terminal.

### The project says Node.js is unsupported

Install a Node.js version supported by the Vite version used by the project. Check the current Vite guide instead of copying an old version requirement from a tutorial.

### The browser shows a blank page

Check the browser console and terminal for the first error. Confirm that `index.html` contains the root element, `main.jsx` finds the same root ID, and `App.jsx` is imported and exported correctly.

### JSX says class is invalid

Use `className` in JSX. It becomes the normal HTML class attribute in the browser.

### A component appears as an unknown lowercase tag

Capitalize the component function and its JSX usage. Use `<App />`, not `<app />`.

### The component returns nothing after adding a newline

Use parentheses around a multiline return value:

~~~jsx
return (
  <main>
    <h1>Hello</h1>
  </main>
);
~~~

### The browser does not reflect the file I edited

Check that the path is inside the project, that the dev server is still running, and that the browser URL matches the terminal output. Do not edit a generated copy under `dist/` or a dependency under `node_modules/`.

---

## 10. Practice

1. Change the page heading and paragraph to describe an app you want to build.
2. Store the heading text in a JavaScript variable and insert it with JSX braces.
3. Add a semantic section with a heading and a short list of three learning goals.
4. Add an image with a meaningful alt description, or empty alt text if it is purely decorative.
5. Run `npm run build` and fix any errors before continuing.

You are ready for the next chapter when you can start the project, find the entry point, edit `App.jsx`, explain where JSX ends and JavaScript expressions begin, and see the production build complete.

---

## Key points

- React describes user interfaces with components; JSX is the syntax used in these examples to describe their markup.
- Vite is the project tool that runs the local development server and prepares a build.
- In this starter, `index.html` loads `main.jsx`, which creates a root and renders `App`.
- Use a capitalized function for a component and return valid JSX with closed tags.
- Use `className` for CSS classes and braces for JavaScript expressions.
- Use a framework for most new production apps; a small Vite project is a useful way to learn React fundamentals.
- Keep your code in `src/`, follow the project's npm scripts, and use the terminal and browser console to diagnose errors.

---

## Further reading

- [React Quick Start](https://react.dev/learn)
- [React: Your First Component](https://react.dev/learn/your-first-component)
- [React: Describing the UI](https://react.dev/learn/describing-the-ui)
- [React: Installation and setup options](https://react.dev/learn/installation)
- [React: Creating a React app](https://react.dev/learn/creating-a-react-app)
- [React: Build a React app from scratch](https://react.dev/learn/build-a-react-app-from-scratch)
- [Vite: Getting Started](https://vite.dev/guide/)

---

## Related chapters

- [002 - Components, Props, and Composition](002-components-props-and-composition.md)
- [003 - Conditional Rendering, Lists, and Keys](003-conditional-rendering-lists-and-keys.md)
- [018 - Project Structure and React Frameworks](018-project-structure-and-react-frameworks.md)