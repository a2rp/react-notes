# 012 - Strict Mode and Development Checks

> **Level:** Beginner to intermediate - **Stage:** Foundations - **Prerequisites:** Topics 007-011
>
> **Core idea:** `<StrictMode>` enables extra development checks for the React tree inside it. React deliberately re-runs code that should be pure and performs an extra setup, cleanup, and setup cycle for Effects and callback refs. Treat these checks as a way to expose bugs, then make the code safe to repeat.

## Learning objectives

By the end of this chapter, you should be able to:

- Enable Strict Mode around an entire app or a selected subtree.
- Name the extra development checks Strict Mode performs in current React.
- Keep component rendering and other render-phase functions pure.
- Write Effects whose cleanup fully reverses their setup.
- Write callback refs that remove the resources they register.
- Explain why extra development logs or requests are not automatically production behavior.
- Diagnose a Strict Mode warning without hiding it using a ref or by disabling the checks.
- Recognize the scope limitation when Strict Mode wraps only part of an app.

---

## Prerequisites

Read topics 007-011 first. You should understand components, JSX, props, state, roots, and the distinction between rendering and responding to an event.

This chapter introduces the development checks rather than teaching every underlying concept. Topic 021 covers pure rendering. Topics 049-054 cover Hooks, Effects, dependencies, and cleanup in more depth. Topic 147 covers the broader Rules of React. Topic 148 explains how to test React updates with `act`.

---

## Theory notes

### What Strict Mode is

`StrictMode` is a component exported by `react`. It marks a subtree for additional development-only checks:

~~~jsx
import { StrictMode } from 'react';

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
~~~

It accepts no props and does not render an HTML wrapper. It is a development tool, not a production optimization, error boundary, or security setting. You can place it around the whole app or around a subtree while migrating an older application.

Current React documents these checks:

| Check | What React repeats or reports | Bug it helps reveal |
| --- | --- | --- |
| Render purity | Calls functions that should be pure an extra time in development | Mutating props, state, or external data during rendering |
| Effect cleanup | Runs an extra Effect setup and cleanup cycle on initial mount | Leaked subscriptions, connections, timers, or stale async work |
| Callback ref cleanup | Runs an extra callback ref setup and cleanup cycle | DOM node registries or other ref-managed resources that are never removed |
| Deprecated API checks | Warns about certain deprecated React APIs used by descendants | Old lifecycle patterns that can conflict with modern React behavior |

These checks are development-only. The extra calls do not run in the production build. The checks help expose defects in code that can still affect production when a component actually re-renders, remounts, changes dependencies, or unmounts.

### Enable Strict Mode for the whole app

For a new app, wrapping the root component is the simplest setup:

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

The Strict Mode boundary wraps the React tree. It does not wrap `createRoot`, and it does not add a DOM node. The components inside `App` are checked, including descendants many levels down.

If a framework creates the root, use the framework's documented setting for Strict Mode. Do not create a second root only to add the boundary.

### Strict Mode can cover part of an app

During a migration, place the boundary around the part of the UI you want to check:

~~~jsx
import { StrictMode } from 'react';

function App() {
  return (
    <>
      <LegacyHeader />
      <StrictMode>
        <NewDashboard />
      </StrictMode>
      <LegacyFooter />
    </>
  );
}
~~~

The boundary affects its descendants, not its siblings. Strict Mode cannot be turned off by a nested component after an ancestor has enabled it. If a legacy subtree cannot yet pass the checks, move the boundary to a smaller root-level section temporarily, then expand it as the issues are fixed.

There is an important subtree caveat: when Strict Mode is not enabled at the application root, React does not perform the extra initial Effect replay for a nested boundary. Replaying child Effects without replaying parent Effects could produce an order that cannot happen in production. Other development checks still apply to the nested subtree according to the current React behavior.

### Check 1: render-phase code must be pure

React treats rendering as a calculation. Given the same props, state, and context, a component should return the same JSX without changing values outside that calculation. Strict Mode calls some functions that should be pure an extra time in development and ignores one of the results.

The extra render is not an extra user event. React does not intentionally call event handlers twice as part of this purity check. Functions commonly checked include:

- The component function body, excluding code inside event handlers.
- Initializer functions passed to `useState`.
- Updater functions passed to a state setter.
- Reducer functions passed to `useReducer`.
- Calculation functions passed to `useMemo`.
- Several render-phase methods in class components.

