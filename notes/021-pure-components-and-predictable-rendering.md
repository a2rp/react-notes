# 021 - Pure Components and Predictable Rendering

> **Level:** Beginner - **Stage:** Foundations - **Prerequisites:** Topics 008-020
>
> **Core idea:** A React render should calculate UI from its current props, state, and context without changing values that existed before the calculation or causing external effects. Keeping render logic pure makes repeated, interrupted, and development-only renders safe and predictable.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain purity and idempotence in the context of React rendering.
- Treat props, state, and context as read-only inputs.
- Keep external side effects out of the render phase.
- Distinguish safe local mutation from mutating props, state, or shared values.
- Move user-triggered work into event handlers.
- Use Effects to synchronize with external systems when necessary.
- Calculate values during render instead of storing redundant derived state.
- Keep state initializers and updater functions pure.
- Understand why Strict Mode may repeat render-related functions in development.
- Diagnose unstable output caused by time, randomness, browser globals, and mutation.
- Understand why rendering twice is a useful bug detector rather than a production behavior to suppress.
- Avoid confusing component purity with memoization or performance.

---

## Prerequisites

Read topics 008-020 first. You should understand JSX, function components, props, state, component boundaries, conditional rendering, and list rendering.

This chapter focuses on making component output safe to calculate repeatedly. Topic 012 covers Strict Mode. Topics 037-043 cover state and updates. Topic 056 explains useEffectEvent. Topic 060 covers memoization. Topic 147 describes the Rules of React.

---

## Theory notes

### A component render is a calculation

Think of a component as a function that calculates a React element tree from its inputs:

~~~jsx
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}
~~~

For the same name prop, Greeting describes the same output. It does not change the name, write to a global variable, update the DOM directly, or send a request.

In React, the main inputs used during rendering are props, state, and context. Treat these inputs as read-only. A component may calculate new values from them, but it should not change the inputs or external values while deciding what to return.

### What pure means

A pure function has two important properties:

1. It does not change values that existed before it was called.
2. Given the same inputs, it returns the same result.

For components, this means the returned UI should be determined by the current props, state, and context. It should not depend on hidden mutable values, the order in which React called another component, or an external side effect performed during render.

Purity does not mean a component can never participate in a side effect. User interactions can run event handlers, and Effects can synchronize a component with an external system. The rule is that these effects should not happen while React is calculating the render result.

### Rendering may happen more than once

React can call a component to calculate its output and later call it again. A render can be restarted, repeated, or superseded before React commits the result to the DOM. React does not promise that each component function runs exactly once for every visible update or that sibling components run in a particular order.

If rendering changes a global value or sends a request, repeated calculations can repeat that effect even when the result is not committed. A pure render can safely be calculated again because it only describes the UI.

At a high level, React separates calculating what the UI should be from applying the necessary changes to the host environment. For a browser app, the committed work updates the DOM. More detail about render and commit appears in topic 061.

### Keep props, state, and context read-only

Do not modify an object or array received through props:

