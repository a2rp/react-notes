# 011 - Create a Root and Render a React Application

> **Level:** Beginner to intermediate - **Stage:** Foundations - **Prerequisites:** Topics 007-010
>
> **Core idea:** A React root connects a browser DOM element to a React tree. Create the root once with `createRoot` from `react-dom/client`, then call its `render` method with the app component. Use `hydrateRoot` when React has already generated the HTML that the browser received.

## Learning objectives

By the end of this chapter, you should be able to:

- Distinguish a React root object, its DOM container, and the app component rendered into it.
- Create a browser root with `createRoot` from `react-dom/client` and render an app into it.
- Find the HTML mount element and handle a missing container clearly.
- Explain what React takes ownership of after the first root render.
- Describe how repeated calls to `root.render` update the same tree and when component state can be preserved.
- Unmount a root when its container is removed by code outside React.
- Choose between `createRoot`, `hydrateRoot`, and `createPortal` for different integration needs.
- Recognize root options for `useId` prefixes and error reporting.
- Avoid legacy `ReactDOM.render` examples and common root setup errors.

---

## Prerequisites

Read topics 007-010 first. You should understand JSX, components, expressions in JSX, DOM props, and why a component can return a Fragment when it needs to group siblings.

This chapter introduces the client entry point for a React app. Topic 012 explains Strict Mode. Topic 013 explains function components. Topic 024 covers component identity and state preservation. Topics 134-139 cover the imperative DOM APIs, client root API details, server rendering, and hydration in depth.

---

## Theory notes

### Three things to keep distinct

The words root, container, and app often appear together, but they name different things:

| Term | Meaning | Example |
| --- | --- | --- |
| DOM container | An existing browser DOM element that React will manage | `<div id="root"></div>` |
| React root | The object returned by `createRoot`; it controls rendering and unmounting for one container | `const root = createRoot(container)` |
| React tree | The component and element hierarchy rendered into the root | `<App />` |

The root object is not a visible HTML element. It is a JavaScript handle to React's ownership of a DOM container. The container is the boundary where React manages children. The app component describes the UI that React should render there.

### The startup sequence

A client-rendered app commonly starts in this order:

1. The browser parses the HTML document and creates the mount element.
2. The JavaScript entry module runs after the DOM element exists.
3. The entry module locates the container and passes it to `createRoot`.
4. The entry module calls `root.render` with the top-level component.
5. React renders the component tree and manages the content inside the container.

Creating a root alone does not display the app. `root.render` is the step that asks React to render a React node into that root.

### Create a client root with `createRoot`

Import `createRoot` from the client entry point, `react-dom/client`:

~~~jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The React root element was not found.');
}

const root = createRoot(container);
root.render(<App />);
~~~

`document.getElementById` returns either an element or `null`. The explicit check makes a missing or misspelled mount element fail with a useful message. It also narrows the type for TypeScript. After the check, `createRoot` returns the root object, and `root.render(<App />)` starts the React UI.

Use `<App />` to create a React element. Do not call the component as an ordinary function with `App()`. React needs to own component invocation so it can track Hooks, rendering, and component identity correctly.

### The HTML mount element

The HTML document or template must contain the container before the entry module looks it up:

~~~html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
~~~

The exact script path and HTML file location depend on the project's build tool or framework. The important contract is that the container exists when the client entry code calls `getElementById`. A starter template may already create the element and entry file, so inspect the project before adding another root.

An empty container is usual for a client-only app. If its `id` differs from the code, the lookup returns `null`. If the script runs before the element has been parsed, the lookup may also fail. Modern module scripts are deferred by default, but follow the project's existing startup arrangement rather than adding a second script or root.

### The first render gives React ownership of the container's contents

The container remains in the page, but React manages the nodes inside it after the root renders. The first `root.render` clears existing HTML in that container before inserting the client-rendered tree.

~~~html
<div id="root">
  <p>This content is removed by the first createRoot render.</p>
</div>
~~~

This is appropriate when the contents are intentionally client-rendered from scratch. Do not put content inside the root that another part of the page expects to keep. React and another renderer should not both mutate the same descendants because each renderer's view of the DOM can become inconsistent.

