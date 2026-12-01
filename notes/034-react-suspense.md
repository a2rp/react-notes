# 034 - React Suspense

**Course section:** Rendering and interface structure<br>
**Prerequisites:** JSX, function components, JavaScript modules, and conditional rendering. See [JavaScript modules in React](013-javascript-modules-in-react.md), [conditional rendering in React](019-conditional-rendering-in-react.md), and [React components](020-react-components.md).<br>
**Core idea:** A Suspense boundary displays a fallback while a child is waiting for a resource that React knows how to suspend for. A lazy component is a common example: its code is loaded only when the component is first rendered.

<hr>

<a href="033-react-portals.md"><img align="left" src="nav/previous-react-portals.svg" alt="&#8592; Previous: React portals"></a>
<a href="035-styling-react-components-with-css.md"><img align="right" src="nav/next-react-styling.svg" alt="Next: React styling &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

An application does not need to load every screen's code at startup. A report, settings panel, or editor can be loaded when a person first opens it. React's `lazy` function lets a component come from a separate JavaScript module, and `<Suspense>` gives React a place to show a useful fallback while that module is loading. In this chapter, a workshop page keeps its heading and button visible while its report component loads.

---

## What you will learn

- Explain what a Suspense boundary does when a child is not ready to render.
- Load a component on demand with `lazy` and a dynamic `import()`.
- Choose a useful fallback and place the boundary around only the content that needs it.
- Understand why the lazy component needs a default export in the simplest setup.
- Distinguish lazy code loading from data requests made in an effect or event handler.
- Recognize where error handling belongs when a lazy import fails.

---

## Suspense in everyday terms

React normally renders a component when its code and required inputs are ready. Sometimes a child has to wait. A Suspense-enabled child can signal that it is not ready yet. The closest parent `<Suspense>` boundary then renders its `fallback` in place of the boundary's children. When the child is ready, React renders the child content.

```jsx
<Suspense fallback={<p role="status">Loading report...</p>}>
  <WorkshopReport />
</Suspense>
```

The fallback is ordinary React content. It can be a short message, a skeleton, or a small spinner with accessible text. The boundary does not create a request or decide what should load. It marks where React can display a temporary UI when a child suspends.

If several children are inside one boundary and one of them suspends, React replaces the boundary's child area with that boundary's fallback. Keep content that should remain visible, such as a page title or navigation, outside the boundary. A smaller boundary gives a more focused loading state.

---

## Load a component only when it is needed

`lazy` accepts a function that returns a promise for a module. A dynamic `import()` returns that promise. The browser and build tool can then load the module when React first tries to render the lazy component.

```jsx
import { lazy } from "react";

const WorkshopReport = lazy(() => import("./WorkshopReport.jsx"));
```

Declare the lazy component at the top level of the module, outside other components. React can then keep the component identity stable between renders. Declaring it inside `App` creates a new component type whenever `App` runs and can reset the lazy component's state.

In this basic form, the imported module must provide its React component as the default export. The lazy import is deferred until the component is first rendered, and React caches the loaded module and its promise. After the code has loaded, opening the component again usually does not need another download.

---

## Build the workshop report example

This example uses a Vite React project. Keep the following files in `src/`.

### `src/App.jsx`

```jsx
import { lazy, Suspense, useState } from "react";

const WorkshopReport = lazy(() => import("./WorkshopReport.jsx"));

export default function App() {
  const [showReport, setShowReport] = useState(false);

  function toggleReport() {
    setShowReport((isVisible) => !isVisible);
  }

  return (
    <main>
      <h1>Workshop dashboard</h1>
      <p>Open the report when you need the detailed session results.</p>

      <button type="button" onClick={toggleReport}>
        {showReport ? "Hide report" : "Open report"}
      </button>

      {showReport && (
        <Suspense fallback={<p role="status">Loading the workshop report...</p>}>
          <WorkshopReport />
        </Suspense>
      )}
    </main>
  );
}
```

### `src/WorkshopReport.jsx`

