# 004 - Render HTML with React

**Course section:** Getting started<br>
**Prerequisites:** Basic HTML and JavaScript, plus a React project created with the previous setup chapter.<br>
**Core idea:** The browser loads an HTML element reserved for the app. The entry file selects that element, creates one React root for it, and tells the root what React content to display.<br>

<hr>

<a href="003-replace-the-vite-starter-screen.md"><img align="left" src="nav/previous-starter-screen.svg" alt="&#8592; Previous: Replace the Vite Starter Screen"></a>
<a href="005-upgrade-a-react-app.md"><img align="right" src="nav/next-react-upgrade.svg" alt="Next: Upgrade React to Version 19 &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Your React component can describe a screen, but the browser still needs to know where that screen belongs. A small piece of HTML reserves a place, and the JavaScript entry file connects React to it. In this chapter, you will trace that connection in a Vite project and fix common mistakes that leave a page blank or put the app in the wrong place.

Chapter 001 introduced the idea of a React root. Here you will work through the exact files and learn the difference between the HTML element that holds the app and the React root object that manages it.

---

## What you will learn

After completing this chapter, you should be able to:

- Find the HTML element reserved for a React app.
- Trace how the browser loads the JavaScript entry file.
- Explain the difference between a DOM container and a React root.
- Connect one React root to one container with `createRoot`.
- Render a component or JSX value into that root with `root.render`.
- Choose and verify a matching container ID.
- Diagnose common root and entry-file mistakes.

---

## Trace the path from HTML to the screen

The browser does not discover a React component by itself. The app needs a short connection from the HTML document to its JavaScript entry point:

1. The browser opens `index.html`.
2. The document contains an empty element reserved for the app.
3. A script in that document loads `src/main.jsx`.
4. `main.jsx` finds the reserved element and creates a React root for it.
5. The root renders the top-level component, commonly named `App`.
6. The browser displays the result inside the reserved element.

The key names describe different things:

| Name | What it is | Example |
| --- | --- | --- |
| Container or mount element | A real element in the browser DOM where React manages app content. | `<div id="root"></div>` |
| React root | The object returned by `createRoot`. The entry file uses it to render the app. | `const root = createRoot(container);` |
| React node | The content given to `root.render`, usually JSX for a component. | `<App />` |

The `div` is part of the browser's HTML. The `root` variable is an ordinary JavaScript variable that holds a React object. They are connected, but they are not the same thing.

---

## Reserve a container in `index.html`

In a Vite project, open `index.html` in the project root. Keep the document and its entry script in place. The important pieces look like this:

**Project file: `index.html`**

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>OpenBench</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
~~~

The empty `div` is the app's container. The script tells the browser to load the JavaScript module that starts the app. Vite projects may also include an icon link or other metadata in the `head`; those additions do not change how the root connection works.

The ID is just a name used to find the element. `root` is the common convention in React projects, so keeping it makes examples and project files easier to recognize.

---

## Connect the container in `main.jsx`

The entry file imports React's browser API, finds the element by its ID, creates a root, and renders `App`:

**Project file: `src/main.jsx`**

~~~jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The app container with id="root" was not found in index.html.');
}

const root = createRoot(container);
root.render(<App />);
~~~

Read the connection from top to bottom:

- `createRoot` comes from `react-dom/client`, the package entry for React's browser DOM APIs.
- `document.getElementById('root')` searches the current HTML document for the matching element.
- The check makes a missing or misspelled ID produce a clear error instead of passing a missing value to `createRoot`.
- `createRoot(container)` creates a React root associated with that one DOM element.
- `root.render(<App />)` asks that root to display the `App` component.

The `App.jsx` file can stay simple while you learn this connection:

**Project file: `src/App.jsx`**

~~~jsx
function App() {
  return (
    <main>
      <h1>OpenBench learning sessions</h1>
      <p>Choose a small topic and make time to practice it.</p>
      <ul>
        <li>Read one focused lesson</li>
        <li>Build a small example</li>
        <li>Write down one question</li>
      </ul>
    </main>
  );
}

export default App;
~~~

When you run the Vite development server, the heading, paragraph, and list appear inside the `div` from `index.html`. The component returns JSX that describes the content. React puts the resulting browser elements inside the container it manages.

---

## Understand what `render` receives

The `render` method receives a React node. Most apps pass the top-level component as JSX:

~~~jsx
root.render(<App />);
~~~

For a tiny experiment, a root can render JSX directly:

~~~jsx
root.render(<p>The next session starts on Friday.</p>);
~~~

Or JSX can be saved in a variable and passed to `render`:

~~~jsx
const notice = <p>The next session starts on Friday.</p>;
root.render(notice);
~~~

These are alternatives for a small example. In a regular app, `main.jsx` usually renders `<App />`, and `App` describes the rest of the page with components. Avoid replacing the app's entry setup with a one-off example when you only want to change its screen. Edit `App.jsx` for that.

JSX may look like HTML, but it is JavaScript syntax that describes React content. A string such as `'<p>Welcome</p>'` is not parsed as an HTML element by `root.render`; it is text. Use JSX for the normal React interface.

---

## Know what React manages

When you create a root, React manages the content inside its container. In this example, it manages what appears inside `<div id="root">`. The rest of the HTML document, such as the document title and content outside that `div`, remains outside this root.