If the existing HTML was rendered by React on the server or at build time, use `hydrateRoot`, not `createRoot`. Hydration reuses that markup and attaches React behavior to it. The server and initial client output must match. Topic 139 covers hydration mismatches and recovery in detail.

### Root rendering and ordinary UI updates

`root.render(reactNode)` tells React what the root should display. The argument is usually a JSX element such as `<App />`. React also accepts other React nodes, such as a string, a number, `null`, or an array of nodes. Most application entry points render a component so the app has a clear composition boundary.

~~~jsx
root.render(<App />);
~~~

An app normally creates the root once at startup and lets component state and props drive later updates. A click handler should update state through the relevant component's state setter; application code should not call `root.render` for every small UI change.

Calling `root.render` again on the same root is supported. React reconciles the new tree with the previous one, reusing compatible DOM nodes and preserving state when component type, position, and keys identify the same component. A changed type or key can reset state. Topic 024 explains those identity rules.

~~~jsx
root.render(<App theme="light" />);

// Later, the same root can receive another tree.
root.render(<App theme="dark" />);
~~~

This updates the root component's props. It is valid, but ordinary app code usually renders once at startup. Repeatedly creating roots or rendering in a timer is not a replacement for component state, props, or a routing solution.

### `root.render` is not a completion promise

`root.render` returns `undefined`. It does not return a Promise that can be awaited. React may schedule the update, so code immediately after the call can run before effects for that render have fired.

~~~jsx
root.render(<App />);
console.log('This log does not mean the app effects have finished.');
~~~

Do not use an immediate `document.querySelector` after `root.render` as a general way to coordinate with the newly rendered UI. Put DOM-dependent work in the correct React lifecycle mechanism, such as a ref with `useLayoutEffect` when measuring after a commit, or `useEffect` for work that can happen after paint. Topic 148 covers coordinated testing with `act`.

`flushSync` can force certain updates to flush synchronously, but it is an uncommon escape hatch with performance trade-offs. Do not wrap every root render in it. Topic 134 covers `flushSync` and when imperative synchronization is appropriate.

### One root for a full React app

A page built entirely with React usually has one root for its app shell. Place routes, navigation, dialogs, and page content inside the root component tree using components and composition. A framework may create and own this root for you.

~~~jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The React root element was not found.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
~~~

`StrictMode` is an optional development helper. It is not required to create a root, and it does not replace `createRoot`. Topic 012 explains its development checks. If a framework or starter template already renders `<App />`, do not add a second root around it.

### Multiple independent roots for gradual integration

Several roots can make sense when React is being added to a page that is mainly owned by another system. Each root should own a separate top-level container:

~~~jsx
import { createRoot } from 'react-dom/client';
import Navigation from './Navigation.jsx';
import Comments from './Comments.jsx';

const navigationElement = document.getElementById('navigation');
const commentsElement = document.getElementById('comments');

if (!navigationElement || !commentsElement) {
  throw new Error('A React widget container is missing.');
}

const navigationRoot = createRoot(navigationElement);
navigationRoot.render(<Navigation />);

const commentsRoot = createRoot(commentsElement);
commentsRoot.render(<Comments />);
~~~

Keep the containers separate. Do not create two roots for the same element, and avoid overlapping React roots where one React tree is mounted inside a DOM subtree controlled by another root. With separate roots, each tree has its own root lifecycle and React state context.

Multiple roots are for independent islands of React, not for ordinary components. If two parts of the UI need to share component state, context, or coordinated routing, they generally belong in the same React tree.

### Use a portal for UI rendered elsewhere in the DOM

An overlay, tooltip, or menu may need to appear under a DOM node outside its component's DOM parent. That does not usually require a new root. Use `createPortal` to render the UI elsewhere while keeping it part of the same React tree.

~~~jsx
import { createPortal } from 'react-dom';

function Dialog({ children }) {
  const dialogContainer = document.getElementById('dialog-root');

  if (!dialogContainer) {
    return null;
  }

  return createPortal(children, dialogContainer);
}
~~~

A portal preserves the React relationship with its parent component even though its DOM nodes are placed elsewhere. A separate `createRoot` creates an independent React tree. Topic 134 covers portals in more depth.

### Use `hydrateRoot` for React-generated server HTML

`createRoot` means React should create the client UI in a container. `hydrateRoot` means React should attach to matching HTML that React already rendered on the server or at build time.

