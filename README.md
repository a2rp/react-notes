# ReactJS Self-Learning Notes

A beginner-friendly, practical guide for learning React one useful idea at a time. These notes are for independent study: start with the basics, build small interfaces as you learn, and gradually bring those pieces together into a complete web application.

React is a JavaScript library for building user interfaces. You describe what the screen should show using components and JSX. When a person interacts with the page, you update the relevant data, and React keeps the interface in sync with that data.

You do not need previous React experience. You should be comfortable with basic JavaScript, HTML, and CSS. The notes explain React concepts from the beginning and use plain language, original examples, and exercises.

## Welcome

A website can have many interactive parts: a search box, a list of results, a form, a menu, or a dialog. React helps you split that interface into smaller components and describe how each part should look for the data it receives.

A few ideas form the foundation:

- A **component** is a reusable piece of interface, such as a search field or workshop card.
- **JSX** lets you describe interface elements in JavaScript.
- **Props** are the values a component receives from its parent.
- **Events** let the interface respond to actions such as clicks and form submissions.
- **State** is information React remembers because a change to it should update the screen.
- **Hooks** are React functions that let function components use state and connect to browser or other outside systems.

You will meet each idea in a small example before using it in a larger one. You do not need to memorize every API. The goal is to understand the common patterns well enough to build a feature, explain how it works, and know where to look when you have a question.

React works alongside JavaScript, HTML, and CSS. It does not replace them. Strong basics in those tools make React easier to learn.

## Who these notes are for

This course is for you if you:

- Are new to React and want a clear starting point.
- Know some JavaScript and want to build interactive web pages.
- Prefer practical examples over a long list of definitions.
- Want to learn why a pattern works, not only copy code.
- Are studying on your own and need a path to follow.

The examples use modern React function components and JavaScript. They do not require TypeScript, React Native, or a paid service.

## What you should know first

You do not need advanced JavaScript, but these basics will help you follow the examples:

- Variables, functions, arrow functions, objects, and arrays.
- map, filter, destructuring, spread syntax, and import/export.
- Basic promises and async/await.
- HTML headings, links, buttons, inputs, forms, and labels.
- CSS selectors, the box model, and basic Flexbox or Grid.
- How to use a terminal and run npm commands.

If one item is unfamiliar, learn or review it when you meet it. You can still begin with the first lesson. The course will explain the JavaScript syntax it uses, but it is not intended to replace a full JavaScript course.

## What you will learn

The course follows the work involved in building a real browser interface:

1. **Build the first screen.** Start a React project, read its entry point, write JSX, and understand how a component becomes part of a page.
2. **Create reusable interface pieces.** Build function components, compose them, pass props and children, and keep rendering predictable.
3. **Display real data.** Show and hide content, render arrays, choose stable keys, and handle empty or filtered results.
4. **Respond to people.** Handle clicks and other events, connect actions to state, and build forms with useful labels, validation, and feedback.
5. **Model interface state.** Choose what information to store, update objects and arrays safely, derive values instead of duplicating them, and understand when state is preserved or reset.
6. **Share information where needed.** Coordinate sibling components, use reducers for related updates, and use Context when distant parts of a component tree need the same value.
7. **Work with the browser.** Use refs for focus, scrolling, and browser APIs. Keep React in control of rendered content.
8. **Connect outside systems.** Learn when Effects are needed, synchronize with subscriptions and timers, clean them up, and make custom Hooks for reusable behavior.
9. **Build complete web features.** Load and save server data, show pending and error states, add navigation, and style layouts for different screens.
10. **Make the application dependable.** Use accessible HTML, test user behavior, debug with browser tools, handle failures, and improve performance when there is a measured reason.
11. **Organize and release the app.** Keep features understandable, review security basics, create a production build, and learn what deployment involves.
12. **Explore advanced or older topics when useful.** Get an introduction to server rendering and learn to recognize older React patterns without making them prerequisites for everyday work.

The core path focuses on skills used in ordinary React browser applications. Advanced rendering and legacy patterns will be clearly identified so they do not get in the way of learning the fundamentals.

## How to study on your own

