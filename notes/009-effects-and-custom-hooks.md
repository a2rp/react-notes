# 009 - Effects and Custom Hooks

> **Level:** Beginner - **Section:** State and browser interaction - **Prerequisites:** Chapters 004, 006, and 008
>
> **Goal:** Synchronize a component with external systems using Effects, clean up that work correctly, and extract reusable behavior into custom Hooks.

## What you will learn

- What useEffect is for and how it differs from rendering and event handlers.
- How dependencies control when an Effect starts and restarts.
- How to clean up subscriptions, connections, and timers.
- How to avoid Effects for calculations and user actions that React can handle directly.
- How to write a custom Hook that packages reusable stateful behavior.
- How Strict Mode and the Hooks rules affect Effects and custom Hooks.

---

## 1. Use an Effect to synchronize with something outside React

Rendering should calculate JSX from the current props and state. An event handler should run because a specific user action happened. An Effect is for synchronizing with an external system because a component is currently shown or because some reactive value changed.

External systems include:

- Browser APIs such as the document title, event listeners, or an imperative widget.
- A connection, subscription, or timer that must start and stop with the component.
- A network request that synchronizes the screen with server data. Chapter 010 covers the practical data-loading patterns.

Call useEffect at the top level of a component:

~~~jsx
import { useEffect } from "react";

function PageTitle({ title }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return <h1>{title}</h1>;
}
~~~

React first renders and commits the screen, then runs the Effect. When title changes, React runs the Effect again so the browser title matches the current prop. An Effect is not a place for every statement that should run after rendering. Use it only when the component needs to stay synchronized with something outside React.

---

## 2. Do not use an Effect for ordinary React work

Many Effects can be removed because the work belongs in rendering or in an event handler.

### Calculate display data while rendering

If a result can be calculated from current props or state, calculate it during render:

~~~jsx
function ProductList({ products, query }) {
  const matchingProducts = products.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ul>
      {matchingProducts.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
~~~

Do not copy matchingProducts into state and use an Effect to keep it synchronized with products and query. That creates a second source of truth and an extra render. Chapter 006 covers derived values and state ownership.

### Handle a specific user action in its event handler

If a request or action happens because the user pressed a button, perform it in that button's handler. The handler knows which action occurred and has its event data:

~~~jsx
function BuyButton({ productId, onPurchase }) {
  async function handleBuy() {
    await onPurchase(productId);
  }

  return (
    <button type="button" onClick={handleBuy}>
      Buy
    </button>
  );
}
~~~

Here, onPurchase is a callback supplied by the parent or an application service.

Putting this purchase in an Effect that watches a state flag makes it harder to tell which interaction caused it and can accidentally repeat it. Use an Effect for synchronization caused by the component being present, not as a delayed event handler.

---

## 3. Understand setup, dependencies, and cleanup

An Effect has a setup function and may return a cleanup function. Think of the Effect as one synchronization process: start it with the current values, stop the old process when those values change, and stop it when the component is removed.

In the chat example, assume createChatConnection comes from the application's chat client or another external library.

~~~jsx
import { useEffect } from "react";

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createChatConnection(roomId);
    connection.connect();

    return () => {
      connection.disconnect();
    };
  }, [roomId]);

  return <h1>Chat room: {roomId}</h1>;
}
~~~

When roomId changes, React runs cleanup for the old room before setting up the connection for the new room. When ChatRoom is removed, React disconnects the current connection. The cleanup function should undo or stop the work that setup started.

The dependency array tells React which reactive values the setup reads:

| Dependency form | When setup runs |
| --- | --- |
| No second argument | After every committed render |
| An empty array, [] | After the first commit; cleanup when removed |
| A list such as [roomId] | After the first commit and again when roomId changes |

An empty array does not mean "this is always a one-time action." The Effect still has cleanup, and development Strict Mode may run an extra setup and cleanup cycle to test that the synchronization is safe. If the Effect reads a prop or state value, include it in the dependency list so the Effect stays synchronized with the latest value.

React compares dependencies with their previous values. Include every reactive value used by the setup: props, state, and values or functions declared in the component. The Hooks linter checks this. Do not silence the dependency warning to force an Effect to run less often. Instead, change the code so the Effect reads only the values it truly needs, or move stable constants outside the component.

If creating an object or function during render makes it an unstable dependency, prefer creating it inside the Effect when practical. Keep each Effect focused on one synchronization process; unrelated subscriptions or browser updates are usually easier to maintain as separate Effects.

---

## 4. Clean up subscriptions and listeners

When an Effect subscribes to browser events, remove the same handlers during cleanup. This Hook tracks whether the browser reports that the user is online:

~~~jsx
import { useEffect, useState } from "react";

function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    function updateOnlineStatus() {
      setIsOnline(navigator.onLine);
    }

    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);
    updateOnlineStatus();

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, []);

  return isOnline;
}
~~~

The event handlers are created inside the Effect, so cleanup can remove the exact same function references that were registered. The initial call reads the browser's current status in case it changed before the listener was attached. The Effect only runs in the browser after commit, so navigator and window are not read during server rendering.

Use the Hook in a component like any other Hook:

~~~jsx
function NetworkStatus() {
  const isOnline = useOnlineStatus();

  return (
    <p role="status">
      {isOnline ? "You are online" : "Connection lost"}
    </p>
  );
}
~~~

