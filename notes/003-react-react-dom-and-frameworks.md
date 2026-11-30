# 003 - React, React DOM, and the Framework Ecosystem

> **Level:** Beginner to intermediate · **Stage:** Foundations · **Prerequisites:** Chapters 001-002, basic JavaScript modules
>
> **Core idea:** React describes UI, a renderer connects that description to a platform, and a framework combines React with the application-level tools and conventions a project needs.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain the separate responsibilities of the `react` and `react-dom` packages.
- Distinguish React from JSX, a compiler, a build tool, and a framework.
- Describe how client rendering, server rendering, static generation, and hydration relate.
- Identify when React DOM APIs such as `createRoot` and `hydrateRoot` are appropriate.
- Explain why React recommends starting most new, complete React apps with a framework.
- Choose a reasonable setup for learning, adding a widget to an existing page, or building a full application.
- Recognize which setup decisions belong to later topics rather than to React itself.

---

## Prerequisites

This chapter assumes you have seen the following ideas:

- A React component describes part of an interface, and components can be composed into a tree.
- A browser represents a document as a DOM tree and can update that tree.
- JavaScript modules use `import` and `export` to connect files.
- JSX is syntax used to express React elements, and a development toolchain transforms it into JavaScript the runtime can use.

You do not need to know a particular framework yet. Chapter 005 compares project setup choices and Chapter 006 studies the files and scripts in a project.

---

## Theory notes

### Think in layers, not product names

A React application is made from cooperating layers. They have different jobs, even when a starter template or framework configures all of them for you.

| Layer | Main responsibility | Examples |
| --- | --- | --- |
| UI description | Define components, elements, hooks, and the rules for describing interface state | `react` |
| Renderer | Connect React's UI description to a host platform | `react-dom` for the browser DOM; React Native's renderer for native views |
| Application framework | Coordinate common application features and conventions | Routing, data loading, server or static rendering, code splitting, and deployment integration |
| Build and development tools | Transform, serve, test, and package source files | Vite, Parcel, Rsbuild, compiler and bundler plugins |
| Host platform | Provide the actual environment and APIs | Browser DOM, operating system, network, server runtime |

These layers are related, but one is not automatically another. React is not a browser, React DOM is not a router, a build tool is not necessarily a framework, and a framework does not replace the browser. A framework may configure several layers together, which can make them appear to be one product.

### What the `react` package provides

The `react` package provides the core React programming model. It includes the APIs used to define and compose components, create elements, use state and other Hooks, share values through context, and work with React-level features such as Suspense. The component tree expresses what the interface should be for the current inputs and state.

React does not itself decide that every element must become an HTML `div`. React can be connected to different host platforms through different renderers. That separation lets component concepts such as props, state, composition, and many Hooks be shared while the renderer decides how a host-specific interface is produced.

React also does not, by itself, prescribe an entire application structure. The core library does not require a particular URL router, database, CSS solution, server, bundler, folder layout, or hosting provider. Those choices are supplied by the surrounding ecosystem or a framework.

### What React DOM provides

React DOM is the renderer and web integration for browser DOM applications. It takes React's component and element descriptions and manages the corresponding browser DOM. React DOM also contains web-specific APIs for tasks such as creating portals, loading resources, and rendering HTML on a server.

The package exposes separate entry points for different environments:

| Import path | Environment and purpose | Common example |
| --- | --- | --- |
| `react` | Core React APIs used to describe the UI | `useState`, `createContext`, and component definitions |
| `react-dom/client` | Start or connect a React tree in a browser | `createRoot`, `hydrateRoot` |
| `react-dom/server` | Produce HTML from React on a server or compatible runtime | `renderToPipeableStream`, `renderToReadableStream` |
| `react-dom` | Additional APIs that are specific to web DOM applications | `createPortal` |

Most components import from `react`, not from `react-dom`. The application entry point or framework usually owns the renderer setup. A framework may call the renderer APIs for you, so framework application code often does not contain a direct `createRoot` call.