~~~jsx
function ProductNames({ products }) {
  products.sort((first, second) =>
    first.name.localeCompare(second.name)
  );

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
~~~

Array sort changes the original array. If products belongs to a parent or is shared elsewhere, the component has changed a value it does not own. Make a copy before sorting:

~~~jsx
function ProductNames({ products }) {
  const sortedProducts = [...products].sort((first, second) =>
    first.name.localeCompare(second.name)
  );

  return (
    <ul>
      {sortedProducts.map(product => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
~~~

The same rule applies to state. Do not push into a state array, assign into a state object, or change a nested property in place. Create the next value and pass it to the setter. Topics 040-041 explain immutable object and array updates.

### Local mutation is safe when the value is new

Purity does not ban every mutation. It is safe to mutate a value created locally during the current render because no earlier render or other component owns that value:

~~~jsx
function NumberedList({ values }) {
  const rows = [];

  for (const value of values) {
    rows.push(<li key={value.id}>{value.label}</li>);
  }

  return <ul>{rows}</ul>;
}
~~~

The rows array is created inside NumberedList and is not stored or shared. Adding elements to it does not mutate values received from props or affect another render.

By contrast, a module-level array reused across render calls is shared state. Appending to it during render makes the output depend on previous calls and is not safe.

### Avoid changing values that outlive the render

This component changes a variable that exists outside the component:

~~~jsx
let nextGuestNumber = 0;

function GuestGreeting() {
  nextGuestNumber += 1;
  return <p>Welcome, guest {nextGuestNumber}.</p>;
}
~~~

The output now depends on how many times React has called GuestGreeting. A development re-render can change the displayed number even when the user and props did not change.

Pass the value as a prop, or store it in state owned by the component responsible for updating it:

~~~jsx
function GuestGreeting({ guestNumber }) {
  return <p>Welcome, guest {guestNumber}.</p>;
}
~~~

A component should not use a global variable to coordinate itself with other components. Let the parent pass shared data explicitly, or use state and context when they are appropriate.

### Keep side effects out of render

A side effect is an operation that reaches outside the calculation of the returned UI. Common examples include:

- Sending a network request.
- Writing to localStorage or another external store.
- Starting a timer or subscription.
- Registering a browser event listener.
- Changing the document title or another DOM property directly.
- Updating a global variable or a different component's state.
- Logging information whose count or ordering is expected to be exact.

Do not perform these operations unconditionally while a component renders:

~~~jsx
function SaveStatus({ document }) {
  localStorage.setItem("last-document", document.id);
  fetch("/api/visit", { method: "POST" });

  return <p>Document: {document.title}</p>;
}
~~~

This component could write to storage and send the request every time React calculates its output. The request might be repeated for a render that is restarted or not committed.

Choose where the operation belongs:

- Use an event handler for work caused by a specific user action.
- Use an Effect to synchronize with an external system as a consequence of committed UI state.
- Use a state initializer only for a pure initial calculation.
- Use a regular function for a pure calculation that returns a value.

The component itself can still return UI based on props and state. Move only the external operation to the appropriate place.

### Put user actions in event handlers

If a user clicks Save, the request belongs in the handler for that action:

~~~jsx
function SaveButton({ documentId, onSave }) {
  return (
    <button type="button" onClick={() => onSave(documentId)}>
      Save
    </button>
  );
}

function DocumentEditor({ document, saveDocument }) {
  async function handleSave() {
    await saveDocument(document);
  }

  return (
    <section>
      <h1>{document.title}</h1>
      <SaveButton documentId={document.id} onSave={handleSave} />
    </section>
  );
}
~~~

The render passes a function to the button. The browser invokes that function after the user activates the button. The handler can then perform the user-triggered work.

Do not call the handler while rendering:

~~~jsx
function SaveButton({ handleSave }) {
  // Incorrect: this calls handleSave during rendering.
  return <button onClick={handleSave()}>Save</button>;
}
~~~

Pass the function itself when no arguments are needed, or pass a new function that calls it when activated. Topic 025 covers event handlers.

### Use Effects for external synchronization

An Effect can synchronize committed React state with an external system such as the document title:

~~~jsx
import { useEffect } from "react";

function PageTitle({ title }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return <h1>{title}</h1>;
}
~~~

The render calculates an h1 from title. After React commits the UI, the Effect synchronizes document.title with that value. When the title changes, the Effect runs again.

Effects are not a general place to move every calculation. If a value can be derived directly from props or state, calculate it during rendering. Use an Effect when the component needs to connect to or synchronize with an external system. If an Effect creates a subscription, timer, or listener, return cleanup that undoes that setup. Topics 052-059 cover Effects in more depth.

### Keep state updaters and initializers pure

An updater function calculates the next state from the previous state. It should not perform external work or mutate its argument:

~~~jsx
import { useState } from "react";

function createTodo() {
  return {
    id: crypto.randomUUID(),
    title: "New task"
  };
}

function TodoList() {
  const [todos, setTodos] = useState([]);

  function handleAdd() {
    const newTodo = createTodo();
    setTodos(previousTodos => [...previousTodos, newTodo]);
  }

  return (
    <section>
      <button type="button" onClick={handleAdd}>Add task</button>
      <TodoItems todos={todos} />
    </section>
  );
}
~~~

The event handler creates a new task because the user requested one. The updater returns a new array without modifying previousTodos.

Do not create the task inside the updater if creation has side effects or produces a different value every call:

~~~jsx
// Avoid side effects or non-deterministic creation in an updater.
setTodos(previousTodos => [...previousTodos, createTodo()]);
~~~

React may call an updater more than once in development to detect accidental impurity. Generate the value in the event handler, then let the updater remain a repeatable calculation.

A lazy state initializer should also be pure. If React calls it again during development checks, it should not create external effects or change shared values. Topic 037 explains state initialization and updates.

### Understand Strict Mode's development checks

Strict Mode is a development tool that helps reveal code that is unsafe to repeat. When enabled, React may call component functions an extra time to expose impure rendering. It also runs an additional Effect setup and cleanup cycle in supported cases to help find missing cleanup.

These checks are development-only. They do not mean that React intentionally renders every component twice in production. Do not suppress a warning or add a ref guard simply to make an extra development call disappear. Find the mutation, non-idempotent output, or missing cleanup and fix its cause.

If a component's output changes each time it runs with the same inputs, inspect for:

- Mutation of props, state, context, or shared module values.
- Math.random, Date.now, or a current-time calculation during render.
- A direct DOM read or write during render.
- A network request or storage write during render.
- A state update triggered on every render.
- An event handler called instead of passed as a function.
- A state updater or initializer with a side effect.

Topic 012 covers Strict Mode configuration and the development checks in more detail.

### Use current time and randomness as explicit inputs

Current time and random values change independently of a component's props and state. Reading them during rendering can create inconsistent output:

~~~jsx
function Greeting() {
  const hour = new Date().getHours();
  return <p>{hour < 12 ? "Good morning" : "Good afternoon"}</p>;
}
~~~

If the greeting should reflect a particular time, make that time an explicit input:

~~~jsx
function Greeting({ currentHour }) {
  return (
    <p>
      {currentHour < 12 ? "Good morning" : "Good afternoon"}
    </p>
  );
}
~~~

If the time should update as the real clock advances, store or subscribe to a clock value through a deliberate state and Effect design. Do not make the render itself responsible for advancing time.

The same principle applies to random IDs. Generate an ID when creating an item in response to an event, store the result, and pass it to the component. Do not generate new keys or IDs during every render. Topic 019 explains stable list keys.

### Avoid reading browser-only state directly during render

Reading window dimensions or localStorage during render can make output differ between server rendering and browser rendering, or make it stale when the external value changes. Pass an initial value from a known environment or synchronize with browser APIs through an appropriate client-side mechanism.

~~~jsx
// Fragile: this assumes window exists during rendering.
function ViewportMessage() {
  return <p>Width: {window.innerWidth}</p>;
}
~~~

For browser-only integrations, use an Effect or an external-store subscription designed for that source. Topics 035 and 143 cover browser APIs and browser-only rendering. Keep server and first-client output consistent when hydration is involved.

### Calculate derived values during render

If a value is a direct calculation from current props or state, derive it during render:

~~~jsx
function NameCard({ firstName, lastName }) {
  const fullName = firstName + " " + lastName;
  return <h2>{fullName}</h2>;
}
~~~

Avoid storing the same calculation in state and updating it with an Effect:

~~~jsx
import { useState, useEffect } from "react";

// Unnecessary state and synchronization.
function NameCard({ firstName, lastName }) {
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    setFullName(firstName + " " + lastName);
  }, [firstName, lastName]);

  return <h2>{fullName}</h2>;
}
~~~

The second component renders once with an empty value, then schedules another render after the Effect. It also creates a second source of truth that can fall behind its inputs. A direct calculation is simpler and predictable. Topic 042 covers derived values.

### Pure calculations can use helper functions

A regular function can calculate display values without becoming a component:

~~~jsx
function formatFileSize(bytes) {
  if (bytes < 1024) {
    return bytes + " bytes";
  }

  return (bytes / 1024).toFixed(1) + " KB";
}

function FileSize({ bytes }) {
  return <span>{formatFileSize(bytes)}</span>;
}
~~~

formatFileSize reads its argument and returns a string. It does not mutate the input or perform external work, so it can safely run during rendering.

### useMemo does not make an impure calculation safe

Memoization can cache a calculated value, but the calculation still needs to be pure:

~~~jsx
import { useMemo } from "react";

function SortedItems({ items, compareItems }) {
  const sortedItems = useMemo(() => {
    items.sort(compareItems);
    return items;
  }, [items, compareItems]);

  return <ItemList items={sortedItems} />;
}
~~~

This mutates items and can corrupt a value owned by props or state. A correct version copies the input first:

~~~jsx
import { useMemo } from "react";

function SortedItems({ items, compareItems }) {
  const sortedItems = useMemo(
    () => [...items].sort(compareItems),
    [items, compareItems]
  );

  return <ItemList items={sortedItems} />;
}
~~~

Do not use useMemo to guarantee that a side effect happens exactly once. React may discard a cached value, and Strict Mode can call the calculation more than once in development. Keep calculations pure and use an Effect or event handler for external work. Topic 060 explains memoization and its limits.

### Render code should not depend on component call order

React controls when and how components render. A component must not expect another component to run before it, after it, or exactly once. Do not use module variables as counters, store a shared mutable cursor, or call components as ordinary helper functions to make them coordinate.

Use component composition and props to express relationships. Use state in an owner and pass values to children. Use context for an appropriate shared value. Each component should calculate its own output from its own inputs.

### Purity is different from React.memo and PureComponent

In this chapter, pure describes behavior: rendering is repeatable and does not mutate preexisting values or cause side effects.

React.memo and the historical PureComponent class base relate to skipping some rendering work when inputs compare equal. They are performance tools, not requirements for a component to be correct. A component can be pure without being memoized, and memoization cannot repair a render that mutates state or performs a request.

Topic 060 covers memoization. Start by making components predictable, then measure before adding performance optimizations.

---

## Example walkthrough

### Find and fix render-time mutation

Consider a shared list that sorts the products it receives:

~~~jsx
function ProductList({ products }) {
  products.sort((first, second) =>
    first.name.localeCompare(second.name)
  );

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
~~~

This changes the parent's array during rendering. If another component uses the same array, its output now depends on whether ProductList ran first. If React calculates the render again, the sort runs again against the already changed value.

Create a local copy and sort that:

~~~jsx
function ProductList({ products }) {
  const sortedProducts = [...products].sort((first, second) =>
    first.name.localeCompare(second.name)
  );

  return (
    <ul>
      {sortedProducts.map(product => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
~~~

The component now changes only a local array created for this calculation. The input remains untouched, and the output depends on the supplied product data.

### Keep an external request out of rendering

A render-time request runs whenever React calculates the component:

~~~jsx
function Profile({ userId }) {
  fetch("/api/users/" + userId);
  return <p>Profile for {userId}</p>;
}
~~~

If a request should happen because the user pressed a button, put it in that button's event handler. If the component must synchronize loaded data with the current userId, model loading and error state and perform the request in an Effect with correct cleanup or cancellation behavior. The render can then display the state:

~~~jsx
function ProfileStatus({ status, user }) {
  if (status === "loading") {
    return <p role="status">Loading profile...</p>;
  }

  if (status === "error") {
    return <p role="alert">Profile could not be loaded.</p>;
  }

  return <p>Profile for {user.name}</p>;
}
~~~

The component's output is a pure function of status and user. The external request lifecycle is managed separately. Topics 052-059 discuss Effects and synchronization.

### Update state without mutating the previous value

When an interaction adds an item, create the new item in the event handler and return a new array from the state updater:

~~~jsx
import { useState } from "react";

function ShoppingList() {
  const [items, setItems] = useState([]);

  function handleAdd() {
    const item = {
      id: crypto.randomUUID(),
      name: "New item"
    };

    setItems(previousItems => [...previousItems, item]);
  }

  return (
    <section>
      <button type="button" onClick={handleAdd}>Add item</button>
      <ul>
        {items.map(item => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </section>
  );
}
~~~

The ID is created in response to the click, not during rendering or inside the updater. The updater only calculates a new array from its previous input. This keeps repeated updater calls safe and ensures the key stays stable for the new item.

crypto.randomUUID requires a supported browser environment and secure context. An application can use an ID from its data service or another ID generator. The architectural rule is to create the ID once when the item is created and store it with the item.

### Verify purity with Strict Mode

Wrap the relevant tree in StrictMode during development:

~~~jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

const root = createRoot(document.getElementById("root"));

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
~~~

If the UI changes unexpectedly, an item duplicates, a request runs twice, or an Effect behaves incorrectly, inspect whether a render calculation or state updater has an impurity. Strict Mode intentionally makes certain mistakes easier to notice. Do not make production code depend on development functions running exactly once.

---

## Common mistakes and debugging

### Mutating props during render

**Problem:** A component sorts, pushes, deletes, or assigns into an object received through props.

**Fix:** Treat props as read-only. Create a copy for calculations and ask the owner to update data through an explicit callback when needed.

### Mutating state and passing the same object back

**Problem:** A component changes an existing state array or object in place, so React and other code can observe stale or inconsistent values.

**Fix:** Return a new array or object from the state update. See topics 040-041.

### Writing to a module variable during render

**Problem:** Output depends on how many times a component has rendered or on the order of other components.

**Fix:** Pass values through props, store changing UI data in state, or use an appropriate shared state mechanism.

### Reading time or randomness during render

**Problem:** Identical inputs can produce different output, and IDs or text can change on a repeated render.

**Fix:** Pass the value as an explicit input, store it at the moment it is created, or synchronize it through the correct state and Effect design.

### Starting a request during render

**Problem:** React repeats or restarts rendering and the request is repeated even though no committed UI action required it.

**Fix:** Put user-triggered requests in an event handler or external synchronization in an Effect with appropriate lifecycle handling.

### Calling an event handler instead of passing it

**Problem:** An expression like onClick={handleSave()} calls the function during render.

**Fix:** Pass onClick={handleSave}, or use an arrow function to call it later with the required arguments.

### Directly changing the DOM in render

**Problem:** A component reads or writes DOM elements before React has committed the returned tree.

**Fix:** Let React describe the UI. Use a ref and an event handler or Effect for a specific imperative DOM operation when necessary.

### Using an Effect for a value that can be calculated

**Problem:** A value derived from props is copied into state and updated after rendering by an Effect.

**Fix:** Calculate the value during render and remove the duplicate state. Use Effects for external synchronization, not internal data flow.

### Making a state updater impure

**Problem:** An updater mutates its previous state, writes to storage, or generates external data.

**Fix:** Keep the updater as a pure calculation. Perform user-triggered work in the event handler and pass the result into the updater.

### Treating Strict Mode's extra calls as a production bug

**Problem:** A developer disables Strict Mode or adds guards only to make a repeated development call disappear.

**Fix:** Find the impurity or missing Effect cleanup. Strict Mode's extra development checks help expose behavior that can also fail under real rendering conditions.

### Adding a ref guard to force an Effect to run once

**Problem:** A ref prevents the second Strict Mode setup but leaves the Effect without correct cleanup.

**Fix:** Make setup and cleanup a correct pair. If an operation represents a user action, move it to an event handler. If it synchronizes with an external system, follow the Effect lifecycle.

### Assuming useMemo makes a function pure

**Problem:** A memoized calculation mutates its input or performs an external action.

**Fix:** Keep the calculation pure. Memoization may cache a value but does not change the rules for computing it.

### Assuming a pure component is automatically memoized

**Problem:** Purity is confused with skipping renders.

**Fix:** Purity makes repeated rendering safe. Memoization is a separate optimization that should be considered after measurement.

### Reading browser-only globals during render

**Problem:** A component assumes window, document, or localStorage exists and produces different server and client output.

**Fix:** Use a client-side synchronization pattern or pass a consistent initial value. See topics 084 and 143.

### Logging during render and trusting the log count

**Problem:** A console message appears more than once and is interpreted as proof of duplicate user-visible effects.

**Fix:** Remember that React may call render code repeatedly in development. Keep render logs for diagnosis, not for business actions or exact-once behavior.

### Passing a mutable shared object across component boundaries

**Problem:** Several components hold references to the same object and one changes it while rendering or handling an unrelated action.

**Fix:** Keep ownership clear, treat shared props as read-only, and let the owning component create and pass updated values.

---

## Q&A review

### 1. What does it mean for a component to be pure?

Its render calculates output from current inputs without changing preexisting values or causing external effects.

### 2. What are the main render inputs?

Props, state, and context.

### 3. Does purity mean a component can never cause a side effect?

No. Side effects belong in event handlers or Effects as appropriate, not in the render calculation.

### 4. Why can React call a component more than once?

React may repeat, restart, or supersede render work. Development checks can also call components again to expose impurity.

### 5. Is it safe to mutate an array created locally during render?

Yes, if it was created for this calculation and is not shared or stored as props or state.

### 6. Can a component sort its props array?

No. Sorting mutates the array. Copy it first or ask the data owner to create an appropriately ordered value.

### 7. Where should a request caused by a button click go?

In the event handler for that user action.

### 8. When should an Effect be used?

When the committed React state must synchronize with an external system such as a browser API or subscription.

### 9. Should an Effect calculate a value from two props and store it in state?

Usually not. Derive that value during render to avoid redundant state and an extra render.

### 10. What does Strict Mode do to help find impurities?

It performs additional development-only checks, including extra component render calls and Effect setup-cleanup cycles in supported cases.

### 11. Does Strict Mode render components twice in production?

No. The extra Strict Mode checks described here are development-only.

### 12. Should an event handler be called while building JSX?

No. Pass the handler function so it runs after the event, not while rendering.

### 13. Must state updater functions be pure?

Yes. They should calculate a next value without mutating prior state or performing side effects.

### 14. Can an ID be generated in a state updater?

Avoid it when generation is non-deterministic or has side effects. Generate the ID in the event handler that creates the item, then use a pure updater to add it.

### 15. Does useMemo make a side effect safe?

No. A memo calculation must be pure, and React may recalculate it or discard its cached result.

### 16. Is purity the same as React.memo?

No. Purity describes behavior. React.memo is a separate optimization that may skip some rendering when props compare equal.

### 17. Can reading window during render cause a problem?

Yes. The value may differ across server and browser rendering, or change without React knowing. Use an appropriate browser synchronization mechanism.

### 18. Why can a component produce different UI for the same props?

It may read mutable global values, time, randomness, or another hidden input, or it may mutate shared data during rendering.

### 19. Does an extra Strict Mode render mean the user sees the UI twice?

No. The development check helps find unsafe render logic; it does not mean the committed UI is intentionally duplicated.

### 20. How should I debug a duplicate item in development?

Check for mutation of shared arrays or module variables, unstable keys, and non-pure render or updater logic. Then verify the collection itself contains the expected data.

---

## Practice task

Inspect and repair an impure product dashboard.

1. Find any props or state objects that are sorted, pushed to, or edited in place.
2. Replace each mutation with a copied value or an immutable state update.
3. Search for requests, timers, storage access, or DOM changes inside component bodies.
4. Move user-triggered work to event handlers.
5. Move external synchronization into Effects with correct dependencies and cleanup.
6. Replace random IDs and timestamps generated during rendering with values stored when data is created.
7. Calculate totals and filtered collections from current props and state instead of duplicating them in state.
8. Confirm that event handlers are passed to JSX rather than called during render.
9. Keep state updater and initializer functions pure.
10. Wrap the dashboard in StrictMode and investigate repeated output or missing cleanup.
11. Verify that two renders with the same inputs describe the same UI.
12. Confirm the user's actions still update the state owner and visible output correctly.

The task is complete when render calculations can be repeated safely, shared inputs remain unchanged, external work runs at the appropriate time, and Strict Mode does not expose duplicate or missing behavior.

---

## Related topics

- [008 - JavaScript expressions, attributes, and escaping in JSX](008-jsx-expressions-attributes-and-escaping.md)
- [012 - Strict Mode and development checks](012-strict-mode-and-development-checks.md)
- [013 - Function components and component naming](013-function-components-and-naming.md)
- [019 - Rendering collections and choosing stable keys](019-rendering-collections-and-stable-keys.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [035 - Working with browser APIs and external event listeners](035-browser-apis-and-event-listeners.md)
- [037 - State with useState](037-state-with-usestate.md)
- [038 - State as a render snapshot](038-state-as-a-render-snapshot.md)
- [039 - Queued updates, batching, and functional updates](039-queued-batched-and-functional-updates.md)
- [040 - Updating object state immutably](040-updating-object-state-immutably.md)
- [041 - Updating array state immutably](041-updating-array-state-immutably.md)
- [042 - Derived values and avoiding duplicated state](042-derived-values-and-duplicated-state.md)
- [043 - Lifting state up and sharing data](043-lifting-state-up-and-sharing-data.md)
- [050 - Context and useContext](050-context-and-usecontext.md)
- [056 - useEffectEvent](056-useeffectevent.md)
- [060 - Memoization, useId, useMemo, and useCallback](060-memoization-useid-usememo-usecallback.md)
- [084 - Client-server boundaries and serialization](084-client-server-boundaries-and-serialization.md)
- [143 - Browser APIs and browser-only rendering](143-browser-api-and-browser-only-rendering.md)
- [147 - Rules of React](147-rules-of-react.md)

---

## Official references

- [React: Keeping Components Pure](https://react.dev/learn/keeping-components-pure)
- [React: Components and Hooks Must Be Pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)
- [React: StrictMode](https://react.dev/reference/react/StrictMode)
- [React: useState](https://react.dev/reference/react/useState)
- [React: Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [React: Render and Commit](https://react.dev/learn/render-and-commit)
- [React: You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
