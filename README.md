# ReactJS - Practical Learning Notes

An original, beginner-friendly path for learning React by building useful web
interfaces. The course starts with a small screen and gradually grows into a
complete, tested, accessible React application.

The topic sequence is informed by common React learning paths, but the writing,
chapter names, examples, exercises, and project scenarios in this repository
are created for this course. External material is used to verify concepts, not
to copy its text or examples.

> **Course status:** Chapter 001 is complete. Chapters 002-022 are empty
> placeholders and will be written one at a time.

## Who this course is for

This course is for a beginner who knows basic JavaScript and wants to build
React applications for the web. It explains React terms as they appear and
connects each new idea to a practical user interface.

Before starting, be comfortable with:

- JavaScript variables, functions, arrow functions, objects, and arrays.
- `map`, `filter`, destructuring, spread syntax, and imports/exports.
- Basic promises and `async`/`await`.
- HTML elements, links, buttons, forms, and labels.
- CSS selectors, the box model, and basic Flexbox or Grid.
- Running commands in a terminal and installing packages with npm.

React builds on JavaScript, HTML, and CSS. If one of these basics is unfamiliar,
learn it first so the React lessons can stay focused.

## Course scope

The core path teaches modern React for the browser using JavaScript, function
components, and Hooks. It focuses on the work developers do in everyday
interfaces: rendering data, responding to people, managing state, connecting to
browser and network systems, and shipping a reliable application. The core
chapters are the must-know material; framework rendering and older React styles
are clearly marked as advanced or optional.

This course does not use TypeScript and does not cover React Native. It is not
an exhaustive reference to every React API or React internals. The main path
uses modern function components and Hooks. Class components, higher-order
components, and older ref patterns are included in an optional lesson so you
can recognize existing code, but they are not the default way to write new
features. Framework and server-rendering topics are identified as advanced
because they build on the core React path. Redux, Zustand, and data-fetching
libraries are ecosystem tools, not prerequisites; the notes explain when an app
might need a dedicated library without making one necessary for learning React.

## How to use the roadmap

1. Follow the chapters in order. Each one relies on ideas from earlier chapters.
2. Run every example in a local project and change it to see how it behaves.
3. Build the small feature yourself before looking at a finished solution.
4. Keep state as local as possible and add shared state only when the UI needs it.
5. Measure a real problem before adding a performance optimization.
6. Use the official documentation when a question goes beyond the lesson.

Each lesson will be written from scratch and follow the same beginner-friendly
shape:

- Start with the user problem and explain why the React concept helps.
- Introduce only the vocabulary needed for that lesson.
- Build a small, working example and explain its important parts.
- Show common mistakes and how to fix them.
- End with a practice task, a quick self-check, and focused references.

Examples will use original scenarios such as **OpenBench**, a community
workshop and booking app. Names, data, code, and exercises will be written for
this course instead of being copied from another tutorial.

## Roadmap

Every roadmap item links to its note. **Complete** means the lesson has been
written and reviewed. **Empty placeholder** means its file is waiting to be
written.

Chapters **001-018 and 020-021 are the core path**. They cover the practical
skills a React developer should be able to use in everyday browser apps, from
building the first screen through testing and release. Chapter **019 is an
advanced overview** of framework rendering, and **022 is an optional reference**
for recognizing older code. You can finish the core path without studying those
two chapters in depth.