| Starting contents | Correct client API | What happens |
| --- | --- | --- |
| Empty container for a client-only app | `createRoot(container)` then `root.render(<App />)` | React creates the DOM content |
| React-generated server or build HTML | `hydrateRoot(container, <App />)` | React reuses the existing HTML and attaches behavior |
| Existing markup that should intentionally be replaced by a client app | `createRoot(container)` then `root.render(<App />)` | The first render clears the old contents and creates the new tree |

Do not use `createRoot` on server-rendered React markup and expect React to adopt it. The initial render will clear it, which can cause visible flicker, lose focus or form input, and do extra DOM work. Do not use `hydrateRoot` for an empty client-only container either. Topics 135, 136, and 139 explain root API options, server HTML, and hydration behavior.

### Root options

The optional second argument to `createRoot` configures root-level behavior. It is not a prop on `<App />` and it does not belong in `root.render`.

~~~jsx
const root = createRoot(container, {
  identifierPrefix: 'main-app-'
});

root.render(<App />);
~~~

The `identifierPrefix` option prefixes IDs generated by `useId`. It is useful when a page has multiple roots and generated IDs could otherwise collide. Choose a unique prefix for each root when necessary. If rendering on the server and hydrating on the client, the server and client prefixes for the same root must match.

Current React documentation also describes three root error callbacks:

| Option | Called when |
| --- | --- |
| `onCaughtError(error, errorInfo)` | React catches an error through an Error Boundary |
| `onUncaughtError(error, errorInfo)` | A render error is not caught by an Error Boundary |
| `onRecoverableError(error, errorInfo)` | React recovers from an error and can continue |

The `errorInfo` value includes a component stack. These callbacks can connect React's root-level error reporting to application telemetry, but they do not replace Error Boundaries or error handling for event handlers and asynchronous work. Check the API reference and the types for the React version installed in the project before relying on a particular option. Topic 135 covers the complete root options reference.

Pass options as the second argument to `createRoot`, not as a second argument to `root.render`:

~~~jsx
// Correct: root options are passed while creating the root.
const root = createRoot(container, { identifierPrefix: 'widget-' });
root.render(<Widget />);

// Incorrect: root.render accepts one React node.
// root.render(<Widget />, { identifierPrefix: 'widget-' });
~~~

### Unmount a root when its owner removes the container

Most apps keep their root mounted until the page is unloaded, so they rarely call `root.unmount`. It matters when external code removes the container or one of its ancestors while the page remains active.

~~~jsx
root.unmount();
~~~

Unmounting tells React to stop managing the container. React removes the rendered tree and cleans up its event handlers and component lifecycles, including effect cleanup functions. After unmounting, that root object cannot render again. If the same DOM element is later reused, create a new root for it after the previous root is unmounted.

When removing the container manually, unmount first:

~~~jsx
root.unmount();
container.remove();
~~~

If React owns the whole application, do not remove React-managed descendants with direct DOM operations. Let React update or remove them through rendering. Use `unmount` at an integration boundary where another system owns the container lifecycle.

### Legacy root APIs

Older tutorials may show APIs such as `ReactDOM.render`, `ReactDOM.hydrate`, or `ReactDOM.unmountComponentAtNode`. In current React, use the client entry point and root object methods:

React 18 introduced `createRoot` and deprecated the older methods. The old `ReactDOM.render` remained temporarily for migration, but using it kept an app in legacy React 17 behavior. React 19 removed these old React DOM APIs.

| Older API in tutorials | Current API |
| --- | --- |
| `ReactDOM.render(<App />, container)` | `createRoot(container).render(<App />)` |
| `ReactDOM.hydrate(<App />, container)` | `hydrateRoot(container, <App />)` |
| `ReactDOM.unmountComponentAtNode(container)` | `root.unmount()` |

React 19 removed the older APIs. New code should use `createRoot` or `hydrateRoot` according to whether the container is empty or already contains matching React-generated HTML. Avoid copying a legacy call without checking which React version and entry point the tutorial targets.

---

## Example walkthrough

### Mount a small client-rendered application

Suppose `index.html` contains the mount point:

~~~html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
~~~

The app entry module can create one root and render the app component:

~~~jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Expected an element with id="root" in index.html.');
}

