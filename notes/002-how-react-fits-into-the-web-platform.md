# 002 - How React Fits into the Web Platform

> **Level:** Beginner · **Stage:** Foundations · **Prerequisites:** Topic 001, basic HTML and JavaScript
>
> **Core idea:** React is a JavaScript library that describes and updates user interfaces through a renderer such as React DOM. The browser still parses HTML, runs JavaScript, applies CSS, handles events, and paints the page.

## Learning objectives

By the end of this chapter, you should be able to:

- Describe the main browser and web platform layers involved in displaying a web page.
- Explain the different roles of HTML, the DOM, CSS, JavaScript, React, React DOM, and development tools.
- Trace a simplified client-side React page from its HTML entry point to browser paint.
- Explain what a React root is and where React's responsibility begins and ends on a page.
- Describe how React can be added to part of an existing non-React page.
- Distinguish client rendering from server-rendered HTML and hydration at a high level.
- Identify common web application responsibilities that React does not provide by itself.

---

## Prerequisites

Read [001 - Introduction to React and Declarative UI](001-introduction-to-react-and-declarative-ui.md) first. This chapter assumes you know what a component and JSX are, and that you have seen a component describe UI from its inputs.

Basic knowledge of HTML elements, JavaScript modules, and browser pages will help. CSS knowledge is useful for understanding the examples, but the chapter explains the role CSS plays. Topic 004 reviews browser and JavaScript prerequisites; topic 005 covers project setup and tooling.

---

## Theory notes

### The web page is produced by several cooperating layers

A React page is still a web page. It uses browser capabilities and web standards that exist independently of React. A useful first model is:

| Layer | Main responsibility | How it relates to React |
| --- | --- | --- |
| HTML | Describes document structure and semantic elements | React can produce HTML-like UI descriptions that React DOM turns into browser DOM nodes. |
| DOM | Represents the current document as nodes and exposes APIs for reading and changing it | React DOM manages the DOM subtree mounted at a React root. |
| CSS | Describes presentation, layout, and visual rules | React can set classes and attributes; the browser applies the CSS rules. |
| JavaScript | Provides the programming language used for application logic | React is a JavaScript library. Browser APIs make JavaScript useful in the page environment. |
| Browser APIs | Provide features such as DOM access, events, networking, storage, and history | Components and application code can call these APIs when appropriate. |
| React | Provides components, UI descriptions, and mechanisms for responding to changing data | React calculates what the UI should describe as component inputs change. |
| React DOM | Connects React to the browser DOM | It creates and updates browser DOM nodes for a React-managed tree. |
| Build tools and frameworks | Transform, bundle, serve, or coordinate application code and resources | They can transform JSX, organize modules, provide development workflows, and optionally handle server rendering or routing. |

The browser is responsible for bringing these pieces together. It loads resources, parses the HTML document, exposes a live DOM, executes JavaScript, evaluates CSS, responds to browser events, and paints pixels. The exact order and timing can be more involved than this introductory model, especially with modules, streaming, caching, and frameworks.

React sits inside this stack - it does not replace the stack. A React application relies on HTML as its document entry point, JavaScript to execute application code, CSS for styles, and the browser for the actual page environment.

### From source code to a page in the browser

A web application crosses a development boundary and a network boundary before its UI appears:

1. A developer writes source files. These may contain JSX, JavaScript modules, CSS, images, and other assets.
2. A build tool or framework prepares the files for development or production. It can transform JSX, resolve imports, and produce browser assets.
3. A browser requests a URL. A web server, CDN, or framework responds with an HTML document and the resources it references. With client rendering, the document can contain a mount point and a script for the application.
4. The browser parses the document, loads resources, creates the DOM, and runs the JavaScript that starts the React application.
5. React DOM manages the selected DOM subtree. The browser applies styles and displays the result.

The browser normally receives built JavaScript and assets, not the developer's entire source repository or an untransformed JSX file. A development server may transform modules as the browser requests them. A production build may bundle or split resources differently. These are tooling choices around React.

