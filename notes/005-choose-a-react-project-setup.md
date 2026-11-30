# 005 - Choose a React Project Setup

> **Level:** Beginner to intermediate · **Stage:** Foundations · **Prerequisites:** Topics 003-004
>
> **Core idea:** Choose a setup by the app you need to build and deploy. For most new, complete React apps, start by evaluating a framework; use a direct build-tool setup when its smaller scope or extra control is a deliberate fit.

## Learning objectives

By the end of this chapter, you should be able to:

- Choose between a sandbox, a React framework, a build-tool-based app, and gradual integration into an existing site.
- Explain why React recommends frameworks for most new, complete React apps.
- Distinguish a build tool from a framework and identify what you must add to a build-tool-only setup.
- Evaluate a setup against routing, data, rendering, deployment, team, and platform requirements.
- Decide when JavaScript or TypeScript is the practical starting language.
- Avoid deprecated or mismatched starters and verify a new project before building features.
- Describe the tradeoffs of a setup without treating the choice as permanent or universal.

---

## Prerequisites

Read topics 003 and 004 first. You should understand what React and React DOM do, what a framework adds, and the JavaScript and browser concepts used by a React app.

This chapter is a decision guide. Topic 006 examines the files, package scripts, and development server in a project after you have selected or received a setup.

---

## Theory notes

### Project setup is more than a starter command

A setup determines how the project is developed, rendered, and delivered. The choice can include:

- **Platform:** browser website, native mobile application, or an existing host application.
- **Application structure:** one interactive widget, a small single-page app, or a complete multi-route product.
- **Rendering:** client rendering, static generation, server rendering, or a mix where supported.
- **Application tools:** routing, data loading, caching, styling, testing, and error handling.
- **Build and runtime:** the compiler and bundler, development server, production output, and the environment that serves it.
- **Project constraints:** existing technologies, hosting provider, team experience, compatibility, and upgrade expectations.

A starter command creates files and dependencies. It does not by itself prove that the resulting setup fits the product. Make the important decisions explicit, then inspect what the generated project actually includes.

### The main starting paths

| Starting path | Good fit | What it gives you | What you still decide |
| --- | --- | --- | --- |
| Online sandbox | Trying React or sharing a small learning example | A browser-based editor and runnable example with little setup | Project architecture, deployment, and production tooling |
| React framework | Most new, complete React websites and applications | Integrated conventions for routes, data, rendering, bundling, and deployment, depending on the framework | Which framework fits, which features to use, and how the app should behave |
| Direct build tool | Learning, a small client-only app, or a deliberate custom setup | A development server, source transforms, and production build | Router, data strategy, rendering approach, styling, and often deployment integration |
| Existing application integration | Adding a React feature or subroute without rewriting the whole site | A way to adopt React within the existing stack | Build integration, DOM ownership, route handoff, and coordination with the host app |
| React Native framework | Android or iOS apps with native UI | Native platform tooling, React Native integration, and often navigation and native-module conventions | Platform targets, native dependencies, app distribution, and service choices |

These paths are not all competing ways to make the same thing. A sandbox is for experimentation, a framework can organize a whole app, a build tool provides lower-level packaging, and an integration lets an existing site adopt React incrementally. Native apps use React Native rather than React DOM.

### Start with a framework for most new, complete apps

The current React documentation recommends starting a new app or website built fully with React using a React-powered framework. A complete app commonly grows to need route handling, data loading, code splitting, rendering choices, error and loading behavior, and a production deployment path. A framework provides integrations and conventions for many of these related concerns.

Without a framework, the team can assemble those pieces separately. That can be a good choice, but the team owns how the router works with data loading, code splitting, server rendering, caching, and deployment. These connections are where a simple first version can become a collection of difficult-to-maintain custom decisions.

The recommendation is a default for evaluation, not a rule that every page needs server rendering or that React cannot be used without a framework. Choose the smallest setup that meets the actual requirements and has a credible path for likely growth.

### Understand what a framework can and cannot decide

A framework may provide routing, data-loading APIs, nested layouts, bundling, code splitting, a development server, build output, and deployment adapters. It may also integrate React features that require coordination across the client, server, and build process.