For a timer, connection, subscription, or listener, cleanup prevents work from continuing after it is no longer needed. When dependencies change, cleanup should stop the old synchronization before the new setup begins. For an asynchronous request, cleanup should prevent an outdated response from replacing newer screen data; chapter 010 explains this with data-loading examples.

---

## 5. Extract reusable behavior into a custom Hook

A custom Hook is a JavaScript function whose name starts with use and that can call React Hooks. Extract one when multiple components need the same stateful behavior or synchronization logic. The useOnlineStatus Hook above packages the state and browser listener so other components do not have to duplicate them.

For example, a save button can also use the same online-status behavior:

~~~jsx
function SaveButton({ onSave }) {
  const isOnline = useOnlineStatus();

  return (
    <button type="button" disabled={!isOnline} onClick={onSave}>
      {isOnline ? "Save" : "Reconnect to save"}
    </button>
  );
}
~~~

Custom Hooks share logic, not one shared state instance. If NetworkStatus and SaveButton both call useOnlineStatus, each Hook call owns its own state and listener. Both listen to the same browser events and stay synchronized with the browser. If multiple components need the same single application state rather than reusable behavior, lift state or use context as described in chapter 007.

Keep a custom Hook focused on one behavior and return only what its consumers need. It can return a value, an object of related values, or functions. Do not create a custom Hook just to shorten a component or wrap one built-in Hook with no reusable meaning.

---

## 6. Follow the Rules of Hooks

Call built-in and custom Hooks only at the top level of a function component or another custom Hook. Call them in the same order on every render:

~~~jsx
function StatusMessage({ show }) {
  const isOnline = useOnlineStatus();

  if (!show) {
    return null;
  }

  return <p>{isOnline ? "Online" : "Offline"}</p>;
}
~~~

Do not put a Hook inside the condition. The component can return conditionally after calling its Hooks. Also do not call Hooks inside loops, event handlers, nested functions, or class components. Custom Hook names should start with use so React's lint rules can identify Hook usage.

---

## 7. Strict Mode and common Effect problems

In development, Strict Mode may run an Effect's setup, cleanup, and setup again when a component first appears. This is a deliberate check for missing cleanup. It does not mean production will normally create two lasting subscriptions. Make setup and cleanup a correct pair rather than adding a ref flag to suppress the second setup.

Common problems:

- **An Effect runs after every render:** the dependency list is missing, or a dependency is recreated every render. Add the correct dependencies and simplify unstable object or function values.
- **An Effect loops forever:** it sets state, then the render changes one of its dependencies, which starts the Effect again. Remove the Effect if the state can be derived, or synchronize only with the actual external system.
- **The linter says a dependency is missing:** include it or restructure the code so it is not a reactive input. Do not hide the warning.
- **A listener or timer continues after the component disappears:** return cleanup that removes the listener, clears the timer, or disconnects the resource.
- **A click-triggered action repeats unexpectedly:** put it in the event handler instead of an Effect.
- **An Effect updates state just to copy props:** render from the prop or derive the value. Avoid keeping duplicate state synchronized.
- **An Effect setup is declared async:** an async function returns a Promise, not a cleanup function. Define and call an async function inside the Effect, then return cleanup normally. Chapter 010 shows safe request handling.
- **An Effect causes a visible flicker while measuring layout:** useLayoutEffect is a specialized option for work that must run before the browser paints. Prefer useEffect for normal synchronization and useLayoutEffect only when a visual measurement truly needs to block paint.

---

## 8. Practice and quick answers

### Practice

Create a reusable Hook named useDocumentTitle that synchronizes the browser tab title with a page title.

1. Accept the title as a parameter.
2. Use useEffect to assign document.title after the page commits.
3. Include title in the dependency list so a title change updates the tab.
4. Use the Hook from two simple page components.
5. Add a second Hook named useOnlineStatus based on the example above. Check that it removes both listeners during cleanup.
6. Confirm that derived values stay in render and button-specific work stays in event handlers.

### Quick answers

**Does every component need an Effect?**

No. Most components only render from props and state and handle events. Effects are for synchronization with external systems.

**What should go in the dependency array?**

Every reactive prop, state value, and component-scoped value that the Effect reads. Keep the list in sync with the code and heed the Hooks linter.

**Why return a cleanup function?**

It stops the prior synchronization before the Effect restarts with changed dependencies and when the component is removed.

**Do two calls to the same custom Hook share state?**

No. They reuse the same behavior, but each call has its own Hook state. Use context when multiple components must read the same shared state.

**Should I suppress the extra Effect run in Strict Mode?**

No. Make setup and cleanup safe to repeat. The development check helps find Effects that leak resources or assume setup can only happen once.

## Key points

- Effects synchronize React with external systems after a commit.
- Event handlers handle work caused by a specific user action.
- Derive render data directly instead of synchronizing duplicate state with an Effect.
- Include every reactive dependency and clean up the work the Effect starts.
- Custom Hooks reuse stateful logic; each call still owns its own state.
- Call Hooks at the top level and make Effects safe to start and stop more than once.

## Official references

- [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [Lifecycle of reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
- [Removing Effect dependencies](https://react.dev/learn/removing-effect-dependencies)
- [You might not need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Reusing logic with custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [useEffect reference](https://react.dev/reference/react/useEffect)
- [useLayoutEffect reference](https://react.dev/reference/react/useLayoutEffect)
- [Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)