### React is renderer-independent, React DOM is web-specific

React Native uses React concepts to describe native application interfaces, but it does not render those interfaces as browser DOM elements. React DOM APIs such as `createRoot` are for web applications and are not the React Native rendering API.

This distinction is useful when reading code. A component that only uses shared React features can often be understood without knowing the renderer, while elements, styles, navigation, and platform capabilities may be specific to web or native targets. Sharing React concepts does not mean a web component can be copied to a native app without adaptation.

This chapter focuses on React for the web. Chapter 096 introduces the relationship between React and React Native in more depth.

### JSX is syntax, not a renderer or framework

JSX is a syntax for writing element descriptions inside JavaScript source. Browsers do not natively execute JSX syntax. A compiler or development tool transforms JSX into JavaScript that uses React's element APIs or a compatible JSX runtime.

This gives the toolchain several distinct jobs:

1. A source file contains JavaScript, imports, and possibly JSX.
2. A compiler transforms syntax such as JSX and optionally TypeScript.
3. A bundler follows module dependencies and prepares output files.
4. A development server serves the app and may provide fast refresh.
5. A renderer connects the resulting React tree to the browser DOM.

A tool can combine more than one of these jobs. That combination does not make the terms interchangeable. JSX is not React itself, and a bundler that can build a React app does not automatically provide routing, data conventions, or server rendering.

### What a framework adds

A framework is an application-level foundation. Frameworks make decisions and provide integrated conventions for concerns that appear in real applications. Depending on the framework and its configuration, those concerns can include:

- Mapping URLs to pages or nested route layouts.
- Loading, mutating, and refreshing route data.
- Splitting code so a visitor does not download every screen at once.
- Generating HTML in the browser, at build time, on a server, or with a mixture of strategies.
- Coordinating hydration, streaming, loading states, and errors.
- Applying compiler, bundler, and development-server defaults.
- Organizing application files and handling links between routes.
- Providing adapters or documented paths for deployment.

No single list describes every framework exactly. Some frameworks are full-stack and connect application code to a server runtime. Others may focus on routing or static output. Read the framework's documentation to learn what it provides and which decisions remain yours.

Frameworks do not eliminate the React component model. They use React to describe UI and add a larger structure around it. They also do not automatically require that every request execute on a server. A framework can support client-rendered routes, prebuilt static pages, server-rendered routes, or a combination, depending on its features and configuration.

### What a build tool adds

A build tool runs and packages source code. It can provide a development server, transform modules and JSX, bundle dependencies, process assets, and create production files. React's guide for a from-scratch setup uses tools such as Vite, Parcel, or Rsbuild as examples.

A build tool may be one of the pieces used by a framework. For example, a framework can use Vite underneath while adding routing, data handling, rendering conventions, and deployment integration. The same build tool can also be used directly for a client-only React app, in which case the application author chooses or adds the other required pieces.

In practical terms:

- **React** answers: how do I describe this UI and its behavior?
- **React DOM** answers: how does this React tree connect to the web DOM or become HTML?
- **A build tool** answers: how do I develop and package this source code?
- **A framework** answers: how do the parts of this application fit together across routes, data, rendering, and deployment?

### Rendering choices describe where and when HTML is produced

The words client rendering, server rendering, and static generation describe where or when the initial HTML is created. They are rendering strategies, not names for component types.

| Strategy | When and where initial HTML is produced | What the browser receives first |
| --- | --- | --- |
| Client-side rendering (CSR) | In the browser after JavaScript runs | An HTML shell and JavaScript that creates the interface |
| Server-side rendering (SSR) | On a server in response to a request | HTML for that request, followed by client code when interactivity is needed |
| Static-site generation (SSG) | Ahead of time, usually during a build | Pre-generated HTML files and related assets |

These strategies can be mixed within one application. A framework may pre-render some pages, render other routes for each request, and make interactive parts work in the browser. A server is needed while serving requests for server-rendered pages, but static output can be hosted from a CDN or static file host without running a React server for each visitor.