The exact features depend on the framework and its mode. Some frameworks offer only a subset of full-stack capabilities. Some let you render an app entirely on the client. Some support generating static files, rendering pages on a server, or mixing strategies across routes. A framework does not automatically require a long-running production server.

A framework also cannot decide the product's data permissions, page content, error messages, accessibility, caching policy, or hosting constraints for you. It gives the project a structure in which to implement those decisions.

### Framework examples are options, not interchangeable templates

The React docs currently highlight Next.js App Router and React Router framework mode for web apps, and Expo for React Native apps. These examples represent different approaches and platform targets:

| Example | Platform and use | What to verify before choosing |
| --- | --- | --- |
| Next.js App Router | Full-stack React web applications with file-based routing and integrated server and client features | Server and client component model, runtime, rendering configuration, hosting compatibility, and project conventions |
| React Router framework mode | React web applications with routing and integrated data and rendering workflows; it can use Vite underneath | Framework mode features, deployment target, server adapter or static deployment needs, and how much of the framework to adopt |
| Expo | React Native apps for native iOS and Android UI, with web support available for some use cases | Native platform requirements, device testing, native modules, app-store delivery, and Expo service needs |

Frameworks evolve. Before starting a project, read the framework's current installation guide, supported rendering modes, deployment guidance, maintenance information, and upgrade policy. Do not select a tool only because a tutorial used it or its name is familiar.

### When a direct build-tool setup is a good fit

A build tool such as Vite can provide the development server, JSX and module transforms, dependency handling, and production output for a React app. The official React from-scratch guide also names Parcel and Rsbuild as options.

A direct build-tool setup is reasonable when:

- You are learning React and want to see the client entry point and browser root clearly.
- The application is deliberately small and client-rendered.
- The project has constraints that a framework does not support well.
- You are adding React to an existing frontend or backend build that already owns important conventions.
- Your team intentionally wants to choose and maintain the router, data libraries, rendering strategy, and deployment integration separately.
- You have a concrete reason to limit framework conventions or dependencies.

It is not automatically simpler over the life of an app. It may feel lean at the beginning, but you own more integration decisions as routes, data, performance needs, and deployment targets grow.

### If using a build tool, list the pieces it does not provide

A build tool is not the whole application architecture. The exact responsibilities vary, but a client-only React template generally does not choose all of the following for you:

- URL routing and route-level navigation.
- Route-based data loading, caching, mutations, and invalidation.
- Authentication and server-side authorization.
- Server-side rendering, static generation, or React Server Components integration.
- A deployment server, server adapter, or static hosting configuration.
- A complete error and loading strategy for each route.
- Code-splitting boundaries that match routes and data.
- A testing approach for components and application behavior.

Some of these needs can be met by libraries. Others need custom infrastructure. Write down which pieces are already included and which your project will own. Avoid adding a library merely because the setup feels incomplete; select one when the application's requirements need it.

### Client-rendered app, SPA, SSR, and SSG are related decisions

The choice of project setup and the choice of rendering strategy are related, but they are not the same decision.

| Term | Meaning | Questions to ask |
| --- | --- | --- |
| Client-side rendering (CSR) | JavaScript in the browser creates or updates the UI | Is a client-only experience acceptable for initial display and navigation? |
| Single-page app (SPA) | The app loads a document and handles many navigations within that client application | How should direct URL visits, browser history, and route fallbacks work on the hosting platform? |
| Server-side rendering (SSR) | A server creates page HTML for a request | Does the product need request-specific HTML, and can the deployment run the required server runtime? |
| Static-site generation (SSG) | Page HTML is generated ahead of a request, often during a build | Is content known at build time, and how often can it be regenerated? |
| React Server Components (RSC) | A component architecture that supports components running on the server or during a build alongside client components | Does the selected framework or bundler implement the required integration, and does the team understand the server/client boundary? |

Frameworks may let different routes use different rendering modes. A direct build tool often starts with a client-only SPA and expects you to integrate additional tooling if you later need SSR, SSG, or RSC. Do not choose SSR, SSG, or RSC because the acronym sounds advanced; choose based on content, latency, runtime, and data requirements.