const root = createRoot(container);
root.render(<App />);
~~~

1. The browser creates the `root` element while parsing the HTML.
2. The project entry module runs and imports the React client API and app component.
3. The lookup retrieves the existing DOM element. The guard reports a clear setup error if the HTML and JavaScript disagree.
4. `createRoot` creates a root for that element. It does not render the app until `render` is called.
5. `root.render(<App />)` asks React to render the component tree into the container.
6. React manages the container's children from then on. Components should describe changes through React rather than manually editing those child nodes.

The mount point does not need to be named `root`; the string in `getElementById` simply has to match the HTML. A framework or starter may use a different id or may own the entry code entirely.

### Add development checks with Strict Mode

An app can be wrapped in `StrictMode` at the root:

~~~jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Expected an element with id="root" in index.html.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
~~~

Strict Mode is a development-only helper that checks for certain bugs. The root setup works without it. Topic 012 explains what checks it enables and why some functions may run an extra time in development.

---

## Common mistakes and debugging

### Creating a root but displaying nothing

**Problem:** The code calls `createRoot(container)` but never calls the returned root's `render` method.

**Fix:** Store the returned root and call `root.render(<App />)`.

### Passing a missing element to `createRoot`

**Problem:** `document.getElementById` returned `null` because the id is misspelled, the element is absent, or the lookup ran too early.

**Fix:** Check the id in the HTML, check when the entry module runs, and guard the lookup before calling `createRoot`.

### Rendering a component function instead of an element

**Problem:** The code passes `App` or calls `App()` directly.

**Fix:** Render `<App />`. React needs to invoke the component as part of its own tree.

### Calling `createRoot` more than once for the same container

**Problem:** Two independent root objects try to manage the same DOM element.

**Fix:** Create one root per container and reuse that root. If an external owner removes the container, call `root.unmount` before creating a new root for a reused element.

### Forgetting the initial `root.render`

**Problem:** A root object exists but the page is blank.

**Fix:** Root creation establishes React's root; `root.render` supplies the tree to display.

### Passing root options to `root.render`

**Problem:** The code passes a second argument to `root.render`.

**Fix:** Root options such as `identifierPrefix` belong in `createRoot(container, options)`. `root.render` receives one React node.

### Mounting over HTML that should be hydrated

**Problem:** The initial React-rendered server HTML disappears or is recreated.

**Fix:** Use `hydrateRoot` for matching HTML generated by React on the server or at build time. Check the browser console for hydration diagnostics. See topic 139.

### Expecting `root.render` to return rendered markup

**Problem:** The return value is assigned to a variable or awaited as a Promise.

**Fix:** `root.render` returns `undefined`. Use React refs and effects for DOM coordination, and use `act` in tests.

### Calling `root.render` for every small change

**Problem:** Application events repeatedly call the root renderer to update one value.

**Fix:** Create the root once. Let component state and props trigger updates through the React tree.

### Removing the root container without unmounting

**Problem:** Another library removes a container, but React is still attached to its component tree.

**Fix:** Call `root.unmount()` before the external code removes the container so React can clean up the tree.

### Calling `root.render` after `root.unmount`

**Problem:** The root was detached and then reused.

**Fix:** An unmounted root cannot be rendered again. Create a new root for the element if it is reused.

### Creating a new root for a dialog or tooltip

**Problem:** A new independent React tree is created just to place a UI element elsewhere in the DOM.

**Fix:** Use a portal when the UI should remain part of the current React tree. Use a second root for a genuinely independent integration island.

---

## Q&A review

### 1. What is a React root?

A React object created by `createRoot` that lets React render and unmount a tree inside one browser DOM container.

### 2. What is the root container?

The existing DOM element whose children React manages, often a `div` with an id such as `root`.

### 3. Which package entry point exports `createRoot`?

`react-dom/client`.

### 4. Does creating a root show the app by itself?

No. Call `root.render` with a React node, typically `<App />`.

### 5. What does the first `root.render` do to the container's existing HTML?

It clears the container's existing children and renders the client tree. Use hydration to reuse matching React-generated HTML.

### 6. How many roots does a full React app usually need?

Usually one root for the app. A framework may create and manage it for you.

### 7. When might a page use several roots?