| No. | Lesson and status | Main ideas and practice |
| ---: | --- | --- |
| 001 | [`001-your-first-react-screen.md`](notes/001-your-first-react-screen.md) **Complete** | Run a web app and its npm scripts, understand the project entry point and current React root API, write JSX and fragments, refresh the JavaScript syntax used in the course, and render an OpenBench workshop page. Introduce React's declarative UI model and the render/commit idea. |
| 002 | [`002-build-reusable-ui-pieces.md`](notes/002-build-reusable-ui-pieces.md) **Empty placeholder** | Create function components, compose them through JSX, pass props and children, keep rendering pure, and build reusable workshop cards and page sections. |
| 003 | [`003-show-the-right-data.md`](notes/003-show-the-right-data.md) **Empty placeholder** | Render conditions and lists, choose stable keys, filter workshop data, handle empty results, and understand how keys affect component identity. |
| 004 | [`004-respond-to-user-actions.md`](notes/004-respond-to-user-actions.md) **Empty placeholder** | Handle clicks and form events, pass callbacks, understand event targets and bubbling, prevent browser defaults when needed, and build an RSVP interaction. |
| 005 | [`005-create-forms-that-work.md`](notes/005-create-forms-that-work.md) **Empty placeholder** | Choose controlled or uncontrolled fields, work with inputs, selects, textareas and `FormData`, validate input, show errors and pending states, reset forms, and handle file selection. Practice React Actions such as `useActionState` and optimistic feedback with `useOptimistic` where the app's React version supports them. |
| 006 | [`006-model-and-update-ui-state.md`](notes/006-model-and-update-ui-state.md) **Empty placeholder** | Understand state snapshots, queued updates and updater functions; choose a sound state shape; avoid mutation and redundant state; update objects and arrays immutably; calculate derived values; and preserve or reset state intentionally. |
| 007 | [`007-share-state-without-chaos.md`](notes/007-share-state-without-chaos.md) **Empty placeholder** | Lift state to the right owner, use reducers for coordinated changes, use context for genuinely shared values, and recognize when an external state library may be useful. |
| 008 | [`008-work-with-the-browser-dom.md`](notes/008-work-with-the-browser-dom.md) **Empty placeholder** | Use refs for focus, scrolling and timers; understand when direct DOM access is appropriate; keep React in control of rendered DOM; and build an accessible portal-based dialog. |
| 009 | [`009-connect-react-to-outside-systems.md`](notes/009-connect-react-to-outside-systems.md) **Empty placeholder** | Follow the Rules of Hooks, use the Hooks ESLint checks, understand Strict Mode's development checks, use Effects only to synchronize with outside systems, declare dependencies, clean up subscriptions and timers, and extract custom Hooks. |
| 010 | [`010-load-and-save-server-data.md`](notes/010-load-and-save-server-data.md) **Empty placeholder** | Read and mutate server data; distinguish server data from local UI state; render loading, success, empty and error states; handle cancellation, duplicate submissions and stale results; and recognize when a framework loader or data-fetching library can help. |
| 011 | [`011-make-navigation-shareable.md`](notes/011-make-navigation-shareable.md) **Empty placeholder** | Add routes, nested pages, route parameters, query-string filters, not-found states, and browser back/forward behavior with a router or framework. |
| 012 | [`012-style-for-every-screen.md`](notes/012-style-for-every-screen.md) **Empty placeholder** | Organize CSS, use CSS Modules where useful, compare Sass and CSS-in-JS at a practical level, build responsive layouts, and style interaction, focus and motion states. |
| 013 | [`013-build-interfaces-everyone-can-use.md`](notes/013-build-interfaces-everyone-can-use.md) **Empty placeholder** | Use semantic HTML, labels, keyboard access, clear focus, accessible dialogs, useful status messages, and reliable label/input IDs with `useId` when needed. |
| 014 | [`014-test-real-user-behavior.md`](notes/014-test-real-user-behavior.md) **Empty placeholder** | Test components and user journeys with accessible queries, realistic interactions, and reliable async assertions. |
| 015 | [`015-find-and-fix-react-bugs.md`](notes/015-find-and-fix-react-bugs.md) **Empty placeholder** | Use React DevTools and browser tools to inspect props, state and component trees; trace why a component rendered; interpret Strict Mode checks; and debug requests and common Hook mistakes. |
| 016 | [`016-recover-from-interface-errors.md`](notes/016-recover-from-interface-errors.md) **Empty placeholder** | Handle expected failures in the UI, place error boundaries thoughtfully, and offer clear recovery actions. |
| 017 | [`017-keep-apps-fast-for-real-reasons.md`](notes/017-keep-apps-fast-for-real-reasons.md) **Empty placeholder** | Profile before optimizing; reduce avoidable work; understand `memo`, `useMemo`, `useCallback`, React Compiler, `useTransition`, deferred values, dynamic imports, lazy loading and Suspense; and choose the simplest approach that solves a measured problem. |
| 018 | [`018-organize-a-growing-react-app.md`](notes/018-organize-a-growing-react-app.md) **Empty placeholder** | Group code by feature, choose component boundaries, keep dependencies understandable, configure useful project checks, and understand when a framework is useful. |
| 019 | [`019-understand-server-rendering.md`](notes/019-understand-server-rendering.md) **Empty placeholder** | **Advanced:** Compare client rendering, static output, server rendering and hydration; understand framework-specific server/client component boundaries and server Actions; know when this architecture matters. |
| 020 | [`020-handle-untrusted-content-safely.md`](notes/020-handle-untrusted-content-safely.md) **Empty placeholder** | Render user content safely, validate destinations, treat raw HTML as a high-risk exception, and rely on server authorization. |
| 021 | [`021-build-and-release-a-real-app.md`](notes/021-build-and-release-a-real-app.md) **Empty placeholder** | Combine the course skills in a small booking app, run lint and test checks, make a production build, configure public client-side settings safely, deploy to a static or Node-hosted environment, and verify the release. |
| 022 | [`022-recognize-older-react-patterns.md`](notes/022-recognize-older-react-patterns.md) **Empty placeholder** | **Optional reference:** Read JavaScript class syntax, class components and lifecycle methods, higher-order components, and older `forwardRef` examples; compare them with function components, Hooks, and current ref patterns. |