The exact list depends on the React version. The shared rule is that a function expected to be pure must not mutate external data or perform one-time work merely because React called it.

#### Do not mutate props or shared values during render

This component changes the array it received from its parent:

~~~jsx
function StoryList({ stories }) {
  stories.push({ id: 'create', title: 'Create a story' });

  return (
    <ul>
      {stories.map(story => (
        <li key={story.id}>{story.title}</li>
      ))}
    </ul>
  );
}
~~~

Each render adds another item to the same array. Strict Mode makes the bug visible sooner, but the mutation is unsafe even without Strict Mode. A later re-render, another component using the array, or a parent update can expose the same defect.

Create a new array instead:

~~~jsx
function StoryList({ stories }) {
  const visibleStories = [
    ...stories,
    { id: 'create', title: 'Create a story' }
  ];

  return (
    <ul>
      {visibleStories.map(story => (
        <li key={story.id}>{story.title}</li>
      ))}
    </ul>
  );
}
~~~

The input remains unchanged. The same principle applies to objects, state snapshots, module-level arrays, and values returned from a store. Compute a new value during render, or perform an intentional state update through React rather than mutating an existing input.

#### Keep side effects out of rendering

Do not start a timer, open a connection, modify the DOM, or send a request directly in the component body. React may call the render function more than once or abandon a render before it commits.

Put work caused by a user action in the event handler. Put synchronization with an external system in an Effect with appropriate dependencies and cleanup. Some derived values can be calculated directly during render and do not need an Effect. Topics 052-054 explain this distinction in detail.

### Check 2: Effects need a complete cleanup

An Effect synchronizes a component with something outside React, such as a connection, timer, browser API, or third-party widget. Its setup may acquire a resource. Its cleanup should release that resource or undo the setup.

In development, Strict Mode performs an extra initial sequence:

1. Run the Effect setup.
2. Run the cleanup returned by that setup.
3. Run the setup again for the active component.

The desired behavior is that a user cannot tell the difference between one setup and the setup, cleanup, setup sequence. React is checking whether the Effect can safely start, stop, and start again.

~~~jsx
import { useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();

    return () => {
      connection.disconnect();
    };
  }, [roomId]);

  return <h1>Chat room: {roomId}</h1>;
}
~~~

For each setup, the cleanup closes the connection created by that same setup. On a dependency change, React also runs the previous cleanup before starting the next setup. This prevents old connections from lingering when the room changes.

An Effect without cleanup can leak resources:

~~~jsx
useEffect(() => {
  const connection = createConnection(roomId);
  connection.connect();
}, [roomId]);
~~~

The extra development setup makes the missing disconnect visible. Do not add a ref that prevents the second setup from running. That hides the symptom but leaves real unmounts and dependency changes without cleanup.

#### Match cleanup to the setup

| Effect setup | Appropriate cleanup |
| --- | --- |
| `addEventListener` | `removeEventListener` with the same target, event, and handler |
| `setInterval` or `setTimeout` | `clearInterval` or `clearTimeout` |
| Subscribe to a store or emitter | Unsubscribe using the returned function or matching API |
| Open a connection | Disconnect or close that exact connection |
| Start an animation | Cancel it or restore the initial state |
| Create a third-party widget | Destroy or detach that instance |
| Start a request | Abort it when supported or ignore its result after cleanup |

Not every Effect requires cleanup. An Effect that synchronizes an idempotent value, such as setting a widget's zoom to a value, may not acquire anything. The cleanup should undo a real resource or external state that must not persist after that Effect is replaced or removed.

#### Handle asynchronous work without a run-once guard

If a fetch is tied to the current component inputs, cleanup can abort it or prevent an obsolete result from updating state. Here is one illustrative pattern:

~~~jsx
import { useEffect, useState } from 'react';

