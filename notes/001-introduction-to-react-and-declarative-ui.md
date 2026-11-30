# 001 - Introduction to React and Declarative UI

> **Level:** Beginner · **Stage:** Foundations · **Prerequisites:** Basic HTML and JavaScript
>
> **Core idea:** Describe the interface for the data you have; let React keep the rendered UI in sync as that data changes.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain what React is used for and what it does not provide by itself.
- Describe declarative UI in your own words and contrast it with manual DOM updates.
- Recognize a React component, its inputs, and the UI it describes.
- Explain the roles of React, React DOM, and a full-stack React framework.
- Trace the basic path from user input to updated browser UI.
- Identify when React is a useful fit and when a smaller solution may be enough.

---

## Prerequisites

You will get more from this chapter if you already know:

- Basic HTML elements such as headings, paragraphs, labels, and inputs.
- JavaScript functions, parameters, return values, objects, and modules.
- That a browser displays and updates a document represented by the DOM.

You do not need prior React experience. JSX, component syntax, state, and event handling are introduced below; later chapters explain each in depth.

---

## Theory notes

### What React is

React is a JavaScript library for describing user interfaces as a tree of components. A component is a unit of UI that can receive data, describe what should appear, and be composed with other components.

React is declarative: application code describes the UI that corresponds to the current inputs and state. React then works out how to update the rendered result. You generally do not issue a sequence of manual DOM commands for each screen change.

For example, with direct DOM code you might create a heading, set its text, find it again later, and replace the text when a value changes. In React, you describe a heading whose content comes from a value. When that value changes through React state or new props, React renders the updated description and commits the needed changes to the browser DOM.

### Components describe UI

A function component is a JavaScript function that returns a React element description, usually written with JSX:

~~~jsx
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}
~~~

Here, Greeting is a component and name is a prop: an input supplied by its parent. The component can be reused with different values:

~~~jsx
<Greeting name="Asha" />
<Greeting name="Ravi" />
~~~

The result is a component tree. A page component can compose smaller components for navigation, forms, articles, or controls. This makes the structure of the interface visible in the code and lets each piece have a focused responsibility.

Props are inputs, not a place for a child component to secretly change its parent's data. Components should describe UI from their inputs rather than directly changing the DOM while rendering. State, events, and component composition are covered in later chapters.

### Declarative UI follows the data

A useful way to think about a React interface is:

**Current props and state → component descriptions → rendered UI**

When a user interacts with the page, an event handler can request a state update. React then calls the relevant component logic to calculate the next UI and commits the necessary changes to the host environment. For a browser application, that host environment is the DOM.

This is the central shift from imperative instructions (“change this text node, hide that element”) to a declarative description (“show this message when the current value is empty”). React handles the work of reconciling the new description with the rendered UI. The exact rendering and commit phases are explained in topic 061.

### JSX is a common way to write React descriptions

JSX lets you write markup-like syntax inside JavaScript. It is not HTML that the browser understands directly; a build tool or framework transforms it into JavaScript calls that create React elements. JSX is optional, but it is the standard style used by most React projects.

JSX keeps the description close to the JavaScript data it uses. JavaScript expressions go inside braces, and React-specific conventions such as className and htmlFor differ from HTML attributes in some cases. Topics 007-010 cover this syntax in detail.

### React, React DOM, and frameworks

- **React** provides the component model, elements, and APIs such as Hooks.
- **React DOM** connects React to the browser DOM. A client-rendered browser app commonly starts with createRoot from react-dom/client.
- **A React framework** can add routing, data loading, server rendering, build tooling, and deployment conventions. Frameworks may use React and React DOM APIs for you.

React alone does not prescribe every part of an application. You can use it in a client-rendered app, adopt it within part of an existing site, or use it through a framework. The right choice depends on the product and its requirements. Topic 003 compares these roles; topic 005 covers project setup.

React Native shares React's component and state concepts, but it renders native platform UI rather than browser DOM elements. This roadmap focuses on React for the web.

### When React is useful

React is especially useful when an interface has many related states, repeated component patterns, or sections that need to update in response to user activity or incoming data. Its component model can make a growing interface easier to organize and change.

A static page with little interaction may not need a client-side UI library at all. React also does not automatically solve data fetching, routing, accessibility, security, or performance; those still require deliberate design and, where appropriate, other tools or a framework.

---

## Example walkthrough

This small example keeps a name in state and displays a greeting that always reflects the current input. It uses a label so the text field has an accessible name.

### App.jsx

~~~jsx
import { useState } from "react";

