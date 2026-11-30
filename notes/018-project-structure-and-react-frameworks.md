# 018 - Project Structure and React Frameworks

> **Level:** Beginner - **Section:** Organize and ship an application - **Prerequisites:** Chapters 001-017
>
> **Goal:** Keep a React project easy to understand as it grows, and choose a starting setup that fits the app instead of choosing tools by habit.

## What you will learn

- How React, a build tool, a router, and a framework fit together.
- When a small client-rendered app is enough and when a framework is a better starting point.
- How to organize files by feature without creating folders for every possible future need.
- How server rendering, hydration, and Server Components differ at a practical level.
- How to add React to an existing project without rewriting it automatically.
- What to inspect before making changes to an existing repository.

---

## 1. Understand the pieces of a React project

React is the UI library. It lets you describe components, update the screen from state, and respond to interactions. A real application also needs decisions about how files are transformed and served, how URLs map to screens, where data comes from, and how the app is built and deployed.

| Piece | What it does | Examples |
| --- | --- | --- |
| React | Components, state, events, and rendering | `react`, `react-dom` |
| Build tool | Runs the development server and prepares code and assets for deployment | Vite, Parcel, Rsbuild |
| Router | Maps URLs to screens, handles route parameters and navigation | React Router, TanStack Router |
| Data layer | Loads, caches, updates, and invalidates server data | Framework loaders or a data-fetching library |
| Framework | Integrates common app decisions such as routing, rendering, data loading, code splitting, and deployment conventions | Next.js App Router, React Router framework mode |

These pieces can be combined separately, or a framework can provide an integrated setup. A build tool by itself is not a complete application framework. For example, Vite gives a useful development and build workflow, but a Vite React app still needs choices for routing and data handling if the app needs them.

---

## 2. Pick a starting setup that matches the app

For a new production web application, React recommends starting with a framework. A framework gives the team established solutions for routing, data loading, rendering options, and building for deployment. The React documentation currently points web developers to Next.js App Router and React Router v7. Its list can change, so check the current React guidance before starting a new project.

A client-rendered React app built with Vite is still a sensible choice when:

- You are learning React fundamentals and want to see the moving parts clearly.
- The app is a small internal tool or dashboard where a client-only app fits the requirements.
- You are adding a React island or sub-application to an existing site.
- The project has constraints that make a particular framework a poor fit.
- The team is prepared to choose and maintain routing, data loading, rendering, and deployment tools separately.

Use the framework's own starter and conventions when you choose a framework. Do not recreate its router or file structure inside it unless you have a specific reason.

For a learning-only Vite app, a JavaScript starter can be created with:

~~~bash
npm create vite@latest my-react-app -- --template react
cd my-react-app
npm install
npm run dev
~~~

If the project already exists, use its package manager and existing scripts. Do not run a starter command over the repository or replace its configuration just to make it resemble a tutorial.

---

## 3. Choose using requirements, not popularity alone

Before choosing or changing frameworks, answer a few practical questions:

1. Is the app a public website where first-page HTML, search previews, or static content matter?
2. Does a request need server-side access to a database, private credentials, or user-specific data?
3. Does it need dynamic routes, nested layouts, and route-level loading and error UI?
4. Will the app be hosted as static files, on a Node server, or on an edge/serverless platform?
5. Does the team already know a framework that fits these requirements?
6. What deployment, testing, accessibility, and maintenance needs must be supported?

Use the smallest setup that satisfies the real requirements and leaves a practical path for likely growth. A framework can simplify common production work, but it also brings conventions and framework-specific behavior to learn. A bare build tool is simpler initially, but the application team must select and maintain the missing pieces.

Avoid migrating an existing app just because a new framework is popular. First identify the concrete problem, check whether the current stack can solve it, and estimate the work to move routes, data loading, tests, styles, and deployment.

---

## 4. Keep the folder structure simple and predictable

React does not require one official folder layout. Small apps can start with a few files. As the app grows, group related code so a developer can find a feature's screen, components, data access, and tests without searching the entire repository.

