# 007 - Sharing State, Reducers, and Context

> **Level:** Beginner - **Section:** State and browser interaction - **Prerequisites:** Chapters 002, 003, and 006
>
> **Goal:** Keep one source of truth when components share changing data, and choose simple props, a reducer, context, or a practical combination of them.

## What you will learn

- How to move state to the closest common parent when components need the same value.
- How to choose between local state, props, a reducer, and context.
- How a reducer organizes related state transitions around actions.
- How context makes values available to descendants without passing props through every layer.
- How to combine a reducer and context for a shared feature such as a task list.
- How to avoid duplicated state, unnecessary context, and mutation.

---

## 1. Keep shared state in one place

If two components must show or change the same changing value, give that value one owner. Usually, move it to their closest common parent and pass the value and event handlers to the components that need them. This is called lifting state up.

For example, a search box and its results must agree about the current query. Keep the query in their parent. The input reports edits through a callback, and the results receive the same query as a prop:

~~~jsx
import { useState } from "react";

const products = ["Keyboard", "Mouse", "Monitor"];

function SearchPage() {
  const [query, setQuery] = useState("");
  const matchingProducts = products.filter((product) =>
    product.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main>
      <SearchBox query={query} onQueryChange={setQuery} />
      <ProductResults products={matchingProducts} />
    </main>
  );
}

function SearchBox({ query, onQueryChange }) {
  return (
    <label>
      Search products
      <input
        value={query}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
      />
    </label>
  );
}

function ProductResults({ products }) {
  return (
    <ul>
      {products.map((product) => (
        <li key={product}>{product}</li>
      ))}
    </ul>
  );
}
~~~

The parent owns the query, so the input and result list cannot drift into separate versions of it. The filtered list is calculated from the query and product data during rendering. Do not create another state variable for results when they can be derived this way.

The state owner should be high enough to coordinate the components that need the value, but no higher than necessary. A value used by one component can stay local. If two sibling components need it, use their nearest shared parent. This keeps unrelated parts of the application independent.

---

## 2. Choose the simplest sharing tool

| Situation | Practical choice |
| --- | --- |
| One component owns and uses a value | Local state with useState |
| A parent and a few nearby children need a value | Props and callbacks |
| Several related state changes are getting hard to follow | useReducer |
| Many descendants need the same value across several component layers | Context |
| Many descendants share state and that state has related transitions | Reducer plus context |

Props make a component's inputs and events visible where it is used. Prefer them when data travels through only a few layers. Passing a prop through a middle component that does not use it can become inconvenient when the tree is deep or many consumers need the same value; that is a good time to consider context.

A reducer and context solve different problems. A reducer organizes how state changes. Context distributes a value to descendants. You can use either one alone, or combine them when both problems exist. Context does not make state global by itself: a provider only supplies a value to the part of the tree below it.

Do not introduce a reducer or context just because a feature has more than one state variable. A few simple values and clear handlers are often easier to understand with useState and props.

---

## 3. Use a reducer when related updates need one clear home

When several handlers add, change, and remove the same collection, the update logic can become scattered through a component. A reducer moves those transitions into one pure function. It receives the current state and an action, then returns the next state:

~~~jsx
function tasksReducer(tasks, action) {
  switch (action.type) {
    case "task/added":
      return [
        ...tasks,
        {
          id: action.id,
          title: action.title,
          completed: false,
        },
      ];

    case "task/toggled":
      return tasks.map((task) =>
        task.id === action.id
          ? { ...task, completed: !task.completed }
          : task
      );

    case "task/removed":
      return tasks.filter((task) => task.id !== action.id);

    default:
      throw new Error("Unknown task action: " + action.type);
  }
}
~~~

An action describes an event that happened, such as a task being added or toggled. It carries the information the reducer needs. Keeping action names and fields consistent makes it easier to follow how the interface changes.

Use the reducer with the useReducer Hook:

~~~jsx
const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);
~~~

The Hook returns the current state and a dispatch function. A component sends an action with dispatch; React calls the reducer with the latest state and that action, then renders with the returned state:

~~~jsx
dispatch({
  type: "task/toggled",
  id: taskId,
});
~~~

The reducer must be pure. It should only calculate and return a new state value. Do not mutate the current array or its objects, make a network request, read the DOM, generate a random ID, or change a variable outside the reducer. Generate values such as IDs in the event handler, then include them in the action.

For a single boolean or a couple of independent fields, useState is usually clearer. Reach for a reducer when several event handlers update the same related state and the transitions benefit from being described and reviewed together.

---

## 4. A small working reducer example

This task board uses a reducer for the collection and local state for the form field. Those values have different jobs, so they do not need to live in the same state object:

