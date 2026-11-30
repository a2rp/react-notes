# 003 - Conditional Rendering, Lists, and Keys

> **Level:** Beginner - **Section:** Build and interact with UI - **Prerequisites:** Chapters 001 and 002, JavaScript conditionals, arrays, and the map method
>
> **Goal:** Show the right UI for the current data, render collections from arrays, and give list items stable keys so React can track them as the collection changes.

## What you will learn

- How to choose between if, a ternary, and the logical AND operator when rendering conditions.
- How to show or omit a component.
- How to turn an array into JSX with map.
- Why keys matter, where they go, and how to choose stable keys.
- How to handle empty results and avoid common rendering bugs.

---

## 1. Describe the UI for the current inputs

A component should return the UI that matches its current props and state. Use ordinary JavaScript to decide what JSX to return. A condition in render is not a command to manually change the page; React updates the displayed result when the inputs change.

If a condition chooses between larger sections, use an if statement before the returned JSX:

~~~jsx
function Greeting({ isSignedIn }) {
  if (isSignedIn) {
    return <h1>Welcome back</h1>;
  }

  return <h1>Please sign in</h1>;
}
~~~

This is easy to read when the branches are substantial or have different setup. Each branch returns the element for its case.

---

## 2. Choose a conditional expression that stays readable

For two short alternatives inside JSX, use the ternary operator:

~~~jsx
function SaveStatus({ isSaved }) {
  return (
    <p>
      {isSaved ? "All changes saved" : "You have unsaved changes"}
    </p>
  );
}
~~~

For optional content, use the logical AND operator when the left side is a real boolean:

~~~jsx
function CartSummary({ itemCount }) {
  return (
    <section>
      <h2>Your cart</h2>
      {itemCount > 0 && <p>{itemCount} items in your cart</p>}
    </section>
  );
}
~~~

React does not render false, null, or undefined as visible text. It does render a number. Avoid writing a count directly as the left side of the AND expression when it can be zero, because the page will show 0. Compare explicitly, as above.

If there are several branches, compute the content before the return or use early returns. Avoid deeply nested ternaries; they are difficult to scan and easy to get wrong. An if statement cannot be inserted directly inside JSX braces because braces expect an expression, not a statement. Calculate a value first:

~~~jsx
function AccountStatus({ status }) {
  let message;

  if (status === "loading") {
    message = "Loading account...";
  } else if (status === "error") {
    message = "Could not load the account.";
  } else {
    message = "Account is ready.";
  }

  return <p>{message}</p>;
}
~~~

This example shows the JavaScript shape. Real data screens should present loading, error, and success states with suitable visual feedback and retry actions where appropriate. Chapter 010 covers data-fetching states.

---

## 3. Omit a component when there is nothing to show

A component may return null to render no visible UI:

~~~jsx
function OptionalNotice({ message }) {
  if (!message) {
    return null;
  }

  return <p className="notice">{message}</p>;
}
~~~

Use this when the component has a clear purpose but should be absent for some inputs. For a tiny condition, the parent can also render the component only when needed. Keep the condition close to the UI it controls so readers can understand why that part appears or disappears.

---

## 4. Render an array with map

When data contains a collection, use JavaScript map to return one JSX element per item. Store the data separately from its presentation:

~~~jsx
const tasks = [
  { id: "task-101", title: "Review pull request" },
  { id: "task-102", title: "Update project notes" },
];

function TaskList({ tasks = [] }) {
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>{task.title}</li>
      ))}
    </ul>
  );
}

function App() {
  return <TaskList tasks={tasks} />;
}
~~~

map creates a new array of results and does not change the original array. Each result above is an li. The surrounding ul is a single parent for the list. Use semantic list elements for a real list; for other collections, choose elements that match their meaning.

Before calling map, make sure the value is an array. If a collection is genuinely optional, a default such as tasks = [] can make that contract clear. Do not use an empty default to hide a loading or failed request; show those states separately.

Extract an item into a component when its markup or behavior is substantial:

~~~jsx
function TaskItem({ task }) {
  return (
    <li>
      <strong>{task.title}</strong>
      <span>{task.owner}</span>
    </li>
  );
}