The server and browser are separate environments. A basic client-rendered React page starts React in the browser. A framework can also execute some React-related work on the server to produce initial HTML or handle server-side features. Server rendering and hydration are described later in this chapter; framework details belong to topic 003 and the server topics.

### HTML source and the DOM are related but different

### HTML source and the DOM are related but different

An HTML file is a document source. The browser parses it and exposes a live document through the DOM, or Document Object Model. The DOM is a tree of nodes, such as elements, text, and comments, with APIs that scripts can use to inspect or update the document.

For example, this source:

~~~html
<main>
  <h1>Learning React</h1>
  <p>Build an interface one idea at a time.</p>
</main>
~~~

is represented in the browser as a tree containing a `main` element, an `h1` element and text, and a `p` element and text. The source file does not automatically change when JavaScript updates the live DOM in memory.

This distinction matters in React:

- JSX is written in a JavaScript source file. It is not a live DOM node.
- A React element is a description of what should appear. It is not itself an `HTMLElement`.
- React DOM turns a React description into browser DOM changes.
- The browser then uses the DOM and CSS rules as part of displaying the page.

A component tree and a DOM tree are therefore related, but they are not identical. A component can return another component, a Fragment can group elements without creating an extra DOM element, and a component can return `null` so that it contributes no DOM node at that time.

### HTML supplies structure and meaning

HTML provides the document structure and standard elements that browsers understand. A heading is a heading, a button is an interactive control, and a form is a form because of the meaning and behavior defined by HTML and browser conventions.

React does not remove the need to choose appropriate elements. A React component should still use semantic HTML such as `main`, `nav`, `button`, `label`, and `form` when those elements fit the interface. This improves browser behavior, keyboard interaction, and the information exposed to assistive technologies.

In JSX, some attributes follow JavaScript naming rules. For example, React commonly uses `className` instead of HTML's `class` attribute. JSX is similar to HTML syntax, but it follows its own rules and is transformed by tooling before it runs in the browser. Topic 007 studies JSX syntax in detail.

### CSS controls presentation

CSS is interpreted by the browser. It controls how elements look and how they participate in layout. A React component can provide a `className`, an inline style object, or other relevant attributes, but it does not replace the browser's CSS engine.

~~~jsx
export default function Notice() {
  return <p className="notice">Your changes were saved.</p>;
}
~~~

~~~css
.notice {
  padding: 0.75rem 1rem;
  border: 1px solid #18794e;
  border-radius: 0.5rem;
  color: #14532d;
}
~~~

React describes the `p` element and its class. The browser finds the matching CSS rule and computes its presentation. Keeping markup and styling in separate files is common, but React projects can use several styling approaches. React does not require a particular CSS method.

### JavaScript and browser APIs are not the same thing

JavaScript is a programming language. In a browser, JavaScript can also access host APIs supplied by that browser. The DOM API, event APIs, Fetch, local storage, and the History API are examples of browser capabilities that application code can use.

React is a library implemented for JavaScript applications. It provides its own APIs for describing UI and responding to changes. It does not turn every browser capability into a React feature. For example, a component may call `fetch()` to request data, but `fetch` is a browser API rather than a React API. The component can then use React state to represent the result and update the UI.

This separation helps explain where a behavior belongs:

- Use HTML for document structure and meaningful controls.
- Use CSS for presentation and layout.
- Use JavaScript for application logic and browser API calls.
- Use React to organize UI as components and keep the rendered interface aligned with component data.
- Use React DOM to connect that UI to the browser DOM.

These are roles, not strict file boundaries. A project can organize the code differently while relying on the same underlying platform.

### What React contributes

A React component describes a piece of UI from its current inputs. Inputs may include props, state, and context. React calls components to calculate the next description of the interface. When the description changes, a renderer can apply the required changes to its target environment.

For a web page, React DOM is the renderer that manages browser DOM nodes. It does not draw pixels directly. The browser applies styles, computes layout, handles focus and native controls, and paints the result.
A React component is not automatically a browser element or a custom HTML element. React DOM translates the React UI description into web DOM nodes. Other React renderers target other environments; for example, React Native targets native mobile UI rather than the browser DOM. The component model is related, but the host elements and platform APIs differ.