The word "server" in server rendering refers to where rendering occurs. It does not mean that the visitor must receive no JavaScript, that every component runs only on a server, or that all application behavior is server-side.

### Client rendering: `createRoot`

For a client-rendered browser app with an empty mount element, the web entry point imports `createRoot` from `react-dom/client`. It creates a React root for a DOM element and renders the top-level component into that root.

~~~jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The HTML page must contain an element with id="root".');
}

createRoot(container).render(<App />);
~~~

The HTML entry page needs a matching mount point:

~~~html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
~~~

The `createRoot` call connects React to that part of the browser DOM. For a complete React application, a single root is normally enough. New components belong below the top-level `App` component, rather than being given separate roots by default.

There are legitimate cases for more than one root, such as introducing a React widget into several parts of a legacy page. Each root is then an independent React tree. Values and state are not automatically shared across roots; ordinary component composition and context operate within a tree. If outside code removes a root's DOM container while it is still mounted, the integration should unmount that root so React can clean up its tree.

### Server rendering and `hydrateRoot`

React DOM server APIs can render a React tree to HTML outside the browser. The framework or server integration usually orchestrates this work. When the browser loads HTML generated by React and needs to make that existing markup interactive, the client uses `hydrateRoot` rather than `createRoot`.

~~~jsx
import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The server HTML must contain an element with id="root".');
}

hydrateRoot(container, <App />);
~~~

Hydration attaches React to existing server-generated HTML and lets React manage that tree in the browser. The first client output is expected to match the server output. A mismatch is a bug to investigate, not a styling trick to suppress. Rendering dates using different time zones, reading browser-only values during the initial render, or using different data on the server and client can produce mismatches.

Use `createRoot` when React should create the client-rendered content inside the mount element. Use `hydrateRoot` when that element already contains matching HTML rendered by React on the server or at build time. Calling `createRoot` on server-rendered content clears and recreates that content, so it is the wrong entry point for hydration.

In a framework, the framework will usually set up server rendering and hydration. Avoid adding another root manually inside a region the framework already manages.

### Server HTML generation is not the same as hydration

`react-dom/server` produces HTML. It can provide useful content before the browser's application JavaScript is ready. The browser can then hydrate that content if it needs React interactivity. These are connected steps, but they are different operations:

1. A server or build process renders React to HTML.
2. The browser receives and displays that HTML.
3. If the page is interactive, client JavaScript loads.
4. `hydrateRoot` attaches the React client tree to the existing matching HTML.

Some generated HTML is intentionally static and never hydrated. For example, a static text page may not need client-side React at all. The server rendering APIs include methods for streaming and for producing static markup; select the method based on the runtime and required behavior, and follow the current React documentation or framework guidance.

### Server Components are a separate concept

Server-side rendering describes producing HTML outside the browser. React Server Components describe a component architecture in which designated components execute on the server or during a build and can keep server-only work out of the client bundle. The two concepts can be used together, but they are not synonyms.

Server Components require framework or bundler integration that understands the React Server Components protocol. They are not enabled by simply importing `react-dom/server`, and they are not a new name for ordinary server rendering. Topic 083 covers their model and boundaries in detail.

### React apps do not have to own an entire website

React supports gradual adoption. A page can contain a small React-managed widget alongside markup owned by another system. An existing application may add React to one interactive region, use React for one subroute, or eventually move a larger part of its UI to React.

For a small widget, the host page owns the overall document, and React owns only the contents of an explicit mount element. The integration must agree on which code owns that element. If both React and another library repeatedly rewrite the same DOM nodes, updates can overwrite each other and event behavior becomes difficult to reason about.

For an entire application built with React, a framework usually provides a more complete path for route structure, data, rendering, and deployment as the app grows. These are different scopes of use, not contradictory recommendations.

### When a framework is a strong starting point