function Profile({ userId }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);

    async function loadProfile() {
      try {
        const response = await fetch(`/api/users/${userId}`, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }

        const result = await response.json();
        if (!controller.signal.aborted) {
          setProfile(result);
        }
      } catch (error) {
        if (!controller.signal.aborted && error.name !== 'AbortError') {
          setError(error);
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, [userId]);

  if (error) {
    return <p role="alert">The profile could not be loaded.</p>;
  }

  return <ProfileView profile={profile} />;
}
~~~

In development, the first request may be aborted when Strict Mode performs cleanup, then a second request is started. The browser's Network panel can therefore show more than one request. The important property is that an obsolete request cannot keep affecting the current UI. In production, the development-only extra cycle is absent.

For data loading, a framework or query library may provide a better caching and deduplication strategy. Strict Mode's job is to expose unsafe lifecycle assumptions, not to provide request caching.

#### Do not use a ref to force an Effect to run once

This pattern suppresses the extra setup but does not release a resource:

~~~jsx
const didConnect = useRef(false);

useEffect(() => {
  if (didConnect.current) {
    return;
  }

  didConnect.current = true;
  const connection = createConnection(roomId);
  connection.connect();
}, [roomId]);
~~~

The connection can remain open when the component is removed, and a changed `roomId` will not reconnect correctly. A ref is appropriate for values that should persist without causing a render, but it should not be used to disable a lifecycle check. Fix the setup and cleanup pair instead.

If code records analytics, distinguish a development diagnostic from a production user event. User-triggered analytics usually belongs with the event that occurred. Page-view or impression analytics may need environment-aware handling or deduplication. Do not accidentally send irreversible external operations from a render calculation that React may repeat.

### Check 3: callback refs need cleanup

A callback ref receives a DOM node when React attaches it. Some callback refs also register the node in a map, set, or third-party registry. If the callback adds something to an external collection, it must remove that same item when React detaches the ref.

React 19 supports returning a cleanup function from a callback ref:

~~~jsx
import { useCallback } from 'react';

function ListItem({ id, nodeRegistry, children }) {
  const registerNode = useCallback(node => {
    if (!node) {
      return;
    }

    nodeRegistry.set(id, node);

    return () => {
      nodeRegistry.delete(id);
    };
  }, [id, nodeRegistry]);

  return <li ref={registerNode}>{children}</li>;
}
~~~

Strict Mode stress-tests callback refs with an extra setup and cleanup. After the cycle, the registry should contain one current node, not duplicate records. `useCallback` keeps the callback identity stable while its dependencies are unchanged. Without a stable identity, a new inline callback on each render is itself treated as an old ref detaching and a new ref attaching.

For React versions before callback-ref cleanup functions were supported, use the callback's `null` case to remove the registration:

~~~jsx
const registerNode = useCallback(node => {
  if (node) {
    nodeRegistry.set(id, node);
  } else {
    nodeRegistry.delete(id);
  }
}, [id, nodeRegistry]);
~~~

Check the installed React version and type definitions before choosing the callback-ref cleanup form. A simple object ref created by `useRef` does not run a user callback; this specific Strict Mode check is about callback refs.

### Check 4: deprecated API warnings

Strict Mode can warn when the checked tree uses deprecated React APIs. The current Strict Mode reference specifically calls out `UNSAFE_` class lifecycle methods such as `UNSAFE_componentWillMount`. The exact warnings can vary by React version.

Treat a warning as a request to inspect the component and its dependencies. Prefer current APIs and supported lifecycle patterns. If the warning comes from a dependency, check whether a maintained version is available and consult that package's compatibility guidance. Moving the boundary can help during a staged migration, but suppressing the warning does not upgrade the dependency.

Strict Mode does not turn every warning into an error and does not guarantee that a program has no bugs. Use it with linting, tests, and careful design.

### Strict Mode behavior in development and production

The extra render, Effect cycle, callback-ref cycle, and deprecation checks are development behaviors. They should not be used as an application contract. Do not write logic such as "if this is the second render, do X" or rely on development render counts.

In production, React follows the normal rendering and Effect lifecycle for the app. The defect that Strict Mode exposed can still affect production under real conditions, such as a user navigating away, a dependency changing, a component being removed, or a state update causing a render.

Development tooling may also refresh components after file edits. Fast Refresh can cause Effects to run again while iterating. Make Effects safe to repeat rather than relying on a particular development log count.

### What Strict Mode does not do

- It does not add a DOM element or alter the HTML semantics of your components.
- It does not run in production to double every render or request.
- It does not intentionally call user event handlers twice as part of the render-purity check.
- It does not automatically fix an impure component, a missing cleanup, or a deprecated dependency.
- It does not replace an Error Boundary, a test suite, or a type checker.
- It does not mean JavaScript's `'use strict'` directive. They have different purposes.
- It does not accept a prop for turning individual checks on or off.

---

## Example walkthrough

### Make a render calculation safe to repeat

~~~jsx
function TodoList({ todos }) {
  const visibleTodos = todos.filter(todo => !todo.archived);

  return (
    <ul>
      {visibleTodos.map(todo => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  );
}
~~~

1. The component derives a new array with `filter` and does not change `todos`.
2. Given the same props, it produces the same output.
3. React can call the function again in development without adding duplicate items or changing shared state.
4. The stable `todo.id` keys identify list items if the list changes.

### Verify an Effect's lifecycle

~~~jsx
useEffect(() => {
  const subscription = store.subscribe(handleChange);

  return () => {
    subscription.unsubscribe();
  };
}, [store]);
~~~

On the initial development check, React subscribes, immediately unsubscribes, then subscribes again. At the end of the check there is one active subscription. When `store` changes, React unsubscribes from the previous store before subscribing to the new one. When the component is removed, it unsubscribes from the current store.

If the subscription count grows after the extra cycle, the cleanup is missing, uses a different subscription handle, or removes a different listener than setup added.

### Diagnose repeated logs

~~~jsx
function Counter({ count }) {
  console.log('Rendering counter', count);
  return <p>{count}</p>;
}
~~~

Seeing the render log an extra time in development can be expected under Strict Mode. The log should not be used to infer how many times the user interacted. If rendering changes an external value, fix that mutation. If a handler appears to run twice, inspect the event wiring and application code because Strict Mode's extra component render is not intended to invoke event handlers twice.

---

## Common mistakes and debugging

### Removing Strict Mode as the first fix

**Problem:** A development warning or repeated log is hidden by removing the boundary.

**Fix:** Identify whether the code mutates data, omits Effect cleanup, or leaves callback-ref registrations behind. Fix the code and keep the checks enabled when possible.

### Assuming React rendered twice in production

**Problem:** Development logs from the Strict Mode probe are treated as production behavior.

**Fix:** The extra checks are development-only. Reproduce production behavior with a production build if runtime frequency matters, while still fixing any lifecycle defect Strict Mode exposed.

### Mutating props to prepare a list

**Problem:** A render pushes, sorts, or modifies an array received through props.

**Fix:** Derive a new array or object, such as with `filter`, `map`, spread syntax, or a copy before sorting.

### Using a ref guard instead of Effect cleanup

**Problem:** A `useRef` flag prevents the second setup but leaves a connection or subscription active after true unmounts.

**Fix:** Return cleanup that reverses the setup. Keep dependencies accurate so changes reconnect or resubscribe correctly.

### Treating a duplicate fetch as proof Strict Mode is broken

**Problem:** The development Network panel shows repeated requests.

**Fix:** Make obsolete work abortable or ignorable. For caching and deduplication, use an appropriate data-loading layer. Do not suppress the check with a ref.

### Forgetting callback-ref cleanup

**Problem:** A map or array of DOM nodes grows after a component mounts or updates.

**Fix:** Remove the same node registration in the callback-ref cleanup. Keep the callback stable when its dependencies have not changed.

### Defining a new callback ref on every render

**Problem:** React detaches the previous ref and attaches a new one because the function identity changed.

**Fix:** For a ref that updates a registry, use `useCallback` with the correct dependencies, or redesign the registry so the inline callback is not needed.

### Expecting nested Strict Mode to replay initial Effects exactly like a root boundary

**Problem:** An Effect does not show an extra initial setup and cleanup when the boundary is only around a subtree.

**Fix:** React avoids an initial Effect replay for a nested-only boundary when it would create an ordering impossible in production. Put Strict Mode at the root to exercise the full initial check.

### Blaming Strict Mode for an event handler firing twice

**Problem:** A click handler or form submission runs twice and the code assumes the extra render called the event.

**Fix:** The purity probe does not intentionally call event handlers twice. Check for duplicate listeners, nested click targets, multiple root trees, or application code that invokes the handler in two places.

### Assuming Strict Mode catches every bug

**Problem:** The app is considered correct because the development console has no Strict Mode warnings.

**Fix:** Strict Mode checks selected behaviors. Use tests, lint rules, accessible markup, and review for other classes of defects.

---

## Q&A review

### 1. What does `<StrictMode>` do?

It enables extra development checks for the components in its subtree to expose impure rendering, missing cleanup, callback-ref leaks, and certain deprecated API usage.

### 2. Does Strict Mode render a wrapper element?

No. It is a React-only boundary and adds no DOM element.

### 3. Is Strict Mode enabled in production?

The extra development checks do not run in production builds.

### 4. Why might a component function run an extra time?

React checks render purity. Given the same inputs, render logic should return the same result without changing external values.

### 5. Does this extra render mean the component's event handler also runs twice?

No. Event handlers are not invoked by the render-purity check. Inspect event wiring if a handler fires twice.

### 6. Which calculations may Strict Mode call more than once?

Component render bodies and some functions expected to be pure, including initializers, state updater functions, reducers, and `useMemo` calculations. Details depend on the React version.

### 7. What is the extra Effect sequence?

On initial mount at a root Strict Mode boundary, React runs setup, cleanup, then setup again in development.

### 8. Why does React repeat Effect setup and cleanup?

To verify that setup can be undone and safely run again, as can happen when a component is removed and later shown or when its dependencies change.

### 9. What should Effect cleanup do?

Undo or release what the corresponding setup created, such as closing its connection, clearing its timer, or removing its listener.

### 10. Should I use a ref to make an Effect run once?

No. A guard can hide the extra cycle while leaving real unmount and dependency-change leaks. Make the setup and cleanup correct.

### 11. Can Strict Mode cause a development fetch to appear twice?

The extra Effect cycle can start one request, clean it up, and start another. Abort or ignore obsolete work, and use a data layer for caching when needed.

### 12. What does the callback-ref check test?

It checks whether a callback ref removes external registrations when its node is detached and can be safely attached again.

### 13. Can a callback ref return a cleanup function?

Yes, current React supports cleanup functions from callback refs. Check compatibility if supporting older React versions.

### 14. Does an object ref created with `useRef` use the callback-ref check?

No. The extra callback setup and cleanup check concerns user-provided callback refs.

### 15. Can I wrap only one subtree?

Yes. Descendants of the boundary receive the checks, while siblings outside it do not.

### 16. Does a nested Strict Mode boundary replay initial Effects?

Not when Strict Mode is absent at the root and replaying only child Effects would create a sequence impossible in production.

### 17. Can a component opt out of an ancestor's Strict Mode boundary?

No. Move the boundary lower in the tree if a staged migration requires a smaller checked area.

### 18. Does Strict Mode accept a flag such as `effects={false}`?

No. `StrictMode` has no props for selecting individual checks.

### 19. Is Strict Mode the same as JavaScript's `'use strict'`?

No. JavaScript strict mode changes language behavior. React Strict Mode enables extra React development checks.

### 20. Should I ignore an unsafe lifecycle warning if the app still works?

No. Review the component and migrate away from deprecated APIs. If a third-party dependency emits it, check for an updated compatible version.

---

## Practice task

Build a `ChatRoom` component that connects to an external chat service when its `roomId` is active.

1. Wrap the app in `<StrictMode>` at the root.
2. Create the connection inside an Effect that depends on `roomId`.
3. Return cleanup that disconnects the exact connection created by that Effect setup.
4. Log setup and cleanup temporarily and confirm the initial development sequence is setup, cleanup, setup.
5. Confirm there is only one active connection after the initial check and none after the component is removed.
6. Add a callback ref that records a DOM node in a registry and remove that same entry in its cleanup.
7. Re-render the component and check that neither connection nor node counts grow unexpectedly.
8. Remove any ref flag or other code whose only purpose is to suppress Strict Mode's extra setup.

You have completed the task when the app behaves the same to the user with one setup or a setup, cleanup, setup sequence, and all external resources are released when they are no longer needed.

---

## Related topics

- [011 - Create a root and render a React application](011-create-a-root-and-render-an-application.md)
- [013 - Function components and component naming](013-function-components-and-naming.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [049 - Rules of Hooks](049-rules-of-hooks.md)
- [052 - Effects with useEffect, useLayoutEffect, and useInsertionEffect](052-effect-hooks-and-synchronization.md)
- [053 - Effect dependencies, closures, and synchronization](053-effect-dependencies-and-closures.md)
- [054 - Effect cleanup and resource lifetimes](054-effect-cleanup-and-resource-lifetimes.md)
- [147 - Rules of React](147-rules-of-react.md)
- [148 - The act testing API and asynchronous update flushing](148-react-act-testing-api.md)

---

## Official references

- [React: StrictMode](https://react.dev/reference/react/StrictMode)
- [React: Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [React: useEffect](https://react.dev/reference/react/useEffect)
- [React: Callback refs on common DOM components](https://react.dev/reference/react-dom/components/common#ref-callback)
- [React: Keeping components pure](https://react.dev/learn/keeping-components-pure)
- [React: Rules of React](https://react.dev/reference/rules)

---