A simplified update has these stages:

1. **Trigger:** An initial render starts, or an update such as a state change requests another render.
2. **Render:** React calls components to calculate the next UI description.
3. **Commit:** React DOM applies the needed changes to the DOM managed by that React tree.
4. **Browser display:** The browser responds to the DOM and styles by calculating presentation and painting the screen.

A render does not guarantee that every DOM node changes. If the result is the same, React can avoid unnecessary DOM updates. Also, rendering is not the same thing as browser paint. React's render and commit work happens within the larger browser process.

### JSX needs a JavaScript toolchain

Browsers run JavaScript, HTML, and CSS. JSX is a syntax extension commonly used to write React components, but browsers do not understand JSX as native JavaScript syntax. A React project uses a build tool or framework to transform JSX and process modules as needed.

A typical development flow looks like this:

```text
App.jsx and other source files
        |
        v
Development server or build tool transforms and serves the application
        |
        v
Browser receives HTML, JavaScript, CSS, and other assets
        |
        v
Browser executes the JavaScript, including React and React DOM
```

The toolchain is not React itself. It prepares and serves the code. A framework may also coordinate routing, server rendering, data loading, or deployment. Topic 005 discusses project setup and topic 003 explains the relationship between React, React DOM, and frameworks.

### How a client-rendered React page starts

In a client-rendered setup, the HTML document contains a mount point and loads the application's JavaScript. The JavaScript creates a React root and asks it to render the root component.

The following example assumes a project setup such as Vite that transforms JSX and serves the source modules during development.

`index.html`:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React in the browser</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
~~~

`src/main.jsx`:

~~~jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The #root mount point is missing from index.html.');
}

const root = createRoot(container);
root.render(<App />);
~~~

`src/App.jsx`:

~~~jsx
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main className="app">
      <h1>A React interface in a browser</h1>
      <p>HTML provides the document, CSS provides the style, and React updates this count.</p>
      <p aria-live="polite">Current count: {count}</p>
      <button type="button" onClick={() => setCount(count + 1)}>
        Increase count
      </button>
    </main>
  );
}
~~~

`src/styles.css`:

~~~css
:root {
  font-family: system-ui, sans-serif;
  color: #172033;
  background: #f4f7fb;
}

body {
  margin: 0;
}

.app {
  max-width: 42rem;
  margin: 3rem auto;
  padding: 1.5rem;
}

button {
  padding: 0.6rem 0.9rem;
  font: inherit;
  cursor: pointer;
}
~~~

The example uses `useState`, which is covered in detail in topic 037. Here it helps show the boundary between the layers: the browser receives a click, React code handles it, React updates the UI description, React DOM updates the managed DOM, and the browser displays the changed result.

### Trace a browser interaction

For the counter above, the simplified flow is:

1. The browser loads `index.html` and creates a document containing the `root` element.
2. The browser loads the module script. The project toolchain makes the JSX and imports usable by the browser.
3. The entry module finds the `root` element and calls `createRoot(container)`.
4. `root.render(<App />)` asks React to render the component tree inside that DOM element.
5. React calls `App`. The returned JSX describes a `main` element, text, and a button.
6. React DOM creates the corresponding DOM nodes inside the root. The browser applies CSS and paints the page.
7. A user clicks the button. The browser dispatches a click event and the React event handler runs.
8. `setCount` requests an update. React renders the component again with the new state and React DOM commits the required DOM change.
9. The browser recalculates what it needs to display and paints the updated count.

This is a learning model, not a promise that every browser operation happens as a single synchronous step. Browser scheduling, rendering priority, effects, and framework behavior have additional details covered later in the roadmap.

### A root marks the DOM that React manages

`createRoot` connects a React tree to a browser DOM element. The container is often an empty `div` in the HTML, but it can be another suitable DOM element.

For a page built entirely with React, an application usually creates one root and places the rest of the UI under its root component. Individual features are then composed as React components rather than each creating a separate root.

React can also be added to an existing page a part at a time. A server-rendered page might keep its existing header and footer while React manages a search widget inside one designated container. In this approach:

- The existing page can remain owned by its original server or client application.
- Each React root should have a clearly assigned DOM container.
- The other system should not rewrite children inside a subtree React is managing.
- If another system removes a React root's container, that root should be unmounted so React can release its resources.

Multiple roots are possible for independent React islands, but they do not automatically form one shared component tree. For a React tree that renders content elsewhere in the same page, a portal is generally the relevant React concept; a new root is not a replacement for a portal.

The first `root.render()` into a container clears existing content inside that container. It does not mean React must take over the entire document. If the container already holds HTML produced by React on the server, use hydration instead of a fresh client root.

### Client rendering, server rendering, and hydration

With **client rendering**, the browser initially receives a mount point and JavaScript creates the interface after the application code loads. If the mount point is empty, a user may see an empty region until the code runs.

With **server rendering** or **static generation**, HTML for the initial interface can be produced before it reaches the browser. The browser can parse and display that HTML before all client JavaScript has loaded. This can improve the initial experience, but producing HTML does not by itself make the page interactive through React event handlers.

**Hydration** is the process of attaching React to HTML that was already generated for the React tree. React reuses the existing DOM where it can and connects the client behavior. In React DOM, `hydrateRoot` is the client API for this case. `createRoot` is for a client-rendered root and clears the container's existing HTML on its first render.

A full-stack React framework often coordinates server output, client JavaScript, routing, and hydration for an application. The framework-specific behavior is not identical across frameworks. This chapter introduces the platform boundary; later topics cover server rendering and Server Components in more depth.

### React does not provide the whole web application

React primarily helps build the user interface. A complete application may also need other platform capabilities or libraries:

| Need | Common source |
| --- | --- |
| Document structure and native controls | HTML and the browser |
| Visual design and layout | CSS and the browser |
| User interface components and state-driven UI | React |
| Browser DOM updates for React components | React DOM |
| Network requests | Browser APIs such as `fetch`, application code, or a data library |
| URL navigation and route matching | The browser plus a router or framework |
| Persistent data | A server, database, browser storage, or another service |
| Server rendering and server-side application logic | A server runtime and often a React framework |
| Build, module transformation, and asset processing | A build tool or framework |
| Accessibility behavior | Semantic HTML, correct interaction design, browser support, and testing |

The exact choice depends on the application. React does not require one router, styling system, server, database, or build tool. Frameworks and libraries may supply these capabilities, but they are separate decisions from writing a React component.

### Accessibility, security, and performance still need care

React does not automatically make an interface accessible. Choose semantic elements, provide labels and useful alternative text, preserve keyboard behavior, manage focus for interactive flows, and test the result. React can render accessible HTML, but the application author must use it correctly. Topic 097 goes deeper into accessible React components.

React is also not a security boundary. Treat untrusted data carefully, validate data at the appropriate boundaries, and do not assume that using React makes every URL, server response, or HTML insertion safe. Avoid injecting raw HTML unless the content and sanitization approach are deliberately controlled. Topic 112 covers untrusted data and security basics.

React can avoid DOM updates when the rendered result has not changed, but choosing React does not guarantee that an application is fast. Large trees, expensive calculations, excessive network work, and unnecessary rendering can still make a page slow. Measure real behavior before applying optimizations; performance topics later in this roadmap cover the tools and techniques.

---

## Example walkthrough

The four files above form one small client-rendered page. This walkthrough explains what each file contributes and what the browser and React do with it.

### 1. The HTML file gives the browser an entry point

`index.html` is a real HTML document. The browser parses the document and finds the `div` with the `root` ID. That element is the container React will manage. The module script points to the JavaScript entry point that starts the app.

The root container is deliberately empty in this client-rendered example. It is not a React component, and it does not contain the application UI until React renders it.

### 2. The JavaScript entry point connects React to the DOM

`main.jsx` imports `createRoot` from `react-dom/client`, imports the app component, and imports the stylesheet. It looks up the HTML container and fails with a clear error if the expected element is missing.

`createRoot(container)` creates the React root. `root.render(<App />)` tells React what the root component should render. The line `<App />` is JSX that the project toolchain transforms; it is not an HTML tag that the browser parses from the JavaScript source.