```jsx
import { useState } from "react";

const sessions = [
  { id: "intro", title: "React foundations", attendees: 18 },
  { id: "forms", title: "Forms in practice", attendees: 12 },
  { id: "testing", title: "Testing components", attendees: 9 },
];

export default function WorkshopReport() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <section aria-labelledby="report-title">
      <h2 id="report-title">Workshop report</h2>
      <p>{sessions.length} sessions are available.</p>

      <button
        type="button"
        aria-expanded={showDetails}
        aria-controls="session-list"
        onClick={() => setShowDetails((isVisible) => !isVisible)}
      >
        {showDetails ? "Hide sessions" : "Show sessions"}
      </button>

      <ul id="session-list" hidden={!showDetails}>
        {sessions.map((session) => (
          <li key={session.id}>
            {session.title}: {session.attendees} attendees
          </li>
        ))}
      </ul>
    </section>
  );
}
```

The report module is not imported as a normal static import. `lazy` and `Suspense` come from React, while `import("./WorkshopReport.jsx")` asks the module system to load the report file. React renders the fallback if the report is still loading when it is first opened.

The page heading, description, and open button sit outside the boundary, so they remain on screen. Only the report area is replaced by the loading message. After it appears, use its button to show or hide the session list. The state in `WorkshopReport` is ordinary component state.

On a fast development server the module may load so quickly that the fallback is difficult to notice. That is normal. The fallback is temporary UI for the period when the child is not ready, not an animation that must remain visible for a minimum time. Do not add an artificial timeout to the component just to make the message stay on screen.

---

## What happens when the component loads

1. `showReport` starts as `false`, so React does not render `WorkshopReport` yet.
2. Clicking the button sets `showReport` to `true`.
3. React tries to render `WorkshopReport` and calls the loader supplied to `lazy` the first time.
4. The dynamic import starts loading the module. If it is not ready, the nearest Suspense boundary shows its fallback.
5. When the module is ready, its default export becomes the component and React renders the report.
6. The loaded module is cached, so closing and reopening the report usually renders it without loading that module again.

The fallback is not evidence that a component has failed. It means a Suspense-aware child is temporarily not ready. A failed import is a separate error state and needs error handling.

---

## Choose a useful boundary

Place a boundary close to the part of the screen that can wait. In this example the report loads independently, while the page frame stays usable. A boundary around the entire application could hide the header and other useful content just because one small panel is loading.

Boundaries can be nested. A larger boundary can provide a page-level fallback, and a closer boundary can provide a focused fallback for one panel. Start with the smallest area that makes sense to replace while it waits. Add nested boundaries when different parts of the screen should become available independently.

### When a named export is used

The simplest lazy import expects the module's default export. If a module intentionally exports the component by name, adapt the import promise to return an object with a `default` property:

```jsx
const WorkshopReport = lazy(() =>
  import("./WorkshopReport.jsx").then((module) => ({
    default: module.WorkshopReport,
  })),
);
```

For a beginner project, a default export is usually easier to read. If a lazy component never appears, confirm the path and check that the module exports the component in the form the loader expects.

---

## Suspense is not a general loading-state tool

Suspense only responds to work that integrates with Suspense. Lazy component code is a supported, built-in example. A normal `fetch()` started inside `useEffect` or a click handler does not automatically activate a Suspense boundary.

For example, this complete component manages an ordinary request with explicit state. It expects the endpoint to return an array of objects with `id` and `title` fields:

```jsx
import { useEffect, useState } from "react";

function SessionList() {
  const [sessions, setSessions] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadSessions() {
      try {
        const response = await fetch("/api/sessions", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("The sessions could not be loaded.");
        }

        const result = await response.json();
        setSessions(result);
        setStatus("success");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    loadSessions();
    return () => controller.abort();
  }, []);

  if (status === "loading") {
    return <p role="status">Loading sessions...</p>;
  }

  if (status === "error") {
    return <p role="alert">Sessions could not be loaded. Try again later.</p>;
  }

  if (sessions.length === 0) {
    return <p>No sessions are available.</p>;
  }

  return (
    <ul>
      {sessions.map((session) => (
        <li key={session.id}>{session.title}</li>
      ))}
    </ul>
  );
}
```

Here `status` is managed by the component. Render a message based on that state. Do not expect `<Suspense>` to notice the request started in the effect. Some frameworks and data libraries provide Suspense-aware data loading, but their setup and behavior are specific to those tools. This example uses only React's built-in lazy component loading.

---

## Handle loading errors separately