For example, a product brochure with mostly fixed public content may benefit from static output. A user-specific dashboard may need client-side interaction and authenticated data. A large app can mix approaches by route. SEO is one consideration for public pages, but it is not a complete rendering strategy by itself.

### Existing sites can adopt React in stages

React is designed for gradual adoption. You do not need to replace an existing server-rendered website or frontend in one migration.

#### Add one interactive region

For a widget such as a rich form or filter, preserve the existing page and render a React root into a specific empty element. Reuse the current build system if it already supports JavaScript modules and JSX, or integrate a build tool with the host backend. Establish which code owns each DOM region. The host system should not repeatedly rewrite nodes managed by React, and React should not replace unrelated host-page markup.

#### Add a complete subroute

For a group of routes that will be owned by React, a framework can provide a more complete architecture for that subapplication. Configure its base path and make the host server or proxy route requests under that path to the React app. Confirm that static assets and direct route visits work at the nested path, not only when navigating from the home page.

#### Gradually move toward a full React application

An integration can grow over time. Once most of the app is React-owned, review whether keeping the original integration still makes sense or whether migrating to a framework provides a better long-term route, data, and rendering model. A migration is a project decision, not an automatic consequence of adding a component.

### Choose the platform before choosing the starter

React web and React Native share React concepts but target different host environments. A web app uses browser HTML and the DOM through React DOM. A native app uses native view components through React Native and its platform tooling.

If the target is native iOS or Android, do not start with a Vite React DOM template and expect it to create native screens. Evaluate Expo or another React Native setup and verify that any shared libraries support the target platform. A web-compatible native project still needs deliberate decisions about how web and native interfaces differ.

### JavaScript or TypeScript

Both JavaScript and TypeScript are valid for React. TypeScript adds a static type system that can help catch mismatched values and document component and data contracts. It also adds syntax and type configuration that a beginner must learn alongside React.

Use these signals:

- If you are learning JavaScript and React concepts, a JavaScript template keeps the number of new ideas smaller.
- If your team, existing codebase, or API contracts already use TypeScript, use a TypeScript template to stay consistent.
- If the product has many shared data models, public component interfaces, or multiple contributors, type checks can be valuable.
- If you adopt TypeScript, make sure the framework or build setup supports it and understand that TypeScript types are removed before browser execution.

TypeScript does not replace runtime validation of untrusted data. A type annotation cannot guarantee that an API response actually has the declared shape. That distinction becomes important in data-fetching and security chapters.

### Decide how much to choose now

Some decisions are foundational; others can wait until the app has a real need.

| Decide early | Usually safe to defer until needed |
| --- | --- |
| Web versus native target | A state library when component state is still sufficient |
| Existing app integration versus a new app | A large component library before the design system is known |
| Framework versus direct build tool | Premature performance plugins |
| Supported rendering and hosting environment | Advanced caching before data behavior is understood |
| JavaScript versus TypeScript for the initial codebase | Every possible test utility before a test case exists |
| Required routes, public content, and authenticated data | A custom abstraction for hypothetical future features |

This does not mean to ignore testing, accessibility, or security. It means to put each concern into the architecture at the level required by the product, without collecting tools that solve no current problem.

### Compare setups with the same requirements

Use the same project requirements when comparing two options. A fair comparison includes:

1. **Routes:** Can the setup handle nested pages, parameters, not-found behavior, and direct navigation?
2. **Data:** Where does data load? How are mutations, errors, caching, and refreshes represented?
3. **Rendering:** Which route can be client-rendered, server-rendered, or generated ahead of time?
4. **Deployment:** Does the output match the actual hosting runtime? Can it run at a nested path or on static hosting if required?
5. **Development:** Are local setup, hot reload, debugging, and environment configuration straightforward?
6. **Maintenance:** Are documentation, releases, migration paths, and community support adequate?
7. **Team fit:** Can contributors understand the conventions and support the resulting stack?
8. **Cost of ownership:** Which integrations and operational tasks will the team maintain directly?