function Greeting({ initialName }) {
  const [name, setName] = useState(initialName);

  function handleNameChange(event) {
    setName(event.target.value);
  }

  return (
    <section>
      <label htmlFor="name">Your name</label>
      <input
        id="name"
        type="text"
        value={name}
        onChange={handleNameChange}
      />
      <p>Hello, {name || "friend"}!</p>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>Declarative UI</h1>
      <Greeting initialName="Asha" />
    </main>
  );
}
~~~

### main.jsx

~~~jsx
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

const container = document.getElementById("root");

if (!container) {
  throw new Error("The root element was not found.");
}

createRoot(container).render(<App />);
~~~

The HTML page needs a mount point and a module script that loads main.jsx. A tool such as Vite or a React framework handles transforming JSX and serving the modules during development:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React greeting</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
~~~

### What happens when you type

1. The parent renders Greeting with the initialName prop set to Asha.
2. Greeting initializes its name state from that prop and describes a label, input, and paragraph.
3. When the input changes, handleNameChange reads the new value and asks React to update state.
4. React evaluates Greeting again with the new state. The paragraph description now contains the updated greeting.
5. React commits the required DOM changes. The component does not manually find the paragraph or replace its text.

The code describes the relationship between the current name and the greeting. React keeps the displayed result synchronized with that value. The detailed behavior of useState and render snapshots belongs to topics 037-039; controlled inputs are covered in topics 028-029.

---

## Common mistakes and useful corrections

| Mistake | Better approach |
| --- | --- |
| Thinking React is a template that only produces static HTML | React can update interactive UI as props and state change; server rendering is one way, not the only way, to render React. |
| Manually changing DOM nodes that React owns | Describe the desired UI in components. Use refs or browser APIs only for specific imperative integrations. |
| Treating JSX as browser-native HTML | JSX needs a compatible build tool or framework to transform it before the browser runs it. |
| Expecting a plain JavaScript variable to trigger a UI update | Values that should update the rendered UI need to flow through props or React state. |
| Putting the whole application in one large component | Compose focused components and keep each component's responsibility understandable. |
| Assuming React includes routing and every application service | React focuses on UI. Choose a framework or supporting libraries when the application needs those capabilities. |

---

## Q&A review

### 1. What is React?

React is a JavaScript library for describing and updating user interfaces with components.

### 2. What does declarative UI mean?

It means describing what the UI should look like for the current data and state, instead of manually issuing DOM operations for every change.

### 3. What is a component?

A component is a reusable unit of UI. In this roadmap, most components are JavaScript functions that receive props and return a React element description, often written in JSX.

### 4. What is a prop?

A prop is data passed from a parent component to a child component. It lets the parent configure the child's UI.

### 5. Does React replace the browser DOM?

No. In a web application, React DOM connects React to the browser DOM and applies updates. React can also target other host environments, such as native platforms through React Native.

### 6. Is JSX required to use React?

No. JSX is optional syntax. It is widely used because it makes component UI easier to read; a build step transforms it into JavaScript.

### 7. Does React decide the whole application architecture?

No. React focuses on UI. Routing, data loading, server rendering, build configuration, and deployment may come from a framework or additional tools.

### 8. What changes after a user edits the input in the example?

The event handler requests a state update. React evaluates the component with the new state and commits the changed greeting to the DOM.

### 9. Should a component directly edit the DOM during render?

Usually not. A component should describe UI from its inputs. Direct DOM work is reserved for cases such as focusing an input or integrating with an external imperative library, typically through a ref or effect.

---

## Practice task

Extend the example so it also accepts a favorite color and displays a sentence such as “Asha likes blue.” Keep the displayed sentence derived from the current input values rather than storing a duplicate sentence in separate state.

Before moving on, check that:

- Each input has an associated visible label.
- Editing either input updates the sentence.
- The UI is described from the current values; no manual DOM update is used.
- Empty values produce a sensible message.

---

## Related topics

- [002 - How React fits into the web platform](002-how-react-fits-into-the-web-platform.md)
- [003 - React, React DOM, and the framework ecosystem](003-react-react-dom-and-frameworks.md)
- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [011 - Create a root and render a React application](011-create-a-root-and-render-an-application.md)
- [013 - Function components and component naming](013-function-components-and-naming.md)
- [023 - Thinking in React](023-thinking-in-react-and-component-trees.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [037 - State with useState](037-state-with-usestate.md)
- [061 - Rendering, committing, and updating the UI](061-rendering-and-committing.md)

---

## Official references

- [Quick Start](https://react.dev/learn)
- [Describing the UI](https://react.dev/learn/describing-the-ui)
- [Your First Component](https://react.dev/learn/your-first-component)
- [Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx)
- [Thinking in React](https://react.dev/learn/thinking-in-react)
- [Render and Commit](https://react.dev/learn/render-and-commit)
- [createRoot](https://react.dev/reference/react-dom/client/createRoot)
- [createElement](https://react.dev/reference/react/createElement)

---