The current React documentation recommends starting a new app or website with a React-powered framework in most cases. A framework helps with problems that commonly appear after the first screen works, including routing, data loading, code splitting, rendering strategy, and production deployment. Starting with one can avoid assembling and maintaining a custom set of integrations later.

That recommendation is not a rule that React cannot be used without a framework. A build-tool setup is useful when learning the fundamentals, creating a deliberately small client-only app, integrating into an existing project, working under constraints a framework does not fit, or when the team intentionally wants to assemble and maintain the missing pieces.

The choice depends on the project's scope and constraints:

| Situation | Reasonable direction | Why |
| --- | --- | --- |
| Learning components, JSX, and state | A small app using a build tool or an online sandbox | The setup exposes the client entry point and keeps the first example focused |
| Adding an interactive control to an existing site | Integrate a React root into the existing build, or follow the host backend's React integration | The rest of the page can remain under its current owner |
| Building a new, complete production website or app | Start by evaluating a React framework | Common routing, data, rendering, and deployment needs have integrated solutions |
| Building a constrained client-only tool | A build tool plus deliberately chosen libraries may be appropriate | The team can own the architecture when the scope makes that tradeoff reasonable |
| Building native iOS or Android UI | Use the React Native ecosystem and its framework/tooling | React DOM targets browser DOM, not native view systems |

For a real project, compare the actual framework capabilities, rendering needs, deployment target, team experience, upgrade path, and constraints. Framework recommendations and feature status can evolve, so consult the current React documentation rather than relying on an old tutorial's starter command.

### A framework can still serve a static site

"Full-stack framework" does not automatically mean "a long-running server is required in production." A framework may support static generation and client-side rendering as well as server rendering. Static output can be deployed to ordinary static hosting, while server features can be enabled only where the application needs them, if the framework supports that configuration.

Also distinguish the build-time environment from the request-time environment. A static site generator may execute code during a build on a machine or CI runner. That does not mean the deployed static site needs a React process running for each page visit.

### Frameworks coordinate choices, but do not make choices disappear

A framework provides defaults and integrations. The application still has behavior and product decisions to make:

- Which routes and layouts should exist?
- Which data is public, private, cached, or user-specific?
- Which parts need interaction in the browser?
- Which routes can be static and which require request-time data?
- What should appear when data is loading or fails?
- Where is the app deployed, and what runtime does that platform support?

Framework conventions help express those decisions. They do not guarantee that the decisions are correct, secure, accessible, or fast. The developer remains responsible for data boundaries, credentials, error handling, semantics, and user experience.

### Do not treat setup as permanent identity

The setup chosen for a tutorial does not define what React is. A client-only Vite app can teach React well, but it is not automatically the best architecture for every production app. A framework can use client rendering and still be a framework. A framework can also use React DOM internally without exposing the setup code to each route component.

Projects can evolve. An app may begin client-only and later add static generation or server rendering. Migration can require architectural work, so it is better to understand the constraints and likely growth path early. The framework or build tool's supported migration paths matter as well.

---

## Example walkthrough

Consider a product page that displays a list of items and lets the visitor filter them.

### 1. React describes the interactive page

The `App` component composes the list, filter controls, and individual item components. Its state and props determine which items should appear. React is responsible for the component model and update behavior.

### 2. React DOM connects the tree to the browser

For an empty client mount point, the entry point imports `createRoot` from `react-dom/client`. React DOM manages the DOM below that root as the component output changes. CSS controls visual presentation, and browser APIs continue to provide capabilities such as focus, networking, and storage.

### 3. The build tool serves and packages the source

During development, a build tool can transform JSX, resolve imports, and serve the app. For production, it packages the app for deployment. These steps prepare code; they do not decide the meaning of the product routes or data rules.

### 4. A framework supplies the wider application structure when needed

If the product gains multiple URLs, route-specific data, access control, static pages, or server rendering, a framework can coordinate those concerns. The framework may choose the route, load data, decide where the page is rendered, and call React DOM APIs internally.