Make a small proof of concept for uncertain requirements. A one-route page that reads real data and builds for the target host can expose a mismatch earlier than a long feature implementation.

### A practical decision path

Use this sequence when beginning an app:

1. **Name the target.** Is this a web page, complete web app, native mobile app, or feature inside an existing site?
2. **Name the scope.** Is React responsible for one widget, one subroute, or the entire product?
3. **List real requirements.** Include routes, data access, public content, authentication, interaction, offline needs, and deployment.
4. **Check the existing environment.** Identify its framework, language, build tool, server, hosting, and integration constraints.
5. **Start with a maintained framework for a new complete React app.** Evaluate the framework's route, data, rendering, platform, and deployment capabilities against the list.
6. **Choose a direct build tool when you can explain why.** List the libraries and custom work needed for the application capabilities the tool does not include.
7. **Confirm platform and language templates.** Choose web or native, JavaScript or TypeScript, and the appropriate starter.
8. **Run a vertical slice.** Start the development environment, implement one representative route or widget, fetch or load representative data, and create a production build.
9. **Verify deployment behavior.** Test direct route visits, static asset paths, and the production output in an environment close to the target.
10. **Record the tradeoff.** Note the assumptions that informed the choice and revisit them when requirements change.

### Current starter examples

Commands and templates change over time. These examples follow the current official setup guides; read the linked documentation before using them in a new project.

#### Web framework examples

~~~sh
# Start a Next.js project
npx create-next-app@latest

# Start a React Router framework project
npx create-react-router@latest
~~~

The CLIs may ask questions or offer templates. Read those prompts instead of assuming the generated defaults match your deployment target.

#### Direct Vite setup examples

~~~sh
# Scaffold with prompts, then select React and JavaScript or TypeScript
npm create vite@latest

# Or specify a project name and a React template directly
npm create vite@latest my-react-app -- --template react
npm create vite@latest my-react-app -- --template react-ts
~~~

These templates create a direct build-tool app. They do not automatically select every application-level capability such as routing, server rendering, or a data cache.

#### Native app example

~~~sh
npx create-expo-app@latest
~~~

Use the platform's current prerequisites and development workflow. Native builds can require device simulators, platform-specific dependencies, or a physical device for testing.

### Create React App is deprecated

Create React App (CRA) is deprecated for new React apps. Do not start a new project from an old tutorial that recommends `npx create-react-app`. Existing CRA projects do not have to be deleted or rewritten immediately, but teams should plan maintenance and evaluate a migration to a framework or build tool when it is appropriate.

Before copying any setup command from an old post, check whether the tool is maintained, whether the official React docs still recommend it, and whether its runtime requirements fit the current environment.

---

## Example walkthrough

Compare three requests and how the setup decision changes.

### Request A: learn component basics with a small counter

The immediate objective is learning components, props, state, and events. An online sandbox or a small direct build-tool project keeps the browser entry point visible. The app does not need a router or server rendering yet. If learning the tooling is part of the exercise, use a maintained Vite template and inspect its files rather than treating the template as magic.

### Request B: launch a multi-route customer application

The product needs public pages, authenticated account pages, route-specific data, and a production deployment. Begin by comparing React frameworks. Check how each framework represents routes and data, which rendering options it supports, how private data is protected, and whether it deploys to the intended hosting platform. A direct build-tool app remains possible, but its router, data strategy, and rendering integration would be project responsibilities.

### Request C: add an interactive search tool to a server-rendered site

The site already owns page rendering and navigation. Keep the current stack and identify one empty element where React should manage the search tool. Integrate React into the existing module and build setup or add a compatible build tool. Give React ownership of that element only. If the search tool later becomes a complete subapplication with its own routes, evaluate a framework for that subroute.

The deciding factor is the project boundary. A new app needs a complete application foundation, a learning task needs a clear path into React concepts, and an existing site often benefits from adopting React only where it adds value.

---

## Common mistakes and useful corrections

