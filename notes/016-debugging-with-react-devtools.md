# 016 - Debugging with React DevTools

> **Level:** Beginner - **Section:** Everyday development tools - **Prerequisites:** Chapters 002-015 and basic browser developer tools
>
> **Goal:** Find the cause of a React UI bug by inspecting the component tree, props, state, effects, browser console, and network requests.

## What you will learn

- How React Developer Tools fits alongside the browser's Elements, Console, and Network panels.
- How to inspect a component and trace the props or state behind a visible value.
- How to investigate unexpected renders and effects without treating every render as a bug.
- How to use a short, repeatable debugging workflow for common React problems.
- When the Profiler, breakpoints, or an error boundary can help.

---

## 1. Debug from the symptom to the source

Start with something you can reproduce. Describe what happened, what you expected, and the smallest action that triggers the difference. Then follow the data and event path until you find the first place where the actual value differs from the expected value.

For example:

1. Open the page and repeat the same action, such as submitting a form with an empty email.
2. Note the expected result and the result you actually see.
3. Check the browser Console for errors and warnings.
4. Inspect the React component that displays the affected UI.
5. Trace its props, state, and event handler back to the value's source.
6. Change one cause at a time, then repeat the original steps.

This is more reliable than changing several components at once or adding logs everywhere. A bug that cannot be reproduced consistently is much harder to narrow down, so first make its trigger as repeatable as possible.

---

## 2. Know which developer tool to use

React Developer Tools and the browser's built-in developer tools answer different questions. Use them together.

| Tool | Best for |
| --- | --- |
| React DevTools Components | Finding a React component and inspecting its props, state, context, and Hooks |
| React DevTools Profiler | Finding which React commits or components take time to render |
| Browser Elements | Inspecting actual DOM nodes, computed styles, layout, and accessibility attributes |
| Browser Console | Reading runtime errors, warnings, and temporary diagnostic output |
| Browser Network | Checking requests, response status, payloads, timing, and whether a request happened at all |
| Sources or Debugger | Setting breakpoints and stepping through JavaScript as it runs |

The React tree is not the same as the DOM tree. A React component can return several DOM elements, and a DOM element may be rendered by a component several levels down. If you need to understand the component that owns a piece of UI, begin in the Components panel. If you need to inspect the final HTML or CSS, use Elements.

---

## 3. Open React Developer Tools

Install the React Developer Tools extension for your browser, then open the browser developer tools on your React page. React adds **Components** and **Profiler** panels when it detects a React application.

If the panels do not appear:

1. Confirm that the page is a React app and finished loading.
2. Reload the page after installing or enabling the extension.
3. Open developer tools for the page itself, not a browser settings page or extension page.
4. Check the Console for startup errors that may prevent the app from rendering.
5. For a standalone setup or a browser without an extension, follow the official React DevTools setup instructions.

Do not add a DevTools script to a production site just to debug your local app. Use the browser extension with your local development server in normal development work.

---

## 4. Inspect the component that owns the UI

In the **Components** panel, search for the text shown on screen or browse the component tree. Select the likely component and inspect its values in the side panel.

Check these in order:

1. **Props:** What values did the parent pass in? Are names and types what the component expects?
2. **State:** Does the component hold the current value you expect? Did the event update it?
3. **Context:** Is a provider supplying the expected value to this part of the tree?
4. **Hooks:** Are values from `useState`, `useReducer`, or other Hooks changing as expected?
5. **Rendered output:** Does the component's data explain the text or elements visible in the page?

If a product card shows the wrong title, select the product card component and inspect its `product` prop. If the prop is already wrong, trace upward to the component that created it or the request that loaded it. If the prop is correct but the screen is wrong, inspect the card's render conditions and formatting.

DevTools can expose or temporarily edit values while you inspect the page. Treat that as a debugging aid. Make the real fix in your source code, and reload or repeat the interaction to verify that the application itself now produces the right value.

---

## 5. Trace a value through props and state

When a value is wrong, locate the first boundary where it becomes wrong:

~~~text
User action -> event handler -> state update -> props -> rendered UI
~~~

For a value loaded from a server, the path may look like this:

~~~text
Network response -> parsed data -> component state -> child props -> rendered UI
~~~

At each step ask:

- Is this the value I expected?
- Which component or function created it?
- Is the update immutable, so React can observe the change?
- Is this value derived from the latest props and state?
- Does the loading, empty, or error state explain what I see?

Use the component tree to follow a child prop back to its parent. Then follow the parent's prop or state to the next owner. This often reveals the source faster than reading every file in the app.

If an object appears unchanged after an update, check whether code mutated it in place. Prefer creating a new object or array when updating state:

~~~jsx
setUser((currentUser) => ({
  ...currentUser,
  name: "Sam",
}));
~~~