### 3. The component describes UI and behavior

`App.jsx` returns semantic HTML-like JSX. The `main`, `h1`, `p`, and `button` describe the interface. React DOM maps those descriptions to browser DOM elements. The `className` connects the main element to a CSS rule.

The button's `onClick` prop connects a user action to a JavaScript function. The function requests a state change. React then renders `App` again using the updated count. React DOM updates the text that changed while retaining the other matching parts of the DOM where possible.

### 4. The browser handles styling and display

`styles.css` is regular CSS. The browser loads it, applies the rules to matching elements, calculates layout, and paints the page. React does not parse the stylesheet or decide the final pixel positions.

### 5. The same component description can lead to repeated updates

Click the button several times. Each click changes `count`, and the visible text follows the current value. The component describes the result for the current state. It does not manually locate the paragraph and rewrite its text with `document.querySelector()`.

This example is intentionally small. It does not include routing, a server, data fetching, or production configuration. Each of those belongs to additional browser APIs, libraries, or frameworks introduced in later topics.

---

## Common mistakes and useful corrections

1. **Thinking React replaces HTML, CSS, and JavaScript.** React is a JavaScript library that works with those web technologies.
2. **Calling JSX HTML.** JSX resembles HTML, but it is JavaScript syntax that needs transformation before the browser can execute it.
3. **Treating a React element as a DOM element.** A React element is a description. React DOM creates or updates DOM nodes from that description.
4. **Assuming React paints the screen.** React DOM commits changes to the DOM. The browser handles style calculation, layout, and paint.
5. **Confusing render with a visible update.** React may call components and find that no DOM changes are needed. Browser paint is a separate step.
6. **Assuming React includes routing, a database, or a server.** These are separate capabilities and often come from browser APIs, other libraries, or frameworks.
7. **Calling `createRoot` on server-generated HTML.** Use `hydrateRoot` when the existing HTML was generated for the React tree.
8. **Creating one root for every component.** A React application usually has one root and many nested components. Use separate roots for deliberate independent integrations.
9. **Letting two systems rewrite the same DOM subtree.** Give each UI system a clear ownership boundary and do not mutate DOM children React manages.
10. **Assuming React makes the page accessible or secure automatically.** Use semantic HTML and deliberate security practices; test the behavior.
11. **Believing that using React guarantees fast rendering.** Performance depends on the whole application and should be measured.
12. **Assuming a React page must be a single-page application.** React can manage one widget, part of a page, a full route, or an application, depending on the integration.

---

## Q&A review

### 1. What does the browser provide to a React web application?

The browser provides the web page environment: it loads resources, parses HTML, exposes the DOM, runs JavaScript, applies CSS, dispatches events, and paints the displayed result. React runs within this environment.

### 2. How are HTML source and the DOM different?

HTML source is the document text the browser parses. The DOM is the live node-based representation and API exposed for the document. Scripts can update the live DOM without rewriting the original HTML file.

### 3. What is the relationship between JSX and the DOM?

JSX is source syntax used to describe UI in JavaScript. Tooling transforms it. React evaluates the resulting component logic, and React DOM turns the UI description into DOM changes. JSX itself is not a DOM node.

### 4. What do HTML, CSS, and JavaScript each contribute?

HTML describes structure and semantic elements, CSS describes presentation, and JavaScript expresses application logic. Browsers interpret and combine them to run and display a web page.

### 5. Is React a browser API?

No. React is a JavaScript library. Browser APIs such as the DOM, Fetch, local storage, and History are supplied by the browser environment.

### 6. What is React DOM responsible for?

React DOM connects React to browser DOM nodes. It provides APIs such as `createRoot` and `hydrateRoot` for rendering React UI in the browser.

### 7. Does React update pixels directly?

No. React calculates UI descriptions and React DOM commits required DOM changes. The browser applies CSS, calculates layout, and paints pixels.

### 8. What does `createRoot` do?

It creates a React root for a browser DOM container. Calling `root.render()` then asks React to display a React node inside the container.

### 9. What happens after a state update?