| Mistake | Correction |
| --- | --- |
| Choosing a tool because a tutorial used it | Check current React guidance, maintenance, supported features, and deployment fit. |
| Treating React as if it requires a framework | React can be used without one. A framework is the recommended starting point for most new, complete React apps. |
| Treating a build tool as a full framework | Identify which app-level features are absent and who will integrate them. |
| Assuming a full-stack framework always requires a server at runtime | Check static output and rendering options; some framework apps can deploy as static assets. |
| Assuming client rendering is always bad or server rendering is always better | Choose based on content, latency, data, hosting, and product behavior. |
| Choosing SSR just for SEO without testing the actual content and deployment needs | Public content, initial display, crawler behavior, caching, and runtime support all matter. |
| Choosing a framework based only on a demo | Compare real routes, data flow, server/client boundaries, build output, and deployment. |
| Installing multiple routers or data libraries before understanding the app | Start with the framework's integrated model or add one tool for a clear requirement. |
| Using a web starter for a native app | Choose React Native tooling such as Expo for native screens and verify library platform support. |
| Rewriting an existing website to adopt one React widget | Integrate React into a controlled DOM region and preserve the existing application. |
| Mounting React into a region that another library also rewrites | Define clear DOM ownership and communication boundaries. |
| Assuming a template's defaults match the production host | Build and test the generated output on the target runtime or a close equivalent. |
| Treating TypeScript as runtime validation | TypeScript checks code before execution; validate untrusted data at runtime. |
| Starting a new app with Create React App because an old article recommends it | CRA is deprecated for new apps; use current React guidance. |
| Adding every anticipated tool at project creation | Select the smallest set that meets present requirements and has a sensible growth path. |

---

## Q&A review

### 1. What is the default setup direction for a new, complete React app?

Start by evaluating a React framework. React's current guidance recommends frameworks for most new apps because they integrate common application concerns that a build tool alone does not handle.

### 2. Does that mean a framework is mandatory?

No. A sandbox, direct build-tool setup, or gradual integration can be a better fit for learning, a small client-only app, unusual constraints, or an existing host application.

### 3. What does a build tool usually provide?

It commonly provides a development server, source transformation, module and asset handling, and a production build. The exact features vary by tool and plugins.

### 4. What application concerns might I still need with a direct build-tool setup?

Routing, data loading and caching, rendering strategy, code-splitting policy, error and loading behavior, and deployment integration may require additional libraries or custom work.

### 5. Is Vite a React framework?

Vite is a build tool. It can create and serve a React application and can also be used underneath a framework. A direct Vite app needs separate application decisions for concerns such as routing and data.

### 6. Is a single-page app the same thing as a build tool?

No. A single-page app is an application architecture where one document hosts client-side navigation and UI updates. A build tool may create a SPA, but frameworks and other setups can also create SPAs.

### 7. Do frameworks always render on a server?

No. Frameworks can support client rendering and static generation, and may offer server rendering as another option. Check the specific framework and configuration.

### 8. Does server rendering mean a server is always needed after deployment?

Not necessarily. Static generation produces HTML ahead of requests and can be hosted as files. Request-time server rendering does require a runtime capable of handling those requests.

### 9. What is the difference between a framework and a library?

A library provides APIs that application code calls for a particular capability. A framework usually provides a broader structure and conventions, and often coordinates multiple capabilities. The exact distinction can vary across the ecosystem.

### 10. Which React framework should I choose?

Compare frameworks against the product's routes, data requirements, rendering modes, hosting, team skills, documentation, and upgrade path. A framework name alone is not enough to make the choice.

### 11. When should I use Expo?

Use Expo when building React Native applications for native platforms and when its tooling and services fit the project. It is not a replacement for React DOM in a browser-only web app.

### 12. Can I add React to an existing website without rewriting it?

Yes. React can manage a specific widget or subroute. Keep ownership of each DOM region clear and integrate with the existing build and server setup.

### 13. When is a framework useful for an existing website?

When a whole subroute or substantial application area will be built in React and needs its own routing, data, rendering, and deployment structure. It can be mounted under a base path while the original site remains in place.

### 14. Is TypeScript required for React?

No. React supports JavaScript and TypeScript. Choose based on the team's existing code, learning goals, project size, and value of static type checking.

