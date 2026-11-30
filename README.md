# ReactJS Learning Notes

A structured, hands-on roadmap for learning React for the web—from components and state to the React DOM APIs, server rendering, testing, accessibility, and production delivery.

> **Content status:** The roadmap has 150 topics. Topic 001 is complete; topics 002–150 are empty placeholders to be written and reviewed one at a time.

## What you will learn

- Build interfaces from components, JSX, props, events, and accessible HTML.
- Model state and forms clearly, and synchronize with external systems using Hooks.
- Understand rendering, Suspense, transitions, hydration, and asynchronous UI.
- Work with React Actions, Server Components, and server rendering within their supported frameworks.
- Choose practical approaches to routing, styling, TypeScript, testing, and application architecture.
- Diagnose performance issues, handle untrusted data safely, and prepare applications for production.
- Find and use the public React and React DOM APIs, including version-sensitive and legacy APIs.

## Prerequisites

You do not need prior React experience. Basic JavaScript helps: functions, arrays, objects, modules, promises, and async/await. Familiarity with HTML, CSS, a terminal, and Git makes the practical exercises easier.

## How to use this roadmap

1. Follow the numbered topics in order; later topics build on the foundations.
2. Open the linked file in notes/ for each topic. It is intentionally blank until that topic is written.
3. As content is added, each file will keep the theory, a practical example, and review questions together.
4. Use the official reference links below when an API or feature depends on a React version or framework.

The first 120 topics form the learning path and practical reference. Topics 121–150 extend it with a more explicit reference to React and React DOM APIs, rendering entry points, compiler tooling, React rules, and integrations. The syllabus focuses on React for the web. It introduces React Native only to distinguish shared React concepts, and it does not attempt to document every third-party package.