~~~jsx
import { useReducer, useState } from "react";

const initialTasks = [
  { id: "task-1", title: "Read the React guide", completed: false },
];

function tasksReducer(tasks, action) {
  switch (action.type) {
    case "task/added":
      return [
        ...tasks,
        { id: action.id, title: action.title, completed: false },
      ];
    case "task/toggled":
      return tasks.map((task) =>
        task.id === action.id
          ? { ...task, completed: !task.completed }
          : task
      );
    case "task/removed":
      return tasks.filter((task) => task.id !== action.id);
    default:
      throw new Error("Unknown task action: " + action.type);
  }
}

export default function TaskBoard() {
  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);
  const [title, setTitle] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    dispatch({
      type: "task/added",
      id: crypto.randomUUID(),
      title: cleanTitle,
    });
    setTitle("");
  }

  return (
    <section>
      <h1>Tasks</h1>

      <form onSubmit={handleSubmit}>
        <label>
          New task
          <input
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
          />
        </label>
        <button type="submit">Add task</button>
      </form>

      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <label>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() =>
                  dispatch({ type: "task/toggled", id: task.id })
                }
              />
              {task.title}
            </label>
            <button
              type="button"
              aria-label={"Remove " + task.title}
              onClick={() => dispatch({ type: "task/removed", id: task.id })}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
~~~

The reducer creates a new array for each change and a new task object when toggling a task. This follows the immutable update practices from chapter 006. The event handler trims and validates the title, creates the ID, and dispatches the completed event data. The reducer stays predictable because it does not perform those side effects itself.

The example uses crypto.randomUUID(), which is available in modern browsers in secure contexts such as HTTPS and localhost. In an application with a server or an existing ID system, use the ID supplied by that system.

---

## 5. Use context for deeply shared values

Context is useful when many descendants need the same value and passing it through every intermediate component would make the component interfaces noisy. Common examples include the current theme, locale, signed-in user, or state for a feature shared across a deep subtree.

Create a context outside components, provide its value around the consumers, and read it with useContext:

~~~jsx
import { createContext, useContext } from "react";

const ThemeContext = createContext("light");

function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Toolbar />
    </ThemeContext.Provider>
  );
}

function Toolbar() {
  return <ThemeButton />;
}

function ThemeButton() {
  const theme = useContext(ThemeContext);
  return <button className={"button button-" + theme}>Save</button>;
}
~~~

ThemeButton reads from the nearest matching provider above it, even though Toolbar does not forward a theme prop. If there is no provider above a consumer, useContext returns the default value passed to createContext. That default is a fallback, not state that a component can update.

Each provider supplies a value only to components below it. Two separate instances of a provider can hold separate values for separate parts of the page. Place a provider around the feature that needs the value; avoid wrapping the whole application unless the whole application needs it.

Components that call useContext subscribe to that context. When its provider value changes, React renders those consumers again so they can use the latest value. Context is a sharing mechanism, not a guarantee that consumers avoid rendering. Start with a clear provider boundary; measure before adding performance optimizations.

---

## 6. Combine a reducer and context for a shared feature

When many descendants need shared state and several related actions change it, put the reducer and its provider in a small feature module. This avoids threading both the state and dispatch through every layer.

For a task feature, define separate contexts for state and dispatch:

~~~jsx
import { createContext, useContext, useReducer } from "react";

const TasksStateContext = createContext(null);
const TasksDispatchContext = createContext(null);

const initialTasks = [
  { id: "task-1", title: "Read the React guide", completed: false },
];

function tasksReducer(tasks, action) {
  switch (action.type) {
    case "task/added":
      return [
        ...tasks,
        { id: action.id, title: action.title, completed: false },
      ];
    case "task/toggled":
      return tasks.map((task) =>
        task.id === action.id
          ? { ...task, completed: !task.completed }
          : task
      );
    case "task/removed":
      return tasks.filter((task) => task.id !== action.id);
    default:
      throw new Error("Unknown task action: " + action.type);
  }
}

export function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);

  return (
    <TasksStateContext.Provider value={tasks}>
      <TasksDispatchContext.Provider value={dispatch}>
        {children}
      </TasksDispatchContext.Provider>
    </TasksStateContext.Provider>
  );
}

export function useTasks() {
  const tasks = useContext(TasksStateContext);
  if (tasks === null) {
    throw new Error("useTasks must be used inside TasksProvider");
  }
  return tasks;
}

export function useTasksDispatch() {
  const dispatch = useContext(TasksDispatchContext);
  if (dispatch === null) {
    throw new Error("useTasksDispatch must be used inside TasksProvider");
  }
  return dispatch;
}
~~~