### 15. Should a beginner choose JavaScript or TypeScript?

If you are still learning JavaScript, a JavaScript starter can reduce the number of new concepts. If your team or project already uses TypeScript, staying consistent may be more useful.

### 16. Does TypeScript guarantee that API data matches an interface?

No. Type annotations do not validate JSON at runtime. Treat network responses as untrusted until they are checked or validated.

### 17. Is Create React App still the recommended starter?

No. Create React App is deprecated for new apps. Existing projects can continue running, but new projects should follow current React setup guidance.

### 18. How do I know the chosen setup is viable?

Build a representative route or widget, test its data and navigation behavior, create a production build, and verify the result with the intended hosting runtime and URL structure.

### 19. Do I need to decide on every styling, state, and testing library before starting?

No. Choose foundational decisions that affect the architecture, then add tools when a concrete requirement appears. Do not defer security, accessibility, or testing responsibilities; decide how the project will handle them at an appropriate level.

### 20. Is a project setup permanent?

No, but changing it can require substantial work. Record the assumptions and tradeoffs, and review them when the application's requirements change.

---

## Practice task

### Recommend a setup for three scenarios

For each scenario, write a short recommendation and list the tradeoffs you would verify:

1. A developer wants to learn React components and state with a small example.
2. A team is starting a customer-facing web app with public pages, accounts, several routes, and data from an API.
3. An existing server-rendered website needs one interactive search widget on a single page.

For each, answer:

- Is React responsible for a widget, a subroute, or the whole app?
- Is the target web or native?
- What routes, data, and rendering requirements exist now?
- Which capabilities does the selected starter provide?
- Which capabilities would the team need to add or maintain?
- Can the generated output run on the intended hosting platform?

### Create and inspect a starter

Choose either a framework or a direct build-tool starter appropriate to one scenario. Follow its current official setup guide, then:

1. Record the Node.js and package-manager requirements.
2. Start the development server and open the app in a browser.
3. Find the entry point, top-level component, HTML document, and configuration files.
4. Identify the router and rendering strategy, or note if they are not included.
5. Run the production build command documented in the generated project.
6. Compare the actual output with the hosting requirements you wrote down.

Do not choose a template only to copy files blindly. The goal is to learn what the tool has configured and what it leaves to the application.

---

## Related topics

- [003 - React, React DOM, and the Framework Ecosystem](003-react-react-dom-and-frameworks.md)
- [004 - JavaScript and Browser Prerequisites](004-javascript-and-browser-prerequisites.md)
- [006 - Project Files, Scripts, and the Development Server](006-project-files-scripts-and-dev-server.md)
- [011 - Create a Root and Render a React Application](011-create-a-root-and-render-an-application.md)
- [073 - Client-Side Data Fetching, the `use` API, and Async Values](073-client-side-data-fetching-and-use-api.md)
- [083 - React Server Components and Server Rendering](083-react-server-components.md)
- [085 - Routing Concepts and Router Choice](085-routing-concepts-and-router-choice.md)
- [096 - React Native and Shared React Concepts](096-react-native-and-shared-react-concepts.md)
- [097 - Semantic HTML and Accessible React Components](097-semantic-html-and-accessible-components.md)
- [112 - Security Basics: Escaping, URLs, and Untrusted Data](112-security-and-untrusted-data.md)

---

## Official references

- [React Installation](https://react.dev/learn/installation)
- [Creating a React App](https://react.dev/learn/creating-a-react-app)
- [Build a React App from Scratch](https://react.dev/learn/build-a-react-app-from-scratch)
- [Add React to an Existing Project](https://react.dev/learn/add-react-to-an-existing-project)
- [Sunsetting Create React App](https://react.dev/blog/2025/02/14/sunsetting-create-react-app)
- [Vite Getting Started](https://vite.dev/guide/)
- [Next.js App Router](https://nextjs.org/docs/app)
- [React Router Framework Installation](https://reactrouter.com/start/framework/installation)
- [Expo: Create a Project](https://docs.expo.dev/get-started/create-a-project/)
- [React Native](https://reactnative.dev/)

---
