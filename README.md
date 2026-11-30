# ReactJS Learning Notes

A practical path through the React skills used to build and maintain web applications. These notes focus on common tasks, clear examples, and good everyday habits. They are a selective learning course, not a reference to every React API.

> **Content status:** Chapters 001-011 are complete. Topics 012-021 are empty placeholders (11 of 21 chapters complete).

## Who this is for

This course is for someone new to React who already knows basic JavaScript. It starts with React foundations and builds toward complete web application features.

Before starting, be comfortable with:

- JavaScript functions, arrow functions, objects, arrays, `map` and `filter`, destructuring, and imports/exports.
- Promises and `async/await` at a basic level.
- HTML elements, labels, and forms.
- CSS selectors, the box model, and basic layout with Flexbox or Grid.
- Running commands in a terminal and using npm.

If these JavaScript basics are new, learn them first. React builds on JavaScript rather than replacing it.

## Scope and project setup

The focus is React for the web. Chapter 001 will explain the setup choices: a small Vite project is useful for learning React fundamentals, while React recommends starting most new production applications with a framework. The notes will identify which examples are framework-neutral and where framework behavior matters. Existing projects can also adopt React incrementally.

This roadmap covers common React development, not React Native or every advanced rendering, compiler, and server API. Less common details belong in the linked official documentation.

## How to study

1. Follow the numbered chapters in order. Later topics build on earlier ideas.
2. Run the examples in your own project and change them to see what happens.
3. Complete the small practice task in each chapter.
4. Use the official references when you need details beyond the common workflow.

A completed chapter should explain one practical idea, show a working example, cover the mistakes a learner is likely to make, and give a small exercise. Keep explanations focused instead of repeating the same concept across multiple files.

Accessibility is part of normal UI work, so examples should use semantic HTML, labels, keyboard-friendly controls, and clear status messages throughout. Chapter 013 collects the core accessibility habits in one place.

## Roadmap

### 1. React foundations

| No. | Topic |
| ---: | --- |
| 001 | [Project setup, JSX, and first render](notes/001-project-setup-jsx-and-first-render.md) |

### 2. Build and interact with UI

| No. | Topic |
| ---: | --- |
| 002 | [Components, props, and composition](notes/002-components-props-and-composition.md) |
| 003 | [Conditional rendering, lists, and keys](notes/003-conditional-rendering-lists-and-keys.md) |
| 004 | [Events and user interactions](notes/004-events-and-user-interactions.md) |
| 005 | [Forms, validation, and file uploads](notes/005-forms-and-validation.md) |

### 3. State and browser interaction

| No. | Topic |
| ---: | --- |
| 006 | [State and immutable updates](notes/006-state-and-immutable-updates.md) |
| 007 | [Sharing state, reducers, and context](notes/007-sharing-state-reducers-and-context.md) |
| 008 | [Refs, the DOM, and focus](notes/008-refs-dom-and-focus.md) |
| 009 | [Effects and custom Hooks](notes/009-effects-and-custom-hooks.md) |

### 4. Common application features

| No. | Topic |
| ---: | --- |
| 010 | [Fetching data and handling async UI states](notes/010-fetching-data-and-async-ui.md) |
| 011 | [Routing and URL state](notes/011-routing-and-url-state.md) |
| 012 | [Styling and responsive layouts](notes/012-styling-and-responsive-layouts.md) |
| 013 | [Accessibility for React interfaces](notes/013-accessibility-for-react-interfaces.md) |

### 5. Everyday development tools

| No. | Topic |
| ---: | --- |
| 014 | [TypeScript with React](notes/014-typescript-with-react.md) |
| 015 | [Testing components and user flows](notes/015-testing-components-and-user-flows.md) |
| 016 | [Debugging with React DevTools](notes/016-debugging-with-react-devtools.md) |
| 017 | [Performance and when to optimize](notes/017-performance-and-when-to-optimize.md) |

### 6. Organize and ship an application

| No. | Topic |
| ---: | --- |
| 018 | [Project structure and React frameworks](notes/018-project-structure-and-react-frameworks.md) |
| 019 | [Security and untrusted data](notes/019-security-and-untrusted-data.md) |
| 020 | [Production build, error handling, and deployment](notes/020-production-build-and-deployment.md) |
| 021 | [Build and ship a React app](notes/021-build-and-ship-a-react-app.md) |

Chapter 014 is optional for learners who are not using TypeScript. Chapter 017 teaches how to measure and fix real performance problems, not how to add memoization everywhere. Framework and server-rendering details in chapter 018 are an overview; they are not prerequisites for learning core React.

## Official references

- [React Quick Start](https://react.dev/learn)
- [React Installation and setup options](https://react.dev/learn/installation)
- [Creating a React app](https://react.dev/learn/creating-a-react-app)
- [Adding interactivity](https://react.dev/learn/adding-interactivity)
- [Managing state](https://react.dev/learn/managing-state)
- [Escape hatches: refs and Effects](https://react.dev/learn/escape-hatches)
- [Vite Getting Started](https://vite.dev/guide/)
- [React API Reference](https://react.dev/reference/react)
- [React DOM API Reference](https://react.dev/reference/react-dom)