Wrap only the part of the application that needs these tasks:

~~~jsx
import { TasksProvider } from "./tasks-context.jsx";
import TaskPage from "./TaskPage.jsx";

export default function App() {
  return (
    <TasksProvider>
      <TaskPage />
    </TasksProvider>
  );
}
~~~

A descendant can read the state and dispatch actions without receiving them through each intermediate component:

~~~jsx
import { useTasks, useTasksDispatch } from "./tasks-context.jsx";

function TaskCount() {
  const tasks = useTasks();
  const remaining = tasks.filter((task) => !task.completed).length;
  return <p>{remaining} tasks remaining</p>;
}

function RemoveTaskButton({ taskId }) {
  const dispatch = useTasksDispatch();
  return (
    <button
      type="button"
      onClick={() => dispatch({ type: "task/removed", id: taskId })}
    >
      Remove
    </button>
  );
}
~~~

Separate state and dispatch contexts when it helps the component structure. A component that only dispatches actions can subscribe to the dispatch context without reading the changing task array. The dispatch function from useReducer has a stable identity. Components that read the state context still render when that state value changes.

The custom Hooks give consumers one clear import and a useful error if they are accidentally rendered outside the provider. Using null as the context default makes a missing provider visible instead of silently returning an empty list that looks like valid application data.

For a small feature, keeping the reducer, contexts, provider, and custom Hooks together in one file is often enough. Split the module only when the feature grows or the code becomes easier to navigate in separate files.

---

## 7. Mistakes to avoid

- **Duplicating one value in multiple components:** the copies can disagree. Choose one owner and pass the value down with callbacks to report changes.
- **Moving state too high:** this makes unrelated components depend on updates they do not need. Use the closest common parent that coordinates the consumers.
- **Using context for every prop:** a few explicit props are easy to follow. Add context when there is a real deep-sharing need.
- **Mutating reducer state:** operations such as push, splice, or assigning to a task object change the previous state. Return new arrays and objects instead.
- **Putting side effects in the reducer:** reducers can be called more than once during development checks. Keep I/O, timers, random IDs, and DOM work in event handlers or the appropriate effect logic.
- **Expecting dispatch to return the new state:** dispatch schedules an update; it does not synchronously return the reducer result. Render from the state returned by the Hook or read it in a later handler.
- **Creating context inside a component:** createContext belongs at module scope so consumers and providers use the same context object.
- **Forgetting the provider:** consumers outside the matching provider receive the context default. A deliberate error in a custom Hook helps catch a misplaced component.
- **Storing values that can be calculated:** calculate counts, filtered results, and simple summaries from the current state during render unless there is a measured reason to cache them.

---

## 8. Practice and quick answers

### Practice

Build a small shopping basket shown in a page header and a product section.

1. Keep the basket state in the closest component shared by both areas.
2. Pass props and callbacks first. Add a product, change its quantity, and remove it.
3. Keep the item count and total price derived from the basket array.
4. If the update handlers become difficult to follow, move the related transitions into a reducer with actions such as item added, quantity changed, and item removed.
5. If many deeply nested components need the basket, provide the reducer state and dispatch through context. Keep the provider around the basket feature.
6. Confirm that an update creates new arrays and objects, and that the header and product section show the same basket.

### Quick answers

**Do I need context when two sibling components share state?**

Usually no. Lift the state to their common parent and pass props and callbacks. Consider context when values would otherwise pass through many layers or are needed by many descendants.

**Should every state update go through a reducer?**

No. useState is effective for simple independent values. A reducer is useful when related transitions are numerous enough that one explicit update function is easier to understand.

**Does context replace a reducer?**

No. Context distributes a value. A reducer calculates the next state. Combine them only when the feature needs both.

**Should all application state go in one context?**

No. Keep state close to its feature and create separate providers for separate concerns when that makes ownership clearer.

**Why does a consumer render after context changes?**

Consumers need the latest provided value. Keep provider scope sensible, and optimize only after measuring an actual performance issue.

## Key points

- Put shared state in the closest common owner and keep one source of truth.
- Use props for clear, nearby data flow; use context when many descendants need the same value.
- Use a reducer when related state transitions benefit from one pure, testable update function.
- Actions describe events; the reducer returns immutable next state.
- Reducer and context are complementary tools, not competing choices.

## Official references

- [Sharing state between components](https://react.dev/learn/sharing-state-between-components)
- [Passing data deeply with context](https://react.dev/learn/passing-data-deeply-with-context)
- [Extracting state logic into a reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
- [Scaling up with reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context)
- [useReducer reference](https://react.dev/reference/react/useReducer)
- [useContext reference](https://react.dev/reference/react/useContext)