React schedules a render of affected components, calculates the next UI description, and React DOM commits any required DOM changes. The browser then displays the updated result.

### 10. Can React be used on only part of a page?

Yes. A page can contain one or more React roots in designated containers while other parts remain managed by a server template or another system. Each system should have a clear DOM ownership boundary.

### 11. Why does JSX need a build tool in this example?

JSX is not browser-native JavaScript syntax. The example uses a setup such as Vite to transform JSX and serve the modules so that the browser can run them.

### 12. What is the difference between client rendering and hydration?

Client rendering creates the UI in the browser from JavaScript, usually inside an initially empty container. Hydration attaches React behavior to HTML that was already generated for that React tree, reusing the existing DOM where possible.

### 13. When should `hydrateRoot` be used instead of `createRoot`?

Use `hydrateRoot` when the container already holds HTML generated for the same React application. A normal client-rendered empty container uses `createRoot`.

### 14. Does React automatically provide routing, data storage, or server rendering?

No. React focuses on UI. Routing, persistent storage, server behavior, and build workflows come from browser capabilities, libraries, servers, or frameworks chosen for the application.

### 15. Does React guarantee accessibility and performance?

No. Developers must use semantic HTML, accessible interaction patterns, and appropriate testing. Performance also depends on the application and should be measured.

---

## Practice task

Draw or write the path from a user's browser request to an updated counter on screen. Include the roles of the HTML document, browser, JavaScript entry point, React, React DOM, CSS, and browser paint.

Then explain what changes if the same React widget is mounted inside an existing server-rendered page.

### Check your understanding

A complete answer should make these points:

- The browser loads and parses the HTML document, including the React mount point.
- A development or build tool makes the application's JSX and module imports usable by the browser.
- The JavaScript entry point creates a root and renders the component.
- React calculates the UI description; React DOM commits the required changes to the root's DOM subtree.
- The browser applies CSS and paints the page.
- A click is delivered as a browser event, the handler requests a state update, and React renders the updated UI.
- An existing server-rendered page can reserve a container for React. React should manage only its assigned subtree.
- If that container already contains server-generated HTML for the same React UI, hydration is required instead of a fresh client root.

---

## Related topics

- [001 - Introduction to React and Declarative UI](001-introduction-to-react-and-declarative-ui.md)
- [003 - React, React DOM, and the Framework Ecosystem](003-react-react-dom-and-frameworks.md)
- [004 - JavaScript and Browser Prerequisites](004-javascript-and-browser-prerequisites.md)
- [005 - Choose a React Project Setup](005-choose-a-react-project-setup.md)
- [007 - JSX Syntax and Markup](007-jsx-syntax-and-markup.md)
- [011 - Create a Root and Render a React Application](011-create-a-root-and-render-an-application.md)
- [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md)
- [037 - State with useState](037-state-with-usestate.md)
- [061 - Rendering, Committing, and Updating the UI](061-rendering-and-committing.md)
- [083 - React Server Components and Server Rendering](083-react-server-components.md)
- [096 - React Native and Shared React Concepts](096-react-native-and-shared-react-concepts.md)
- [097 - Semantic HTML and Accessible React Components](097-semantic-html-and-accessible-components.md)
- [112 - Security Basics: Escaping, URLs, and Untrusted Data](112-security-and-untrusted-data.md)

---

## Official references

- [React Quick Start](https://react.dev/learn)
- [Describing the UI](https://react.dev/learn/describing-the-ui)
- [Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx)
- [Add React to an Existing Project](https://react.dev/learn/add-react-to-an-existing-project)
- [Render and Commit](https://react.dev/learn/render-and-commit)
- [Client React DOM APIs](https://react.dev/reference/react-dom/client)
- [`createRoot`](https://react.dev/reference/react-dom/client/createRoot)
- [`hydrateRoot`](https://react.dev/reference/react-dom/client/hydrateRoot)
- [HTML Living Standard](https://html.spec.whatwg.org/)
- [DOM Standard](https://dom.spec.whatwg.org/)
- [CSS Object Model](https://drafts.csswg.org/cssom/)

---