The Suspense fallback is for waiting. If downloading or evaluating a lazy module fails, the lazy import rejects and React reports the error to an Error Boundary above the component. Suspense is not an Error Boundary and does not turn a failed request into a useful error message.

In a production feature, place an Error Boundary around the lazy area as appropriate and show a useful failure message with a recovery action. For a chunk loading error, reloading the page may be the simplest recovery. Keep the loading fallback and error UI conceptually separate:

- **Loading:** the module has not finished loading yet. Suspense can show its fallback.
- **Error:** the module could not be loaded. An Error Boundary handles the render error.
- **Empty or missing data:** the module loaded, but the feature has no content to show. The component should render a useful empty state.

This distinction keeps a spinner from being mistaken for success and avoids leaving a failed feature with a loading message forever.

---

## Common mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Calling `lazy()` inside a component | Each render can create a new component identity and reset its state. | Declare the lazy component once at the top level of the module. |
| Rendering a lazy component without a Suspense ancestor | React has no boundary at which to show the waiting UI. | Put the component under a boundary with a clear fallback. |
| Expecting an effect-based `fetch()` to trigger the fallback | Ordinary effects do not suspend the component while they wait. | Use explicit loading state, or use a Suspense-aware data tool deliberately. |
| Putting the entire page inside a narrow feature boundary | The boundary may replace more content than intended. | Keep the page frame outside and wrap only the region that waits. |
| Treating a rejected import as a loading state | Suspense handles waiting, while an import failure is an error. | Add an Error Boundary for errors and keep the fallback for loading. |
| Forgetting the module's default export | The basic lazy loader cannot find the expected component. | Add a default export or adapt a named export in the import promise. |

---

## Practice

1. Add a `HelpPanel.jsx` file with a default-exported component and load it with `lazy`.
2. Add a button that opens the panel only after it is clicked.
3. Put a short `role="status"` fallback around the panel, but leave the main heading outside the boundary.
4. Use the report's own button to show and hide the session list while the report stays mounted. Then close and reopen the report from the page button and observe how unmounting resets the report's local state.
5. Inspect the development tools' Network panel when opening the panel. Check that its code is requested when needed and reused after it has loaded.
6. Add an ordinary effect-based data request to a separate component. Show its loading and error states with component state, and compare that behavior with the lazy module fallback.

Do not add a fixed delay just to force the fallback to appear. A local module can load too quickly to see the temporary state. Focus on placing the boundary and verifying when the module is requested.

---

## Self-check

1. What is the job of a Suspense boundary?
2. Why is the `lazy` declaration placed outside `App`?
3. What does the dynamic import need to provide for the basic example?
4. Which parts of the screen remain visible while the report module loads, and why?
5. Does a `fetch()` inside `useEffect` automatically activate Suspense?
6. Which UI mechanism handles a lazy module import that fails?
7. Why might you not see the fallback message during a quick local test?

**Answers:** The boundary displays its fallback while a supported child is not ready. Declaring `lazy` at module scope keeps a stable component identity between parent renders. The imported module needs to provide a default-exported component for the basic loader. The heading, description, and button stay visible because they are outside the boundary. No, an ordinary effect-based request needs explicit loading and error state unless a Suspense-aware data tool is being used. An Error Boundary handles the import error. A fast local module load can finish before the fallback is noticeable.

---

## Summary

- `lazy(() => import(...))` defers a component module until React first renders that component.
- A lazy module uses a default export in the basic pattern, and the `lazy` call belongs at module scope.
- `<Suspense fallback={...}>` marks the UI area React may replace while a supported child is waiting.
- Keep stable page content outside a boundary when it should remain usable during loading.
- Suspense does not automatically handle requests started in ordinary effects or event handlers.
- Use explicit state for ordinary request loading and errors, and an Error Boundary for a failed lazy import.

You can now defer code for a feature until a person needs it and provide a clear temporary state while it loads. The next chapters will build on React's rendering behavior and introduce more patterns for organizing real application interfaces.

<hr>

<a href="033-react-portals.md"><img align="left" src="nav/previous-react-portals.svg" alt="&#8592; Previous: React portals"></a>
<a href="035-styling-react-components-with-css.md"><img align="right" src="nav/next-react-styling.svg" alt="Next: React styling &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