## Roadmap at a glance
- [1. React and web foundations](#1-react-and-web-foundations) — topics 001–012
- [2. Components and composition](#2-components-and-composition) — topics 013–024
- [3. Events and forms](#3-events-and-forms) — topics 025–036
- [4. State design](#4-state-design) — topics 037–048
- [5. Hooks and synchronization](#5-hooks-and-synchronization) — topics 049–060
- [6. Rendering and React DOM](#6-rendering-and-react-dom) — topics 061–072
- [7. Async UI and server features](#7-async-ui-and-server-features) — topics 073–084
- [8. Application architecture and user experience](#8-application-architecture-and-user-experience) — topics 085–099
- [9. Testing, debugging, and performance](#9-testing-debugging-and-performance) — topics 100–111
- [10. Security and production](#10-security-and-production) — topics 112–120
- [11. React API reference](#11-react-api-reference) — topics 121–129
- [12. React DOM API reference](#12-react-dom-api-reference) — topics 130–139
- [13. Server, compiler, and integrations](#13-server-compiler-and-integrations) — topics 140–150

## Full topic catalog

### 1. React and web foundations

Understand React in the browser, project setup, JSX, roots, and the development workflow.

| No. | Topic |
| ---: | --- |
| 001 | [Introduction to React and declarative UI](notes/001-introduction-to-react-and-declarative-ui.md) |
| 002 | [How React fits into the web platform](notes/002-how-react-fits-into-the-web-platform.md) |
| 003 | [React, React DOM, and the framework ecosystem](notes/003-react-react-dom-and-frameworks.md) |
| 004 | [JavaScript and browser prerequisites](notes/004-javascript-and-browser-prerequisites.md) |
| 005 | [Choose a React project setup](notes/005-choose-a-react-project-setup.md) |
| 006 | [Project files, scripts, and the development server](notes/006-project-files-scripts-and-dev-server.md) |
| 007 | [JSX syntax and markup](notes/007-jsx-syntax-and-markup.md) |
| 008 | [JavaScript expressions, attributes, and escaping in JSX](notes/008-jsx-expressions-attributes-and-escaping.md) |
| 009 | [JSX styles, event props, and DOM properties](notes/009-jsx-styles-events-and-dom-properties.md) |
| 010 | [Fragments and returning multiple elements](notes/010-fragments-and-multiple-elements.md) |
| 011 | [Create a root and render a React application](notes/011-create-a-root-and-render-an-application.md) |
| 012 | [Strict Mode and development checks](notes/012-strict-mode-and-development-checks.md) |

### 2. Components and composition

Build a component tree with clear responsibilities, reusable interfaces, and stable identity.

| No. | Topic |
| ---: | --- |
| 013 | [Function components and component naming](notes/013-function-components-and-naming.md) |
| 014 | [Props and passing data](notes/014-props-and-passing-data.md) |
| 015 | [Destructuring props and default values](notes/015-destructuring-props-and-default-values.md) |
| 016 | [The children prop and nested content](notes/016-children-prop-and-nested-content.md) |
| 017 | [Composition, containment, and reusable layouts](notes/017-composition-containment-and-layouts.md) |
| 018 | [Conditional rendering patterns](notes/018-conditional-rendering-patterns.md) |
| 019 | [Rendering collections and choosing stable keys](notes/019-rendering-collections-and-stable-keys.md) |
| 020 | [Component boundaries and responsibility](notes/020-component-boundaries-and-responsibility.md) |
| 021 | [Pure components and predictable rendering](notes/021-pure-components-and-predictable-rendering.md) |
| 022 | [Designing reusable component APIs](notes/022-designing-reusable-component-apis.md) |
| 023 | [Thinking in React: from a design to a component tree](notes/023-thinking-in-react-and-component-trees.md) |
| 024 | [Component identity, position, and keys](notes/024-component-identity-position-and-keys.md) |

### 3. Events and forms

Connect user interactions to accessible, validated forms and browser capabilities.

| No. | Topic |
| ---: | --- |
| 025 | [Event handlers and user interactions](notes/025-event-handlers-and-user-interactions.md) |
| 026 | [Event objects and React's event system](notes/026-event-objects-and-react-event-system.md) |
| 027 | [Event propagation, default actions, and cancellation](notes/027-event-propagation-and-default-actions.md) |
| 028 | [Controlled form elements](notes/028-controlled-form-elements.md) |
| 029 | [Text inputs, selects, checkboxes, and radio buttons](notes/029-inputs-selects-checkboxes-and-radio-buttons.md) |
| 030 | [Form submission and browser validation](notes/030-form-submission-and-browser-validation.md) |
| 031 | [Accessible validation messages and error summaries](notes/031-accessible-validation-messages.md) |
| 032 | [Managing state for multi-field forms](notes/032-multi-field-form-state.md) |
| 033 | [Uncontrolled forms, refs, and default values](notes/033-uncontrolled-forms-and-refs.md) |
| 034 | [File inputs and upload flows](notes/034-file-inputs-and-upload-flows.md) |
| 035 | [Working with browser APIs and external event listeners](notes/035-browser-apis-and-event-listeners.md) |
| 036 | [Build an accessible interactive form feature](notes/036-accessible-interactive-form-project.md) |

### 4. State design

Represent changing UI with state, immutable updates, reducers, and intentional ownership.

| No. | Topic |
| ---: | --- |
| 037 | [State with useState](notes/037-state-with-usestate.md) |
| 038 | [State as a render snapshot](notes/038-state-as-a-render-snapshot.md) |
| 039 | [Queued updates, batching, and functional updates](notes/039-queued-batched-and-functional-updates.md) |
| 040 | [Updating object state immutably](notes/040-updating-object-state-immutably.md) |
| 041 | [Updating array state immutably](notes/041-updating-array-state-immutably.md) |
| 042 | [Derived values and avoiding duplicated state](notes/042-derived-values-and-duplicated-state.md) |
| 043 | [Lifting state up and sharing data](notes/043-lifting-state-up-and-sharing-data.md) |
| 044 | [Single source of truth and state ownership](notes/044-single-source-of-truth-and-state-ownership.md) |
| 045 | [Controlled and uncontrolled component APIs](notes/045-controlled-and-uncontrolled-component-apis.md) |
| 046 | [Complex state with useReducer](notes/046-complex-state-with-usereducer.md) |
| 047 | [Reducer design, transitions, and state machines](notes/047-reducer-design-and-state-machines.md) |
| 048 | [Preserving and resetting state with tree position and keys](notes/048-preserving-and-resetting-state.md) |

### 5. Hooks and synchronization

Use Hooks by their rules, synchronize with external systems, and manage refs and memoization.

| No. | Topic |
| ---: | --- |
| 049 | [Rules of Hooks and why they matter](notes/049-rules-of-hooks.md) |
| 050 | [Context and useContext](notes/050-context-and-usecontext.md) |
| 051 | [Designing context providers and avoiding overuse](notes/051-context-provider-design.md) |
| 052 | [Effects with useEffect, useLayoutEffect, and useInsertionEffect](notes/052-effect-hooks-and-synchronization.md) |
| 053 | [Effect dependencies, closures, and synchronization](notes/053-effect-dependencies-and-closures.md) |
| 054 | [Effect cleanup and resource lifetimes](notes/054-effect-cleanup-and-resource-lifetimes.md) |
| 055 | [When an effect is unnecessary](notes/055-when-an-effect-is-unnecessary.md) |
| 056 | [useEffectEvent and non-reactive event logic](notes/056-useeffectevent.md) |
| 057 | [Custom Hooks and useDebugValue](notes/057-custom-hooks-and-usedebugvalue.md) |
| 058 | [useRef for DOM nodes and mutable values](notes/058-useref.md) |
| 059 | [React 19 refs, forwardRef, and imperative handles](notes/059-refs-and-imperative-handles.md) |
| 060 | [Memoization, useId, useMemo, and useCallback](notes/060-memoization-useid-usememo-usecallback.md) |

### 6. Rendering and React DOM

Learn render and commit behavior, priorities, Suspense, roots, hydration, and DOM APIs.

| No. | Topic |
| ---: | --- |
| 061 | [Rendering, committing, and updating the UI](notes/061-rendering-and-committing.md) |
| 062 | [Reconciliation, component identity, and keys](notes/062-reconciliation-and-component-identity.md) |
| 063 | [Concurrent rendering and update priorities](notes/063-concurrent-rendering-and-priorities.md) |
| 064 | [Transitions with useTransition and startTransition](notes/064-transitions-and-usetransition.md) |
| 065 | [useDeferredValue for interruptible updates](notes/065-usedeferredvalue.md) |
| 066 | [Suspense boundaries and fallbacks](notes/066-suspense-boundaries-and-fallbacks.md) |
| 067 | [Lazy loading components with lazy](notes/067-lazy-loading-components.md) |
| 068 | [Error boundaries and recovery UI](notes/068-error-boundaries-and-recovery-ui.md) |
| 069 | [Portals and rendering outside the parent DOM node](notes/069-portals.md) |
| 070 | [React DOM roots, hydration, and client APIs](notes/070-react-dom-roots-and-client-apis.md) |
| 071 | [Synchronous DOM updates with flushSync](notes/071-flushsync.md) |
| 072 | [React DOM resource hints and browser APIs](notes/072-react-dom-resource-hints-and-browser-apis.md) |

### 7. Async UI and server features

Handle asynchronous data, form Actions, optimistic state, and client/server boundaries.

| No. | Topic |
| ---: | --- |
| 073 | [Client-side data fetching, the use API, and async values](notes/073-client-side-data-fetching-and-use-api.md) |
| 074 | [Request cancellation, stale responses, and race conditions](notes/074-request-cancellation-and-race-conditions.md) |
| 075 | [Loading, empty, success, and error states](notes/075-loading-empty-success-and-error-states.md) |
| 076 | [Caching, deduplication, invalidation, and revalidation](notes/076-caching-and-revalidation.md) |
| 077 | [Async UI, Suspense, and framework data loading](notes/077-async-ui-and-framework-data-loading.md) |
| 078 | [React form Actions and asynchronous submissions](notes/078-react-form-actions.md) |
| 079 | [Managing submissions with useActionState](notes/079-useactionstate.md) |
| 080 | [Pending form state with useFormStatus](notes/080-useformstatus.md) |
| 081 | [Optimistic UI with useOptimistic](notes/081-useoptimistic.md) |
| 082 | [Server Functions and form actions](notes/082-server-functions-and-form-actions.md) |
| 083 | [React Server Components and server rendering](notes/083-react-server-components.md) |
| 084 | [Client and server boundaries, serialization, and security](notes/084-client-server-boundaries-and-serialization.md) |

### 8. Application architecture and user experience

Explore routing, code organization, styling, accessibility, localization, and rendering strategies.

| No. | Topic |
| ---: | --- |
| 085 | [Routing concepts and choosing a router](notes/085-routing-concepts-and-router-choice.md) |
| 086 | [Nested routes, layouts, and route errors](notes/086-nested-routes-layouts-and-errors.md) |
| 087 | [URL state, search parameters, and navigation](notes/087-url-state-and-navigation.md) |
| 088 | [Organizing components, features, and application code](notes/088-organizing-react-applications.md) |
| 089 | [Design systems, shared components, and component libraries](notes/089-design-systems-and-component-libraries.md) |
| 090 | [Global state, useSyncExternalStore, and external stores](notes/090-global-state-and-usesyncexternalstore.md) |
| 091 | [TypeScript with React components and Hooks](notes/091-typescript-with-react.md) |
| 092 | [Styling strategies, CSS Modules, and theming](notes/092-styling-and-theming.md) |
| 093 | [Animation, motion preferences, and View Transitions](notes/093-animation-and-motion-preferences.md) |
| 094 | [Internationalization, localization, and text direction](notes/094-internationalization-and-localization.md) |
| 095 | [Frameworks, client rendering, SSR, and static generation](notes/095-frameworks-and-rendering-strategies.md) |
| 096 | [React Native and the shared React mental model](notes/096-react-native-and-shared-react-concepts.md) |
| 097 | [Semantic HTML and accessible React components](notes/097-semantic-html-and-accessible-components.md) |
| 098 | [Keyboard support, focus, and dialogs](notes/098-keyboard-focus-and-dialogs.md) |
| 099 | [Accessible announcements and asynchronous interfaces](notes/099-accessible-announcements-and-async-ui.md) |

### 9. Testing, debugging, and performance

Test user-visible behavior, debug and profile applications, and improve loading and rendering.

| No. | Topic |
| ---: | --- |
| 100 | [Testing strategy and testable component design](notes/100-testing-strategy-and-component-design.md) |
| 101 | [Component tests and React test utilities](notes/101-component-tests-and-test-utilities.md) |
| 102 | [Testing user interactions and complete flows](notes/102-testing-user-interactions.md) |
| 103 | [Testing forms, asynchronous UI, and API boundaries](notes/103-testing-forms-and-async-ui.md) |
| 104 | [Browser-level tests and end-to-end behavior](notes/104-browser-level-and-end-to-end-tests.md) |
| 105 | [React DevTools, debugging, and common warnings](notes/105-react-devtools-and-debugging.md) |
| 106 | [Profiling component behavior during development](notes/106-profiling-during-development.md) |
| 107 | [React performance fundamentals and profiling](notes/107-react-performance-and-profiling.md) |
| 108 | [React Compiler and automatic optimization](notes/108-react-compiler.md) |
| 109 | [Memoization with memo and optimization decisions](notes/109-memo-and-optimization-decisions.md) |
| 110 | [Large lists, virtualization, and responsive rendering](notes/110-large-lists-and-virtualization.md) |
| 111 | [Code splitting, asset loading, and bundle analysis](notes/111-code-splitting-and-asset-loading.md) |

### 10. Security and production

Protect application boundaries, deploy reliably, maintain production systems, and review version changes.

| No. | Topic |
| ---: | --- |
| 112 | [Security basics: escaping, URLs, and untrusted data](notes/112-security-and-untrusted-data.md) |
| 113 | [HTML injection, sanitization, and Trusted Types](notes/113-html-injection-and-trusted-types.md) |
| 114 | [Production builds, configuration, and deployment](notes/114-production-builds-and-deployment.md) |
| 115 | [Production errors, monitoring, and maintenance](notes/115-production-monitoring-and-maintenance.md) |
| 116 | [Build and ship a complete accessible React application](notes/116-react-capstone-project.md) |
| 117 | [Upgrading React and handling version changes](notes/117-react-upgrades-and-version-changes.md) |
| 118 | [React 19.2: Activity and performance tooling](notes/118-react-19-2-features.md) |
| 119 | [React 19.3: View Transitions, Fragment refs, and browser APIs](notes/119-react-19-3-features.md) |
| 120 | [React quick reference and glossary](notes/120-react-quick-reference-and-glossary.md) |

### 11. React API reference

Map the React package surface, built-in components and APIs, Hooks, resources, and migration paths.

| No. | Topic |
| ---: | --- |
| 121 | [React API reference map, package exports, and JSX runtime](notes/121-react-api-reference-structure-and-package-entries.md) |
| 122 | [Built-in React components: Fragment, StrictMode, Profiler, Suspense, Activity, and ViewTransition](notes/122-built-in-react-components.md) |
| 123 | [Additional React APIs: createContext, lazy, memo, transitions, addTransitionType, and act](notes/123-additional-react-apis.md) |
| 124 | [Legacy React and React DOM APIs: classes, Children, cloneElement, element helpers, and migrations](notes/124-legacy-react-apis-and-migration.md) |
| 125 | [The use API: reading Promises, Context, and browser resources](notes/125-the-use-api.md) |
| 126 | [Context API in depth: providers, values, propagation, and updates](notes/126-context-api-in-depth.md) |
| 127 | [React refs in React 19: ref props, callback cleanup, and imperative handles](notes/127-react-refs-in-react-19.md) |
| 128 | [React cache and cacheSignal lifetimes](notes/128-react-cache-and-cachesignal.md) |
| 129 | [captureOwnerStack and development diagnostics](notes/129-captureownerstack-and-development-diagnostics.md) |

### 12. React DOM API reference

Cover browser components, forms, metadata, resource hints, client roots, server rendering, and hydration.

| No. | Topic |
| ---: | --- |
| 130 | [React DOM built-in HTML, SVG, and custom elements](notes/130-react-dom-html-svg-and-custom-elements.md) |
| 131 | [React DOM form and input behaviors](notes/131-react-dom-forms-and-input-behaviors.md) |
| 132 | [Metadata and resource components: title, meta, link, script, and style](notes/132-metadata-and-resource-components.md) |
| 133 | [Resource APIs: prefetchDNS, preconnect, preload, preloadModule, preinit, and preinitModule](notes/133-react-dom-resource-preloading-apis.md) |
| 134 | [React DOM imperative APIs: createPortal, flushSync, and requestFormReset](notes/134-react-dom-imperative-apis.md) |
| 135 | [Client root APIs: createRoot, hydrateRoot, options, and error callbacks](notes/135-client-root-apis.md) |
| 136 | [Server APIs: renderToReadableStream, renderToPipeableStream, renderToString, and static markup](notes/136-react-dom-server-rendering-apis.md) |
| 137 | [Streaming server rendering, Suspense, and progressive HTML](notes/137-streaming-server-rendering.md) |
| 138 | [Prerender and resume APIs: Web Streams and Node.js Streams](notes/138-prerender-resume-and-static-generation.md) |
| 139 | [Hydration behavior, mismatches, and recoverable errors](notes/139-hydration-errors-and-recovery.md) |

### 13. Server, compiler, and integrations

Study Server Component boundaries, Server Functions, compiler tooling, React rules, testing APIs, and Web Components.

| No. | Topic |
| ---: | --- |
| 140 | [Server Component directives and bundler boundaries](notes/140-server-component-directives.md) |
| 141 | [use client and use server: module and function boundaries](notes/141-use-client-and-use-server.md) |
| 142 | [Server Functions: validation, authorization, serialization, and security](notes/142-server-functions-and-security.md) |
| 143 | [The browser API and browser-only rendering during server rendering](notes/143-browser-api-and-browser-only-rendering.md) |
| 144 | [React Compiler installation, configuration, and diagnostics](notes/144-react-compiler-configuration.md) |
| 145 | [Compiler directives, opt-outs, and compiling libraries](notes/145-react-compiler-directives-and-libraries.md) |
| 146 | [eslint-plugin-react-hooks and its lint rule families](notes/146-eslint-plugin-react-hooks.md) |
| 147 | [Rules of React: purity, immutable snapshots, and render ownership](notes/147-rules-of-react.md) |
| 148 | [The act testing API and asynchronous update flushing](notes/148-react-act-testing-api.md) |
| 149 | [The Profiler component and programmatic render measurements](notes/149-react-profiler-api.md) |
| 150 | [Integrating React with Web Components and custom elements](notes/150-react-web-components-integration.md) |

## Topic file format

Each topic is designed to become one self-contained Markdown chapter in notes/:

1. **Theory notes** — explain the idea, mental model, trade-offs, and version caveats.
2. **Example walkthrough** — show a small, practical example and explain its behavior.
3. **Q&A review** — check understanding with concise questions and answers.
4. **Related topics and references** — link to prerequisites, follow-ups, and official documentation.

These sections will be completed as each topic is written and reviewed.

## Version and scope notes

The API outline was cross-checked against the React 19.3 documentation on November 30, 2026. Version-specific chapters include React 19.2 topics such as Activity and useEffectEvent, and React 19.3 topics such as View Transitions, Fragment refs, and addTransitionType. React evolves continuously: check the linked reference while writing each chapter, and identify when an API requires a particular version, framework, or experimental build.

The setup material will use a current React project workflow and explain when a full-stack React framework is appropriate. It will not recommend Create React App for new projects.

## Official references

- [Quick Start and Learn React](https://react.dev/learn)
- [React API reference](https://react.dev/reference/react)
- [Built-in React Hooks](https://react.dev/reference/react/hooks)
- [React DOM API reference](https://react.dev/reference/react-dom)
- [Server React DOM APIs](https://react.dev/reference/react-dom/server)
- [React Compiler](https://react.dev/learn/react-compiler)
- [Rules of React](https://react.dev/reference/rules)
- [React 19.3 release notes](https://react.dev/blog/2026/09/09/react-19-3)

The official documentation is the source of truth for API availability and behavior; this roadmap is a learning guide, not a replacement for it.