The division is now clear: React expresses the interface, React DOM renders to the web platform, the build tool handles development and packaging, and the framework can connect app-wide concerns.

---

## Common mistakes and useful corrections

| Mistake | Correction |
| --- | --- |
| Saying that React and React DOM are the same package or same job | React supplies the core UI model; React DOM is the web renderer and web-specific integration. |
| Expecting `react` alone to create browser DOM nodes | A browser app needs a renderer such as React DOM, and a native app uses a different renderer. |
| Treating JSX as browser markup | JSX is source syntax transformed by a toolchain into JavaScript. |
| Calling every bundler a React framework | A bundler packages source. It may need a router, data layer, and rendering strategy added separately. |
| Assuming React itself includes routing or data fetching conventions | These are application-level concerns supplied by a framework or chosen libraries. |
| Assuming a framework always means request-time server rendering | Frameworks may support CSR and static output; rendering can vary by route and configuration. |
| Calling every server-rendered app a Server Components app | HTML server rendering and the Server Components architecture are distinct concepts. |
| Calling `createRoot` on HTML already rendered by React | Use `hydrateRoot` to attach to matching server-generated HTML. |
| Creating a root for every child component | A complete React app usually has one root; child components are composed under the root component. |
| Assuming a framework removes responsibility for security or accessibility | Frameworks provide mechanisms and defaults, but application code must still use them correctly. |
| Recommending an old starter tool without checking its status | Use current React installation guidance and the tool's maintained documentation. Create React App is deprecated. |

---

## Q&A review

### 1. What does the `react` package do?

It provides the core React model and APIs for defining components, describing UI, and using features such as state and context. It does not by itself select a browser or native renderer.

### 2. What does `react-dom` do?

It provides the web renderer and APIs for browser DOM applications. Its client entry point starts or hydrates browser trees, while its server entry point can produce HTML outside the browser.

### 3. Why are `react-dom/client` and `react-dom/server` separate entry points?

They expose APIs for different environments and jobs. The client entry point manages a tree in the browser; the server entry point renders a tree to HTML in a server or compatible runtime.

### 4. Is React DOM the same as the browser DOM?

No. The browser DOM is a web platform API and document model. React DOM is React's renderer and integration for that platform.

### 5. Is JSX a React package?

No. JSX is syntax used in source files. A compiler or compatible tool transforms it so the application can run with React.

### 6. Does a build tool automatically provide app routing?

Not necessarily. A build tool may support React and package the app, while routing is supplied by a separate library or an application framework.

### 7. What extra problems does a framework help solve?

Depending on the framework, it may integrate URL routing, data loading, code splitting, rendering strategies, loading and error behavior, bundling defaults, and deployment support.

### 8. Does React require a framework?

No. React can be used without one, including inside an existing page or in a small client-only app. React recommends starting most new, complete apps with a framework because application-wide concerns tend to grow.

### 9. Does using a framework mean the app must run a server in production?

No. Some framework apps can be generated as static files and served from static hosting. Other routes or features may need a request-time server, based on the framework and configuration.

### 10. What is the difference between `createRoot` and `hydrateRoot`?

`createRoot` starts React in a DOM element for client rendering. `hydrateRoot` attaches React to existing matching HTML generated by React outside the browser.

### 11. Can a React component appear inside a page that is not otherwise built with React?

Yes. React can manage a specific mount element in a larger page. The integration should make ownership of that DOM region clear.

### 12. Is server rendering the same as Static Site Generation?

No. Server-side rendering commonly produces HTML in response to a request. Static generation produces HTML ahead of time, usually as part of a build. Both can supply HTML before client JavaScript runs.

### 13. Is hydration another word for rendering HTML on the server?

No. Server rendering produces HTML. Hydration is a browser-side step that connects React to existing, matching HTML so it can become interactive.

### 14. Are React Server Components another name for SSR?