function TaskList({ tasks = [] }) {
  return (
    <ul>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}
~~~

Put the key on the element returned directly from map. In this example, the returned element is TaskItem, so its parent list assigns the key there. Adding a key to the li inside TaskItem would not identify the TaskItem in the parent's array.

---

## 5. Give each sibling list item a stable key

A key tells React which rendered item corresponds to which data item as the list changes. With stable keys, React can match items when another item is inserted, removed, or moved. This helps preserve the right component state and DOM input values with the right item.

Prefer a stable ID that already belongs to the data, such as a database ID or a unique slug:

~~~jsx
tasks.map((task) => <TaskItem key={task.id} task={task} />);
~~~

Keys need to be unique among elements in the same list of siblings. They do not have to be globally unique across the whole application. A key should stay the same for the same logical item between renders. Do not generate random keys during rendering.

The array index is usually a poor key when items can be inserted, removed, reordered, or filtered:

~~~jsx
// Avoid for a collection that can change:
tasks.map((task, index) => <TaskItem key={index} task={task} />);
~~~

If the first item is removed, the next item shifts into index zero. React may then associate the old first component's local state or input value with the wrong task. Use an index only for a truly static list that will never be reordered, filtered, inserted into, or deleted from. If the data has no stable identity and can change, decide how to add an ID when the item is created rather than creating a new one during rendering.

key is a special React attribute. The child component cannot read it as a prop. If the child also needs the ID, pass it separately:

~~~jsx
<TaskItem key={task.id} id={task.id} task={task} />
~~~

---

## 6. Filter and order data before rendering

Use normal JavaScript array methods to choose which items to show. For example, filter completed tasks, then map the remaining items:

~~~jsx
function OpenTaskList({ tasks }) {
  const openTasks = tasks.filter((task) => !task.completed);

  if (openTasks.length === 0) {
    return <p>No open tasks.</p>;
  }

  return (
    <ul>
      {openTasks.map((task) => (
        <li key={task.id}>{task.title}</li>
      ))}
    </ul>
  );
}
~~~

Filtering keeps each task's original ID, so its key stays stable even when visible positions change. When sorting, copy the array first because sort mutates the array it receives:

~~~jsx
const sortedTasks = [...tasks].sort((first, second) =>
  first.title.localeCompare(second.title),
);
~~~

Do not mutate props or state arrays with methods such as sort, reverse, push, or splice. Chapter 006 covers safe updates to arrays and objects.

---

## 7. Give empty and filtered results a useful message

An empty collection should not leave a confusing blank area. Decide what an empty list means in context:

- No data exists yet: explain what the user can do next.
- A filter has no matches: explain that no items match and offer a way to clear or change the filter.
- Data is being requested: show a loading state rather than claiming there are no items.
- A request failed: explain the issue and provide a retry path when possible.

Keep the condition and message connected to the reason the list is empty:

~~~jsx
function SearchResults({ results, query }) {
  if (results.length === 0) {
    return <p>No results found for {query}.</p>;
  }

  return (
    <ul>
      {results.map((result) => (
        <li key={result.id}>{result.title}</li>
      ))}
    </ul>
  );
}
~~~

If a component must distinguish loading, failure, no data, and loaded data, use clear branches rather than treating every empty array as the same state. The meaning of those states is covered more fully in chapter 010.

---

## 8. Render multiple sibling elements for one item

Sometimes one array item produces more than one sibling element. Use a keyed Fragment to group them without adding a DOM wrapper:

~~~jsx
import { Fragment } from "react";

function ContactList({ contacts }) {
  return (
    <dl>
      {contacts.map((contact) => (
        <Fragment key={contact.id}>
          <dt>{contact.name}</dt>
          <dd>{contact.email}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
~~~

The short Fragment syntax cannot receive a key. Import Fragment when a mapped item needs a key but should not add an element to the DOM. If an actual semantic wrapper is appropriate, use that element and put the key on it instead.

---

## 9. Common mistakes and their fixes

| Mistake | Better approach |
| --- | --- |
| Using the count directly with the AND operator when it can be zero | Compare explicitly, such as itemCount greater than zero, so 0 does not appear in the page. |
| Using a nested ternary for many UI states | Use early returns or calculate a clearly named value before the JSX. |
| Calling map but forgetting to return an element | Use an expression body or explicitly return JSX from the callback. |
| Adding the key inside the item component | Put the key on the element returned directly from the parent's map. |
| Using array position as a key for a changing list | Use a stable ID tied to each data item. |
| Creating random keys while rendering | Assign an ID when the item is created and keep it with that item. |
| Reusing one hard-coded key for every row | Ensure sibling keys are distinct within the list. |
| Expecting the component to receive its key as a prop | Pass the ID separately if the component needs it. |
| Sorting a prop array directly | Copy the array before sorting, or derive the order without mutation. |
| Showing a blank screen for an empty result | Render a useful empty state that explains what happened. |

---

## 10. Practice: build a filterable task list

Create a list of task objects with stable IDs, titles, and a completed flag. Build a component that:

1. Shows only incomplete tasks.
2. Renders one list item per task with a stable key.
3. Shows a useful message when there are no incomplete tasks.
4. Sorts by title without changing the original array.
5. Uses a TaskItem component if the item markup becomes substantial.

Test the list with an empty array, one task, several tasks, duplicate-looking titles with different IDs, and tasks in a different order. Confirm that each task still has its own key and that the empty message matches the data.

---

## Questions beginners often ask

### Do keys need to be unique everywhere?

No. Keys need to distinguish siblings in the same rendered list. A key can be reused in a different list elsewhere.

### Can I use the item title as the key?

Only if it is guaranteed to be unique among siblings and stable if the title changes. A stable ID is usually safer because titles can be duplicated or edited.

### Why is the array index risky?

After inserting, deleting, filtering, or reordering items, an item's index can point to a different item. React may then preserve state or input values for the wrong row.

### Does a key get passed into the item component?

No. React uses it to identify the element. Pass a separate ID prop if the component needs the item's ID for its own display or behavior.

### Should a conditional list use filter or a ternary?

Use filter when selecting which array items to include, and a ternary or early return when choosing between UI branches. These tools solve different parts of the rendering task and can be combined.

---

## Key points

- Use if for larger branches, a ternary for two short alternatives, and the logical AND operator for optional content with a boolean condition.
- Remember that zero is rendered, so compare counts explicitly before using the logical AND operator.
- Use map to turn collection data into JSX and put a stable key on each returned sibling element.
- Prefer IDs from the data. Avoid index keys for collections that can change.
- A key is for React's list tracking and is not automatically a prop.
- Make empty results clear, and do not mutate arrays while deriving display order.

## Related chapters

- Previous: [002 - Components, Props, and Composition](002-components-props-and-composition.md)
- Next: [004 - Events and User Interactions](004-events-and-user-interactions.md)
- Related: [006 - State and Immutable Updates](006-state-and-immutable-updates.md)
- Related: [010 - Fetching Data and Handling Async UI States](010-fetching-data-and-async-ui.md)

## Official references

- [Conditional Rendering](https://react.dev/learn/conditional-rendering)
- [Rendering Lists](https://react.dev/learn/rendering-lists)
- [JavaScript in JSX with Curly Braces](https://react.dev/learn/javascript-in-jsx-with-curly-braces)
- [Describing the UI](https://react.dev/learn/describing-the-ui)