One possible structure for a small Vite app is:

~~~text
my-react-app/
  public/
  src/
    main.jsx
    app/
      App.jsx
    components/
      Button.jsx
      PageLayout.jsx
    features/
      products/
        ProductPage.jsx
        ProductCard.jsx
        productApi.js
        ProductPage.test.jsx
      cart/
        CartPage.jsx
        cartApi.js
    lib/
      httpClient.js
    styles/
      global.css
  index.html
  package.json
  vite.config.js
~~~

This is an example, not a requirement. Use the structure that makes the current app easier to navigate. For a small exercise, `App.jsx` and a few components may be enough. Do not create empty `hooks`, `services`, `utils`, `constants`, and `providers` folders just because another repository has them.

### Group files by feature when that helps

Feature folders work well when their files change together. A `products` feature might own its product page, product-specific components, request helpers, and focused tests. A `cart` feature can do the same. This keeps feature-specific code close together.

Use a shared `components` folder only for UI that is genuinely used by multiple features, such as a standard button or application layout. If a component is only meaningful to products, keep it in `features/products` rather than making every feature depend on a generic shared folder.

### Keep responsibilities clear

- **App or route components** assemble a page and connect its main data and actions.
- **Feature components** display or manage one feature's UI.
- **Shared UI components** provide repeated, general interface patterns.
- **Data modules** hide request details and return useful data or errors to the UI.
- **Custom Hooks** share stateful React behavior between components. Do not create a Hook just to move one line of code.
- **Tests and styles** can live beside the code they cover, unless the chosen framework or team convention puts them elsewhere.

Avoid a single component that owns routing, every request, all form state, and an entire page's markup. Split a component when it has a clear reusable purpose or its responsibilities have become difficult to change and test.

---

## 5. Follow the framework's conventions

Frameworks may treat directory names and files as part of the application contract. A route directory can define a URL, a layout file can wrap child routes, and a server-only module can be kept out of the browser bundle. These rules differ by framework and version.

When using a framework:

1. Learn its route and layout conventions before adding your own router.
2. Follow its supported way to load data and report route-level errors.
3. Keep server-only and browser-only code on the side where it can run safely.
4. Put tests, styles, and assets where the framework expects or the team can find them.
5. Follow the repository's existing patterns unless they cause a real problem.
6. Check the framework's current documentation for version-specific behavior.

Do not copy a Next.js `app` tree into a Vite project or copy a Vite `src` layout into a framework app without understanding what the framework expects. File names that look similar can have different meaning in different tools.

---

## 6. Know the common rendering options

Rendering strategy describes where and when HTML is produced. It is a framework or build setup decision, not a switch that changes the meaning of React components.

| Approach | When the HTML is produced | Common fit | Main tradeoff |
| --- | --- | --- | --- |
| Client-side rendering (CSR) | In the browser after JavaScript loads | Dashboards, internal tools, and apps that do not need server HTML for the first view | The browser must download and run the app before it can render the React UI |
| Single-page app (SPA) | Usually client-rendered; navigation between app screens happens without a full page request | Interactive applications with client-side routing | Direct URLs and server fallback configuration must be handled correctly |
| Static site generation (SSG) | At build time | Content that is mostly the same for all visitors, such as documentation or marketing pages | Data changes may require a rebuild or a separate dynamic path |
| Server-side rendering (SSR) | On a server for a request | Pages that need request-specific HTML or earlier content | Requires server execution and a deployment setup that supports it |

These terms can overlap. A framework can prerender some routes, render other routes on the server, and use client rendering for interactive parts. A full-stack framework does not necessarily require a server at runtime; many can produce static output for CDN hosting.

---

## 7. Understand hydration

With server rendering, the server sends HTML that the browser can display before the React application has taken over. **Hydration** is when React attaches to that existing HTML and connects it to the React tree so client-side events and updates can work.

The initial browser render must match the server-generated HTML. Mismatches can cause warnings and extra work. Common causes include:

- Rendering different text based on the current time or random values.
- Reading `window`, `localStorage`, or viewport size during the initial render when those values are unavailable on the server.
- Producing different markup from different server and client data.
- Invalid HTML nesting that the browser corrects before React attaches.

Keep the first render deterministic. Read browser-only values after the component mounts or use the framework's supported client-only boundary when that is the right product behavior. Do not hide a mismatch warning without finding out why the HTML differs.

If the app has no server-generated React HTML, its entry point uses `createRoot`. If it is hydrating server-generated HTML, it uses `hydrateRoot`; a framework normally handles that setup.

---

## 8. Get the basic idea of React Server Components

**React Server Components (RSC)** are components that run in a separate server or build environment. They can read data from a server-side data source and produce rendered output without sending their component code and server-only dependencies to the browser. A framework or compatible bundler must implement the RSC architecture.

RSC and SSR describe different things:

- SSR describes producing HTML on a server for a browser request or ahead of time.
- RSC describes where a component's code runs and how its rendered result is sent through the component tree.
- An application can use server rendering and Server Components together. One does not simply mean the other.

A Server Component is useful for server-side data access and static or read-only composition. A Client Component is needed for browser interaction such as local state, event handlers, or browser APIs. In an RSC framework, the `'use client'` directive marks a client module boundary. It is not a general directive that every Vite or standard client-rendered React project needs.

~~~jsx
// Framework-specific Server Component example.
// The database call and this component stay on the server.
export default async function ProductPage({ productId }) {
  const product = await database.products.findById(productId);

  return <AddToCartButton product={product} />;
}
~~~

~~~jsx
// Client Component example in a framework that supports RSC.
"use client";

import { useState } from "react";

export default function AddToCartButton({ product }) {
  const [added, setAdded] = useState(false);

  return (
    <button onClick={() => setAdded(true)}>
      {added ? "Added" : `Add ${product.name} to cart`}
    </button>
  );
}
~~~

These are boundary examples, not code to paste into a plain Vite app. The framework controls how server data and rendered output cross the boundary. Props crossing from a Server Component to a Client Component must use supported serializable values or supported React types.

---

## 9. Treat Server Functions as network boundaries

Some React frameworks support Server Functions. A Client Component can call a reference that the framework connects to an async function running on the server. This can be convenient for mutations, but it does not turn a client function into a private, local call. Calling it makes a request to the server.

Treat every argument as untrusted input. Validate it on the server, confirm the current user is authorized to perform the requested change, and return a safe result. Do not expose credentials or return private server data to the browser. Detailed validation and security practices are covered in chapter 019.

Use the framework's documentation for Server Function support and behavior. Do not add a `'use server'` directive to a standard React app and expect it to create a working backend endpoint by itself.

---

## 10. Add React to an existing project gradually

React can be adopted without replacing an existing website. You can use React for one interactive widget, a page region, or an entire sub-route while the rest of the site stays in its current stack.

Before making changes:

1. Read `package.json` and identify the package manager, scripts, React version, build tool, router, and test setup.
2. Find the actual application entry point and where the root component is mounted.
3. Identify which source files are React and which are generated or owned by another system.
4. Check how assets, environment variables, routes, and deployments are configured.
5. Make the smallest integration that matches the intended scope.

For part of a page, mount React into a dedicated DOM element and keep the non-React page intact. For a complete sub-route, confirm the server or proxy sends requests under that path to the React app. If the old project already supports modules and JSX, reuse its build system where practical; otherwise, Vite has documented integrations with several backend frameworks.

Avoid:

- Replacing the lockfile or changing package managers without a reason.
- Rewriting the whole app before mapping its routes and data flows.
- Mounting two React roots that both try to control the same DOM nodes.
- Adding another router or data library before checking what the project already uses.
- Editing generated output instead of its source files.

---

## 11. Make an existing codebase easier to navigate

When you open an unfamiliar React project, use this order:

1. Read the README for the setup and scripts.
2. Inspect `package.json` for the framework and relevant libraries.
3. Find the app entry, root layout, and route configuration.
4. Follow one URL into its page component and the feature components it uses.
5. Follow one data request from the UI to the API client, loader, or server module.
6. Find where tests live and run the existing checks before a larger change.
7. Match the established naming, import, and folder conventions in new work.

Useful shell commands from the repository root include:

~~~bash
npm run
~~~

This lists the package scripts. Use the project's chosen package manager instead of blindly running npm commands if it uses pnpm, Yarn, or another tool. To find a route or component, use the editor search or `rg` rather than guessing which directory owns it.

When you add a feature, keep its code near the feature and share only what truly needs to be shared. Update the README when the setup, commands, or architecture changes in a way that the next contributor needs to know.

---

## 12. Common setup and architecture mistakes

| Mistake | Better approach |
| --- | --- |
| Treating Vite as the router or full application framework | Add the missing tools deliberately or choose a framework that integrates them |
| Choosing a server-rendered framework only because it is popular | Start from product requirements, hosting, team knowledge, and maintenance needs |
| Creating a generic folder for every kind of file | Add folders as the app develops clear responsibilities |
| Putting every component in a global shared folder | Keep feature-specific UI inside its feature; share it when it has real reuse |
| Moving a framework app into a custom structure | Follow the framework's route, layout, and server/client conventions |
| Assuming server-rendered HTML is already interactive | Understand that hydration attaches React behavior in the browser |
| Assuming Server Components are the same as SSR | Treat component execution location and HTML rendering as separate concepts |
| Adding `'use client'` to every component | Add client boundaries only in an RSC framework and only where client behavior is needed |
| Trusting Server Function inputs because they came from your own UI | Validate input and authorize the action on the server |
| Rewriting an existing website to React all at once | Integrate a component or route incrementally when that meets the requirement |

---

## Quick check

1. What does a build tool provide, and what does a framework add?
2. When is a Vite client-rendered app a reasonable choice?
3. Why group code by feature, and when should a component be shared?
4. What is hydration?
5. How are Server Components different from server-side rendering?
6. Does `'use client'` belong in every React app?
7. What must a Server Function validate?

**Answers:** A build tool runs and packages source code; a framework integrates common application decisions such as routing, rendering, data loading, and deployment conventions. Vite is useful for learning, small client-only apps, embedded React, or when the team deliberately selects its own tools. Feature grouping keeps related work together, while shared UI should have actual reuse. Hydration attaches React to server-generated HTML so it can become interactive. SSR describes when HTML is produced; Server Components describe code that runs in a separate server or build environment. No, `'use client'` is for compatible RSC setups. Server Function input must be validated and its action authorized on the server.

---

## Key points

- React handles UI; a build tool, router, data layer, and framework solve additional application needs.
- React recommends a framework for most new production apps, while a Vite client app remains useful for learning and suitable constraints.
- Start with a small folder layout, group files by feature as the app grows, and follow framework conventions.
- CSR, SSG, and SSR describe rendering choices. Hydration connects server HTML to client React behavior.
- Server Components require framework or bundler support and are distinct from SSR.
- `'use client'` and Server Functions have meaning at an RSC boundary, not in every React app.
- Inspect an existing repository before changing its tools or architecture.

---

## Official references

- [Creating a React App](https://react.dev/learn/creating-a-react-app)
- [Build a React app from Scratch](https://react.dev/learn/build-a-react-app-from-scratch)
- [Add React to an existing project](https://react.dev/learn/add-react-to-an-existing-project)
- [Vite Getting Started](https://vite.dev/guide/)
- [React Server Components](https://react.dev/reference/rsc/server-components)
- [`'use client'` directive](https://react.dev/reference/rsc/use-client)
- [`'use server'` directive and security considerations](https://react.dev/reference/rsc/use-server)
- [Hydrating server-rendered HTML](https://react.dev/reference/react-dom/client/hydrateRoot)