Follow the lessons in order the first time. Later, use the notes to revisit a particular topic.

For each lesson:

1. Read the problem the example is solving before looking at the code.
2. Type the example into your own project instead of only copying it.
3. Run it in the browser and check what happens after each interaction.
4. Change one detail, such as a label, list item, or state value, and predict the result before refreshing.
5. Try the practice task without looking at a finished answer.
6. Explain the main idea in your own words. If you cannot, return to the smallest example and trace how its data changes.
7. Keep a short list of errors you encounter and the change that fixed each one.

Study one idea at a time. A short session where you run and change an example is more useful than reading many topics without practicing them. Keep a small project and add one feature as your understanding grows.

Do not add a library just because a tutorial uses one. First understand the problem it solves. React's built-in tools are enough for many beginner projects; routing, server-data, and state libraries can be learned when a project has a clear need for them.

## A simple way to start practicing

For learning React fundamentals in a small client-rendered project, a starter made with Vite is one possible setup:

```bash
npm create vite@latest react-practice -- --template react
cd react-practice
npm install
npm run dev
```

Follow the terminal instructions and open the local address it prints. Change the app's main component, save the file, and observe the result in the browser. Keep your practice project separate from these notes so you can experiment freely.

This setup is for learning the basics. For a production application, React recommends considering a framework because it can provide solutions for routing, data loading, rendering, and deployment. You can learn components, JSX, events, and state before choosing a framework.

## How the lessons are designed

Each lesson will focus on a practical outcome and include the context needed to understand that lesson. A lesson should:

- State the problem and explain why the React idea is useful.
- Define new words before depending on them.
- Build a small example and explain the important lines.
- Show common mistakes and how to correct them.
- Include a practice task and a short self-check.

Examples will be original to this course. A recurring fictional project, OpenBench, may be used to connect examples about workshops, sign-ups, and schedules. Each lesson will introduce the details it needs so that you can also read it on its own.

## Course choices

- **JavaScript first:** Examples use JavaScript and function components. TypeScript is outside this course.
- **Browser applications:** The main path teaches React for the web, not React Native.
- **Practical depth:** The notes prioritize concepts that help you build and maintain features. They are not an encyclopedia of every React API.
- **Modern patterns:** New examples use current React patterns. Older code is explained separately so you can recognize it without learning it as the default.
- **Accessibility throughout:** Semantic elements, labels, keyboard behavior, and clear feedback belong in everyday feature work.
- **No tool lock-in:** The core concepts apply across React projects. Frameworks and libraries are introduced as choices for specific needs, not prerequisites.
- **Original teaching material:** The explanations, examples, and practice tasks are written for this course.

## Repository structure and current status

- README.md explains the course, its learning path, and how to study it.
- notes/ is where lesson files will be added in learning order.

The first fifty-seven lessons are ready in notes/. Additional lessons will be added in learning order, keeping the course practical and beginner-friendly.

## Start here