Keep the root container empty in a client-rendered Vite app. On the first `root.render` call, React clears existing content inside the container before displaying the app. If you put a welcome message inside the `div` and then call `root.render`, that placeholder is replaced by React's output.

The container does not have to be a `div`, and its ID does not have to be `root`. For example, the following names match:

~~~html
<section id="openbench-app"></section>
~~~

~~~jsx
const container = document.getElementById('openbench-app');
const root = createRoot(container);
root.render(<App />);
~~~

If you change the ID in `index.html`, update the value passed to `getElementById` as well. For a full React application, one root for the app is the usual setup. A page that mixes React with another system can have separate roots for separate, independent parts, but each root should own its own container.

---

## Create a root once

Create the root in the entry file, not in `App` or inside a component that can run again:

~~~jsx
const root = createRoot(container);
root.render(<App />);
~~~

For a typical application, this setup runs once when the page starts. React then manages the app tree. Later chapters will show how state changes tell React to update the screen. You do not create a new root every time a label, list, or value changes.

If you already have a `root` object, call its `render` method when you intentionally need to provide a different top-level tree. Do not call `createRoot` again for the same container. Creating a second root does not mean "refresh this component" and can cause conflicting ownership of the same DOM area.

If your HTML already contains page markup generated on a server, this client-only setup is not the right way to attach React because its initial render replaces container content. Server-rendered markup uses a different API called `hydrateRoot`. That is a separate setup and is not needed for the Vite learning app in these notes.

---

## Start and check the example

Open a terminal in the React project folder and start the Vite server:

~~~bash
npm run dev
~~~

Open the local address printed by the command. You should see the OpenBench heading, paragraph, and three list items. Save a small text change in `src/App.jsx` and confirm the browser shows the updated text.

If you are starting from a fresh project instead, use the setup steps from Chapter 002, then replace the relevant `index.html`, `src/main.jsx`, and `src/App.jsx` parts shown above. Keep the generated package files and installed dependencies.

---

## Fix common problems

### The page is blank and the console says the root element was not found

The ID in `getElementById` does not match an element in `index.html`, or the entry script loaded a different file. Check that the document contains `id="root"`, the JavaScript searches for `'root'`, and the script path points to `/src/main.jsx`.

### `createRoot` says the target is not a DOM element

The lookup returned no element. Compare the spelling and capitalization of the ID in both files. Keep the null check in `main.jsx` so the browser shows the more direct error message from this chapter.

### The original placeholder text disappears

The placeholder was inside the React container. That container belongs to React after the first render, so the initial content is replaced. Remove the placeholder or put content that should stay outside the app in a different element.

### React appears in an unexpected part of the page

The container may be in a different location than you expect, or you may have selected another matching element. Inspect the actual HTML and verify the ID. Keep the app container in the `body` where you want the React interface to appear.

### Editing `App.jsx` does not change the page

Check that you saved the file inside the project served by the active Vite process. Read the terminal for build errors, check the browser console for import or JSX errors, and confirm the browser is open to the local address printed by that project's server.

---

## Practice

Use the OpenBench example and make each change in your own project:

1. Change the app heading and check that the browser updates.
2. Rename the container ID to `openbench-app` in `index.html` and update `main.jsx` to search for the same ID.
3. Temporarily misspell one side of the ID match. Confirm that the error message helps you locate the problem, then fix the spelling.
4. Add one paragraph outside the root container in `index.html`. Confirm that React updates its own container while the outside paragraph stays in the document.
5. Explain, without looking at the code, what the container, React root, and React node each mean.

Your result is correct when the app appears in the selected container, changing its ID works only when both files match, and text outside the container stays outside React's root.

---

## Quick self-check

1. Is the `root` variable the same thing as `<div id="root">`?
2. What does `createRoot(container)` do, and what does `root.render(<App />)` do?
3. Why should a full React app usually create its root once?
4. What happens to placeholder markup inside the container on the first client render?
5. Does the container have to be a `div` with an ID named `root`?
6. What should you check if the app container cannot be found?

**Answers:** No. The `div` is a DOM element; the `root` variable holds the React root object. `createRoot` connects React to a DOM container, and `root.render` displays a React node there. A normal app creates one root at startup and lets React manage later UI updates. The initial render replaces existing content inside the container. The element and ID can use other names, but the selected DOM node must exist and the lookup must match it. Check the HTML ID, JavaScript lookup, and entry script path.

---

## Summary

- `index.html` reserves a DOM container and loads the JavaScript entry file.
- `main.jsx` selects the container, creates the React root, and renders the app.
- The container is a browser DOM element; the root is a JavaScript object returned by `createRoot`.
- `root.render` usually receives the top-level component as JSX, such as `<App />`.
- A normal client-rendered app creates one root for its app container.
- React manages the content inside the container, so its initial render replaces placeholder content there.
- The container tag and ID can vary, but the ID in the HTML and the JavaScript lookup must match.
- If nothing appears, check the container, entry script, terminal, and browser console.

---

You now know how a React screen reaches the browser. Next, learn how to upgrade React packages and migrate the root API in an older app.

<hr>

<a href="003-replace-the-vite-starter-screen.md"><img align="left" src="nav/previous-starter-screen.svg" alt="&#8592; Previous: Replace the Vite Starter Screen"></a>
<a href="005-upgrade-a-react-app.md"><img align="right" src="nav/next-react-upgrade.svg" alt="Next: Upgrade React to Version 19 &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