Accessibility, understandable errors, and responsive behavior belong in normal
feature work. They are reinforced throughout the course, with dedicated
chapters for the practices that need a closer look.

### Must-know skills at a glance

After the core path, a beginner should be able to:

- Build a page from components, JSX, props and children, and render lists with
  stable keys.
- Connect UI to user actions using events, forms and correctly modeled state.
- Choose local state, shared state or derived values; update arrays and objects
  immutably; and avoid unnecessary Effects.
- Use the everyday Hooks (`useState`, `useReducer`, `useContext`, `useRef`, and
  `useEffect`) and custom Hooks while following the Rules of Hooks.
- Build navigation, accessible responsive interfaces, and useful loading,
  pending, empty, success and error states around server requests.
- Test user behavior, debug with React DevTools, address security basics, and
  build and deploy a production app.

Advanced framework internals, legacy class patterns, and third-party libraries
are useful to recognize when a project calls for them, but they are not gates to
finishing the practical React core.

## Coverage notes

The roadmap includes the main React topic families a beginner will meet in a
structured tutorial:

- **Setup and JavaScript syntax:** the first lesson explains the current React
  root entry point, how to recognize an older render entry during an upgrade,
  and refreshes the JavaScript features used in examples, including
  variables, modules, arrow functions, array methods, destructuring, spread
  syntax, conditional expressions, and template literals. It is not a
  replacement for a JavaScript course.
- **Building UI:** JSX, fragments, expressions and attributes, components,
  props, children, pure rendering, events, conditions, lists, stable keys, and
  common form controls appear in lessons 001-005.
- **Hooks and state:** `useState`, `useReducer`, `useContext`, `useRef`,
  `useEffect`, custom Hooks, the Rules of Hooks, Strict Mode, state structure,
  state identity, and measured memoization are taught in lessons 006-010, 015
  and 017.
- **Web app features:** portals, routing, responsive styling, CSS Modules,
  forms, React Actions, transitions, lazy loading, and Suspense are included in
  lessons 005, 008, 011-013, and 017. Sass and CSS-in-JS are compared as
  styling options, not required tools.
- **Real application work:** server requests and mutations, accessible UI,
  testing, debugging, error recovery, practical security, project organization,
  and deployment are included in lessons 010 and 012-021. The course explains
  the role of routers, frameworks, and data libraries without requiring one
  particular vendor or library.
- **Existing code:** lesson 022 is optional. It explains class components,
  higher-order components, and older ref-forwarding patterns for reading
  established code, while showing the current function-component approach.
- **Practice and hosting:** every lesson will include original exercises. The
  course teaches local development and provider-neutral deployment; online
  editors, certificates, and hosting dashboards are tools around React, not
  React concepts themselves.

Server rendering and hosting are different topics. Lesson 019 introduces
framework rendering and hydration; lesson 021 covers building and deploying the
finished web app. Neither requires using a particular hosting provider.

## Writing and code standards

- Use plain English and explain unfamiliar terms before relying on them.
- Keep each lesson focused on one practical outcome.
- Write examples that can be run, changed, and understood by a beginner.
- Prefer semantic HTML and accessible interactions from the first example.
- Keep side effects out of rendering and use Effects only to synchronize with
  something outside React.
- Explain why a Hook or abstraction is appropriate before using it.
- Do not add dependencies unless the lesson teaches or needs that tool.
- Show performance techniques only with a reason to use them.
- Label framework-specific and advanced behavior so it does not block learning
  core React.
- Check current React documentation when an API or recommendation may have
  changed.

## Official references

- [React Learn](https://react.dev/learn)
- [React Quick Start](https://react.dev/learn)
- [Creating a React app](https://react.dev/learn/creating-a-react-app)
- [Describing the UI](https://react.dev/learn/describing-the-ui)
- [Adding interactivity](https://react.dev/learn/adding-interactivity)
- [Managing state](https://react.dev/learn/managing-state)
- [Escape hatches](https://react.dev/learn/escape-hatches)
- [React API reference](https://react.dev/reference/react)
- [React DOM API reference](https://react.dev/reference/react-dom)
- [Rules of React](https://react.dev/reference/rules)
- [Strict Mode](https://react.dev/reference/react/StrictMode)
- [React Actions](https://react.dev/reference/react/useActionState)