Avoid fixing the displayed value by directly changing state in DevTools or by mutating a prop. Update the source of truth using the normal event and state flow from earlier chapters.

---

## 6. Use Console output carefully

The Console is useful for a quick check at a boundary, such as the value received by a handler or the shape of a server response. Keep diagnostic output narrow and remove temporary logs once you understand the problem.

~~~jsx
function handleSubmit(event) {
  event.preventDefault();
  console.log("Submitting email:", email);
  // Continue with the submit action.
}
~~~

For a list of plain objects, `console.table(items)` can make fields easier to compare. If you need to pause at a particular line and inspect local variables, use a breakpoint in the Sources panel. A temporary `debugger;` statement also pauses execution when developer tools are open, but remove it before committing.

Useful habits:

- Log at a specific boundary instead of printing the same value on every render.
- Prefer a small snapshot of the fields you need over a large nested object.
- Remember that browser consoles may display objects by reference, so an object can look different later than it did when logged. Log the specific fields or make a snapshot when timing matters.
- Never log passwords, access tokens, private user data, or other secrets.
- Remove debugging statements before committing unless they are intentional application behavior.

An error message often includes the file and line where the failure was detected. Start there, then read the surrounding code and the component stack. The first visible failure can be downstream from the original incorrect value, so trace that value to where it entered the component.

---

## 7. Understand renders before trying to stop them

A function component runs again when React needs to render it. Common reasons include its own state changing, a parent rendering, a prop changing, a context value changing, or an external store notifying subscribers. A render does not always mean the browser visibly changed, and an extra render by itself is not proof of a performance problem.

When you see a component render, ask:

1. Is the displayed result incorrect, slow, or both?
2. Which state, props, or context values changed?
3. Is the component doing expensive work or rendering a very large subtree?
4. Can I measure a user-visible delay before changing the code?

In development, `<StrictMode>` intentionally runs some rendering logic an extra time to help reveal impure rendering. It also runs an extra Effect setup and cleanup cycle to expose missing cleanup. These development checks do not mean production will execute the same extra cycle. Fix code that depends on rendering or Effects happening exactly once; do not remove Strict Mode just to hide a symptom.

If a render appears to cause duplicate requests, check the Effect's dependencies and cleanup, and confirm that the request setup and cleanup behave correctly. Also check whether the request is triggered in an Effect when it belongs in an event handler. Do not silence the symptom by disabling Strict Mode without understanding its cause.

---

## 8. Debug an Effect that repeats

An Effect can run after a commit when one of its dependencies changes. React compares dependencies with `Object.is`. A newly created object or function can therefore cause an Effect to run again even if its contents look the same.

When an Effect repeats unexpectedly:

1. Inspect the dependency array and list each reactive value used by the Effect.
2. Identify which dependency changes between runs.
3. Check whether an object or function is recreated on every render.
4. Confirm that setup has a matching cleanup for subscriptions, timers, listeners, and connections.
5. Ask whether the work needs an Effect at all. Values derived from props or state can often be calculated during render.

~~~jsx
useEffect(() => {
  const connection = createConnection(serverUrl, roomId);
  connection.connect();

  return () => {
    connection.disconnect();
  };
}, [serverUrl, roomId]);
~~~

For an Effect that connects to an external system, the cleanup disconnects the old connection before React sets up the connection for new dependencies and when the component is removed. If development Strict Mode reveals a setup-cleanup-setup sequence, the cleanup should leave the system ready for setup to run again.

Do not fix an Effect loop by omitting a real dependency or suppressing the Hooks linter. First identify why the dependency changes or why the Effect is updating the state it depends on. See chapter 010 for the everyday rules for Effects.

---

## 9. Debug data requests with the Network panel

When a page displays missing or stale server data, inspect the request as well as the React component:

1. Open the **Network** panel and filter to Fetch/XHR requests.
2. Repeat the action that should load or update data.
3. Check whether a request was sent and whether it used the expected URL and method.
4. Check the response status, response body, and timing.
5. Compare the response shape with the value stored in React state.
6. Check how the UI represents loading, empty, success, and error states.

A successful HTTP status does not guarantee that the response has the shape your component expects. A failed request may be a server, network, authentication, or URL issue rather than a rendering issue. Use the Network panel to separate those cases before changing JSX.

If results appear out of order, check whether an older request can finish after a newer one and overwrite its result. Use the cleanup or cancellation pattern appropriate to the request, and verify the behavior by changing the input quickly while watching the Network panel.

---

## 10. Diagnose common symptoms