No. Server Components describe where designated components execute and how server-only work and data boundaries are represented. SSR describes producing HTML outside the browser. Framework integration is needed for Server Components.

### 15. Can a single app use more than one rendering strategy?

Yes. Some frameworks allow rendering choices to vary by route or feature. The exact options and configuration depend on the framework.

### 16. Do all React components need to import from `react-dom`?

No. Most components use APIs from `react` and do not need to know which renderer manages the app. The entry point or framework handles the connection to the platform.

### 17. Why does React recommend a framework for many new apps?

Complete apps usually need routing, data loading, code splitting, rendering decisions, and deployment integration. A framework offers established integrations for these common concerns instead of leaving every project to assemble them independently.

### 18. When is a direct build-tool setup reasonable?

It is useful for learning, small client-only tools, unusual constraints, incremental React adoption, or teams that intentionally want to choose and maintain each application-level integration themselves.

### 19. Does a React web component automatically work in React Native?

No. React's component model is shared, but web elements, DOM APIs, styles, and native views differ. Components need to target the platform APIs they use.

### 20. Which layer decides how a route maps to a page?

Usually a router or framework. React components render the UI selected for the current application state; React core does not prescribe a URL routing system.

---

## Practice task

### Trace the pieces in an existing React project

Open a React project you can inspect and identify the following. Names vary, so follow imports and package documentation rather than assuming a fixed folder structure.

1. Find the HTML element that acts as the browser mount point, if the project exposes one.
2. Find the application entry point. Does it import `createRoot`, `hydrateRoot`, or neither?
3. Find the top-level component passed to the renderer.
4. Find where JSX or TypeScript is transformed and where the development server is configured.
5. Identify whether the project uses a framework. Look for route conventions, server or static rendering, data-loading APIs, and deployment configuration.
6. Classify each observed tool as React core, renderer, framework, build tool, or host platform.
7. Explain what would need to be added if the project only had a bundler but later needed routes and server-rendered pages.

### Check your understanding

- Why can React use a web renderer and a separate native renderer?
- Why should a new root not be created for every component?
- What makes hydration different from creating the client UI from an empty element?
- How can a full-stack framework deploy a route as static files?
- What application decisions remain the developer's responsibility when a framework is used?

---

## Related topics

- [001 - Introduction to React and Declarative UI](001-introduction-to-react-and-declarative-ui.md)
- [002 - How React Fits into the Web Platform](002-how-react-fits-into-the-web-platform.md)
- [004 - JavaScript and Browser Prerequisites](004-javascript-and-browser-prerequisites.md)
- [005 - Choose a React Project Setup](005-choose-a-react-project-setup.md)
- [006 - Project Files, Scripts, and the Development Server](006-project-files-scripts-and-dev-server.md)
- [011 - Create a Root and Render a React Application](011-create-a-root-and-render-an-application.md)
- [083 - React Server Components and Server Rendering](083-react-server-components.md)
- [096 - React Native and Shared React Concepts](096-react-native-and-shared-react-concepts.md)

---

## Official references

- [React Reference Overview](https://react.dev/reference/react)
- [React DOM APIs](https://react.dev/reference/react-dom)
- [Client React DOM APIs](https://react.dev/reference/react-dom/client)
- [`createRoot`](https://react.dev/reference/react-dom/client/createRoot)
- [`hydrateRoot`](https://react.dev/reference/react-dom/client/hydrateRoot)
- [Server React DOM APIs](https://react.dev/reference/react-dom/server)
- [`renderToPipeableStream`](https://react.dev/reference/react-dom/server/renderToPipeableStream)
- [`renderToReadableStream`](https://react.dev/reference/react-dom/server/renderToReadableStream)
- [Creating a React App](https://react.dev/learn/creating-a-react-app)
- [Build a React App from Scratch](https://react.dev/learn/build-a-react-app-from-scratch)
- [Add React to an Existing Project](https://react.dev/learn/add-react-to-an-existing-project)
- [React Native](https://reactnative.dev/)

---