When React manages separate, independent portions of a page that is otherwise managed by another system. Give each root a separate container.

### 8. Can two roots use the same DOM element?

No. One container should have one React root owner at a time.

### 9. How is `root.render` usually called after startup?

Usually it is not called again by application code. Component state, props, and context drive ordinary updates.

### 10. Does `root.render` return a Promise or DOM node?

No. It returns `undefined`; use React mechanisms for post-commit effects and DOM work.

### 11. What is the difference between `createRoot` and `hydrateRoot`?

`createRoot` creates a client-rendered tree and clears existing container contents on its first render. `hydrateRoot` attaches React to matching HTML that React already generated.

### 12. When should a portal be used instead of another root?

Use a portal when a component's UI needs to appear elsewhere in the DOM but remain part of the same React tree, such as a dialog.

### 13. When should `root.unmount` be called?

When external code is about to remove the root container or its ancestor while the page continues to run. It lets React clean up the tree.

### 14. Can the same root object render again after `root.unmount`?

No. Create a new root if the DOM element is reused.

### 15. Where do root options go?

In the second argument to `createRoot(container, options)`, not in `root.render`.

### 16. What does `identifierPrefix` do?

It prefixes IDs generated by `useId`, which can help prevent collisions across several roots. Matching server and client roots need matching prefixes.

### 17. What are the root error callbacks for?

They report errors caught by an Error Boundary, uncaught render errors, and errors React recovers from. Their exact support depends on the React version.

### 18. Is `StrictMode` required to create a root?

No. It is an optional development helper that can wrap the app tree. Topic 012 explains it.

### 19. What replaced `ReactDOM.render` in current React?

Use `createRoot(container)` and then `root.render(<App />)` for client rendering. React 19 removed the legacy `ReactDOM.render` API.

### 20. Why can a root exist while the page remains blank?

The code may have created the root but not called `root.render`, or the rendered component may return no visible content. Confirm the entry module, container lookup, and render call.

---

## Practice task

Create a client entry point for a small `TaskApp` using the conventions of a React project.

1. Add or identify one mount element in the HTML document.
2. Import `createRoot` from `react-dom/client` and import `TaskApp` from its component module.
3. Check that the mount element exists and throw a useful error if it does not.
4. Create exactly one root for that mount element and render `<TaskApp />`.
5. Optionally wrap `TaskApp` in `StrictMode`, then read topic 012 to explain the development checks.
6. Add a second independent widget only if it has its own container and independent ownership. Otherwise render it as a child of `TaskApp`.
7. Explain whether a sample page with pre-rendered React HTML requires `createRoot` or `hydrateRoot`.
8. If a non-React host will remove the container, call `root.unmount()` before removal.

You have completed the task when the app renders from one clear entry point, the container error is diagnosable, and the code uses the right API for the HTML already in the page.

---

## Related topics

- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [008 - JavaScript expressions, attributes, and escaping in JSX](008-jsx-expressions-attributes-and-escaping.md)
- [010 - Fragments and returning multiple elements](010-fragments-and-multiple-elements.md)
- [012 - Strict Mode and development checks](012-strict-mode-and-development-checks.md)
- [013 - Function components and component naming](013-function-components-and-naming.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [134 - React DOM imperative APIs: createPortal, flushSync, and requestFormReset](134-react-dom-imperative-apis.md)
- [135 - Client root APIs: createRoot, hydrateRoot, options, and error callbacks](135-client-root-apis.md)
- [136 - Server APIs and rendering HTML](136-react-dom-server-rendering-apis.md)
- [139 - Hydration behavior, mismatches, and recoverable errors](139-hydration-errors-and-recovery.md)
- [148 - The act testing API and asynchronous update flushing](148-react-act-testing-api.md)

---

## Official references

- [React: createRoot](https://react.dev/reference/react-dom/client/createRoot)
- [React: hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot)
- [React: Client React DOM APIs](https://react.dev/reference/react-dom/client)
- [React: Render and Commit](https://react.dev/learn/render-and-commit)
- [React: React DOM APIs and removed APIs](https://react.dev/reference/react-dom)
- [React: How to Upgrade to React 18](https://react.dev/blog/2022/03/08/react-18-upgrade-guide)
- [React: React 19 Upgrade Guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

---