| No. | Chapter | Main focus |
| ---: | --- | --- |
| 001 | [React introduction and your first app](notes/001-react-introduction-and-first-app.md) | React basics, JSX, the browser root, rendering, and a first interface. |
| 002 | [Set up a React development environment](notes/002-set-up-a-react-development-environment.md) | Node.js, npm, Vite, and the local project workflow. |
| 003 | [Replace the Vite starter screen](notes/003-replace-the-vite-starter-screen.md) | Replace the sample screen, connect its styles, and preview saved changes. |
| 004 | [Render HTML with React](notes/004-render-html-with-react.md) | Connect the HTML mount point to a React root and render the app into it. |
| 005 | [Upgrade React to version 19](notes/005-upgrade-a-react-app.md) | Update React packages together, migrate the old root API, and verify the app. |
| 006 | [JavaScript patterns used in React](notes/006-javascript-patterns-for-react.md) | Use modern JavaScript syntax for components, props, lists, conditions, and modules. |
| 007 | [JavaScript classes and React class components](notes/007-javascript-classes-and-react-class-components.md) | Understand constructors, methods, inheritance, and class components in existing React apps. |
| 008 | [Arrow functions in React](notes/008-arrow-functions-in-react.md) | Write concise callbacks and understand how arrow functions capture `this`. |
| 009 | [JavaScript variables in React](notes/009-javascript-variables-in-react.md) | Choose `const` or `let`, understand scope, and know when React state is needed. |
| 010 | [Render lists with map() in React](notes/010-rendering-lists-with-map-in-react.md) | Turn arrays into JSX, render object data, and choose stable keys for list items. |
| 011 | [JavaScript destructuring in React](notes/011-javascript-destructuring-in-react.md) | Read object props and array values with useful names, defaults, and safe fallbacks. |
| 012 | [Spread syntax in React](notes/012-spread-syntax-in-react.md) | Combine and update arrays and objects, preserve nested state, and pass grouped props. |
| 013 | [JavaScript modules in React](notes/013-javascript-modules-in-react.md) | Organize a React feature across files with named and default exports, imports, and clear paths. |
| 014 | [Ternary operator in React](notes/014-ternary-operator-in-react.md) | Choose between two UI results, keep conditional JSX readable, and avoid common rendering mistakes. |
| 015 | [Template literals in React](notes/015-template-literals-in-react.md) | Build readable dynamic strings, labels, and class names with embedded JavaScript expressions. |
| 016 | [JSX in React](notes/016-jsx-in-react.md) | Write valid, readable JSX with JavaScript values, accessible attributes, fragments, and reusable markup. |
| 017 | [JavaScript expressions in JSX](notes/017-javascript-expressions-in-jsx.md) | Insert values and calculations, derive attributes, and render conditional content safely. |
| 018 | [JSX attributes in React](notes/018-jsx-attributes-in-react.md) | Set fixed and dynamic attributes, use React's common DOM names, and add accessible behavior and styles. |
| 019 | [Conditional rendering in React](notes/019-conditional-rendering-in-react.md) | Choose page states and optional content with readable conditions, including values that change after an interaction. |
| 020 | [React components](notes/020-react-components.md) | Build interfaces from named function components, compose child components, and pass them the data they need. |
| 021 | [React class components and lifecycle](notes/021-react-class-components-and-lifecycle.md) | Read and maintain class components, follow mount and update lifecycles, and clean up external work. |
| 022 | [Passing props to React components](notes/022-passing-props-to-react-components.md) | Pass strings, values, objects, and callbacks from parents to reusable child components. |
| 023 | [Destructuring props in React components](notes/023-destructuring-props-in-react-components.md) | Select props in component parameters, rename values, set defaults, and forward appropriate attributes. |
| 024 | [Using children in React components](notes/024-using-children-in-react-components.md) | Compose reusable wrappers that render flexible nested content from their parent. |
| 025 | [Handling events in React](notes/025-handling-events-in-react.md) | Connect clicks, input changes, and form submissions to handlers, and control browser defaults and event bubbling. |
| 026 | [React forms](notes/026-react-forms.md) | Build an accessible controlled form, update field state, handle submission, and use browser validation. |
| 027 | [Submit forms in React](notes/027-submit-forms-in-react.md) | Handle the form submit event, read named values, prevent unwanted navigation, and show search results. |
| 028 | [React textareas](notes/028-react-textareas.md) | Build a controlled multiline field with live preview, character limits, validation, and saved feedback. |
| 029 | [Select fields in React](notes/029-select-fields-in-react.md) | Control single and multiple selections, validate a placeholder choice, and use selected values in a form. |
| 030 | [Managing multiple form inputs](notes/030-managing-multiple-form-inputs.md) | Keep related text, email, select, and textarea values in one controlled form object. |
| 031 | [React checkboxes](notes/031-react-checkboxes.md) | Control a single checkbox and groups of choices, validate required consent, and read checked values from form data. |
| 032 | [React radio buttons](notes/032-react-radio-buttons.md) | Control one choice in a group, label options accessibly, require a selection, and submit its value. |
| 033 | [React portals](notes/033-react-portals.md) | Render a floating help panel outside a clipped container while keeping React state and event behavior. |
| 034 | [React Suspense](notes/034-react-suspense.md) | Lazy-load a component behind a focused loading fallback and understand what Suspense does and does not handle. |
| 035 | [Styling React components with CSS](notes/035-styling-react-components-with-css.md) | Style a working interface with CSS classes, imported stylesheets, dynamic inline values, and CSS Modules. |
| 036 | [CSS Modules in React](notes/036-react-css-modules.md) | Scope component class names locally, compose styles, and avoid collisions while keeping global styles intentional. |
| 037 | [CSS-in-JS with styled-components](notes/037-css-in-js-with-styled-components.md) | Create styled React components, adapt styles with props, and decide when a styling library fits a project. |
| 038 | [React Router in a React app](notes/038-react-router.md) | Match URLs to views, add client-side links and layouts, read path and query values, and handle unknown pages. |
| 039 | [Keep React interfaces responsive with useTransition](notes/039-react-use-transition.md) | Keep urgent input updates responsive while React works through a non-urgent results update. |
| 040 | [Forward refs to React components](notes/040-forwarding-refs-in-react.md) | Let a parent focus a reusable input, use the current React 19 ref prop, and recognize forwardRef in older code. |
| 041 | [Reuse UI with Higher-Order Components](notes/041-higher-order-components-in-react.md) | Wrap an existing view with reusable loading and error states, pass its other props through, and compare HOCs with Hooks. |
| 042 | [Style React components with Sass](notes/042-react-sass-styling.md) | Add Sass to a Vite app, organize SCSS with variables and modules, and build reusable nested styles. |
| 043 | [Introducing React Hooks](notes/043-introduction-to-react-hooks.md) | Learn why Hooks exist, use state in a function component, and follow the Rules of Hooks. |
| 044 | [Manage component state with useState](notes/044-react-use-state.md) | Store values that affect the UI, update from previous state, and replace objects and arrays safely. |
| 045 | [Synchronize with external systems using useEffect](notes/045-react-use-effect.md) | Start and clean up a timer, understand dependencies, and know when an Effect is unnecessary. |
| 046 | [Share values with Context using useContext](notes/046-react-use-context.md) | Provide shared values to a component subtree and read them in nested components without passing them through every layer. |
| 047 | [Store DOM references and values with useRef](notes/047-react-use-ref.md) | Focus a form field and remember a non-visual value across renders without using it as UI state. |
| 048 | [Manage related state with useReducer](notes/048-react-use-reducer.md) | Group related updates into actions and calculate the next state in one pure reducer function. |
| 049 | [Keep callback props stable with useCallback](notes/049-react-use-callback.md) | Keep a callback prop stable when a memoized child can skip unnecessary renders. |
| 050 | [Cache calculated values with useMemo](notes/050-react-use-memo.md) | Reuse a filtered result when its inputs stay the same, and pass a stable value to a memoized child. |
| 051 | [Extract reusable logic with custom Hooks](notes/051-react-custom-hooks.md) | Reuse stateful behavior across components while keeping each Hook call's state independent. |
| 052 | [Fetch API data in React](notes/052-fetch-api-data-in-react.md) | Request JSON, handle loading, success, empty, and error states, retry failures, and clean up outdated requests. |
| 053 | [Send data to APIs in React](notes/053-send-data-to-apis-in-react.md) | Create, update, and delete server data with form validation and clear pending, success, and error feedback. |
| 054 | [Error boundaries and recovery UI](notes/054-error-boundaries-and-recovery-ui.md) | Catch descendant rendering failures, show a useful fallback, and understand the limits of boundary recovery. |
| 055 | [Test React components and user interactions](notes/055-test-react-components-and-user-interactions.md) | Set up a DOM test environment and verify accessible UI and behavior through realistic user actions. |
| 056 | [Accessibility essentials for React](notes/056-accessibility-essentials-for-react.md) | Build semantic, keyboard-friendly interfaces with labeled fields, clear validation, visible focus, and useful announcements. |
| 057 | [React Actions for forms and pending UI](notes/057-react-actions-for-forms-and-pending-ui.md) | Handle asynchronous form submissions with useActionState, useFormStatus, and temporary optimistic feedback. |