| Symptom | What to inspect first |
| --- | --- |
| Blank page or missing section | Console error, component stack, conditional rendering, and the data passed to the component |
| Text or values are wrong | Component props and state, data transformation, and the server response if applicable |
| Button appears to do nothing | Whether the correct element has the handler, whether the handler runs, and whether it updates the state that controls the UI |
| Input cannot be typed into | Whether a `value` prop is paired with an `onChange` that updates it |
| UI shows stale data | State update, changed props, request response, and whether an older request overwrites a newer one |
| Effect or request repeats | Effect dependencies, newly created objects or functions, cleanup, Strict Mode, and whether an Effect is needed |
| State resets unexpectedly | Whether the component's type, position, or `key` changed and caused React to treat it as a different component |
| Layout looks wrong | Browser Elements panel, computed CSS, box model, and responsive viewport size |
| Only one user sees a failure | User-specific data, permissions, input, browser state, and the exact reproduction steps |
| App works locally but fails after deploy | Build output, asset paths, environment variables, server logs, and Network response status |

For a blank page, read the first meaningful error in the Console before chasing later errors. One failure can trigger several follow-on messages.

---

## 11. Use Profiler when performance is the problem

Open the **Profiler** panel only after you can describe a real slowdown, such as typing that feels delayed or a screen that takes too long to update. Start recording, repeat the slow interaction once or twice, and stop recording.

Use the profile to:

1. Find the commit that corresponds to the slow action.
2. Identify the component subtree that took the most time.
3. Check which components rendered during that commit and what work was expensive.
4. Make one targeted change, such as reducing repeated work or splitting an unnecessarily large component.
5. Record the same interaction again to compare the result.

Do not optimize just because a component rendered. Measure the cost and the user impact first. React DevTools Profiler is for interactive investigation. React's `<Profiler>` API is available when you need programmatic timing for a particular subtree. Chapter 017 covers performance measurement and optimization in more detail.

---

## 12. Know when an error boundary helps

An error boundary can show fallback UI when a descendant throws while React is rendering. It can keep one failed part of a screen from replacing the entire interface. In current React, error boundaries are implemented with class components or supplied by a framework or library.

An error boundary is not a general replacement for error handling. It does not catch errors from event handlers, most asynchronous callbacks such as a timer, server-side rendering, or errors thrown by the boundary itself. Handle those at their source with normal `try`/`catch`, promise rejection handling, or framework-specific error handling as appropriate.

During debugging, use the Console stack and React component stack to find the throwing component. Add an error boundary when the product needs a sensible recovery UI, not merely to conceal a bug during development.

---

## 13. A practical debugging example

Suppose a filtered list stays empty after entering a search term. Work through the path rather than rewriting the list:

1. Reproduce it with one known item and one search term that should match.
2. Check the Console for an exception in the input handler or list render.
3. Select the list component in Components and inspect its `items` prop and `query` state.
4. If `query` does not change, inspect the input's `value`, `onChange`, and state setter.
5. If `query` changes but `items` is empty, inspect the filter logic and the actual item field names.
6. If the list data comes from the server, inspect the response in Network and compare its shape with the component's expected shape.
7. Fix the first incorrect step, then repeat the same search.

This method separates an input problem, a state problem, a filtering problem, and a request problem. Each one has a different source, even though all can look like an empty list.

---

## 14. Before you finish debugging

- Repeat the original steps and confirm the expected result now appears.
- Check the nearby loading, empty, error, and boundary cases.
- Remove temporary logs, `debugger` statements, and accidental DevTools edits.
- Confirm there are no new Console errors or warnings.
- Run the relevant tests from chapter 015 when the fix changes tested behavior.
- Describe the cause and the user-visible fix in the commit or pull request.

---

## Quick check

1. Which panel should you use to inspect React state, and which should you use to inspect computed CSS?
2. What are common reasons a function component renders again?
3. Why can Strict Mode show an Effect setup and cleanup more than once during development?
4. What should you inspect if a UI value is stale after a request?
5. When should you use the Profiler?

**Answers:** Use React DevTools Components for React state and the browser Elements panel for computed CSS. State, props, context, parent renders, and subscriptions can trigger rendering. Strict Mode adds development checks that reveal missing cleanup and impure rendering. Inspect the Network response, component state, and request ordering. Use the Profiler to measure a reproducible, user-visible performance problem before optimizing.

---

## Key points

- Reproduce the bug and trace the value from its source to the rendered UI.
- Use React DevTools for component data and browser tools for DOM, CSS, requests, and JavaScript execution.
- A render is not automatically a visible update or a performance problem.
- Strict Mode's extra development checks are useful signals. Fix the underlying issue instead of hiding the checks.
- Inspect Effect dependencies and cleanup before changing an Effect that repeats.
- Use the Profiler to measure slow work and compare a targeted change.
- Remove temporary diagnostics and protect sensitive values from logs.

---

## Official references

- [React Developer Tools](https://react.dev/learn/react-developer-tools)
- [React Strict Mode](https://react.dev/reference/react/StrictMode)
- [React useEffect](https://react.dev/reference/react/useEffect)
- [React Profiler](https://react.dev/reference/react/Profiler)
- [Catching rendering errors with an error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)
