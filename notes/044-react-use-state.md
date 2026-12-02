# 044 - Manage Component State with useState

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, JSX, and event handlers. See [React components](020-react-components.md), [Handling events in React](025-handling-events-in-react.md), and [Introducing React Hooks](043-introduction-to-react-hooks.md).<br>
**Core idea:** `useState` asks React to remember a value for a component. Its setter provides the next value and tells React to render the component again.

<hr>

<a href="043-introduction-to-react-hooks.md"><img align="left" src="nav/previous-react-use-state.svg" alt="&#8592; Previous: Introducing React Hooks"></a>
<a href="045-react-use-effect.md"><img align="right" src="nav/next-react-use-effect.svg" alt="Next: Synchronize with external systems using useEffect &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Interactive pages need to remember things such as selected filters, open menus, and items a person has completed. A normal variable does not survive a component render and changing it does not refresh the screen. In this chapter, you will use `useState` to build a small reading shelf that can filter, update, and remove books.

---

## What you will learn

- Explain what state remembers and how a setter updates the screen.
- Choose a simple initial value and keep independent values in separate state variables.
- Use an updater function when the next value depends on the previous value.
- Read state as a snapshot for the current render.
- Replace objects and arrays instead of mutating them.
- Calculate values from state instead of storing duplicate information.

---

## Why a component needs state

A component's local variables are created again whenever React calls the component to render. Changing one does not ask React to render a new screen:

```jsx
function Counter() {
  let count = 0;

  function handleClick() {
    count += 1;
  }

  return <button onClick={handleClick}>Count: {count}</button>;
}
```

The click changes a local variable, but the displayed text stays the same. If the component renders for another reason, the function starts again and `count` returns to zero.

State solves both problems. React keeps the value between renders, and a state setter asks React to render the component with the next value. **State** is data a component remembers because changes to it should affect the interface.

---

## Declare state with useState

Import `useState` from React and call it at the top level of a function component:

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

`useState(0)` returns two values in an array:

1. `count` is the value for this render. It begins at `0`.
2. `setCount` is the function to call with the next value.

The names are a convention: pair a state name with a setter named `set` plus that name. The setter does not return the updated value. React calls the component again, and the next render reads the new `count`.

The initial value is used when this component is first created. Passing `0` on a later render does not reset state. For everyday values, the initial value can be a number, string, boolean, object, array, or `null`.

Call Hooks such as `useState` at the top level of a function component, before any conditional return. Keep the Hook calls in the same order on every render. The [Hooks introduction](043-introduction-to-react-hooks.md#follow-the-rules-of-hooks) explains why.

---

## Choose a value or an updater function

If the next value is already known, pass it directly:

```jsx
setName("Riya");
setIsOpen(false);
```

If the next value must be calculated from the current state, pass a function. React calls it with the pending state and uses its return value:

```jsx
setCount((currentCount) => currentCount + 1);
```

This is called an **updater function**. It should calculate the next value and return it without changing other data or causing side effects.

Updater functions are especially useful when more than one update is queued before React renders again. For example, these three calls build on one another:

```jsx
function addThree() {
  setCount((currentCount) => currentCount + 1);
  setCount((currentCount) => currentCount + 1);
  setCount((currentCount) => currentCount + 1);
}
```

Each updater receives the pending result from the previous updater, so one click adds three. If all three calls used `setCount(count + 1)`, each would read the same `count` from the current render and request the same next value.

For one direct update in a click handler, `setCount(count + 1)` is also valid. Choose the updater form when the new value depends on the previous value, or when several updates may be queued together.

---

## A render reads a snapshot

Every render gets its own snapshot of state. Calling a setter requests a future render; it does not rewrite variables in the event handler that is already running:

```jsx
function handleClick() {
  setCount((currentCount) => currentCount + 1);
  console.log(count); // This is still the value from this render.
}
```

The next render will use the new value. Avoid code that calls a setter and then expects the state variable in the same handler to have changed. If you need to perform an action with a value, calculate or capture that value explicitly rather than reading it back from state immediately after setting it.

React can group state updates from one event and render after the handler finishes. You usually do not need to force React to render between setter calls.

---

## Keep state small and calculate what you can

Use a separate state variable for each value that can change independently. For example, a selected filter and a list of books have different jobs:

```jsx
const [filter, setFilter] = useState("all");
const [books, setBooks] = useState(initialBooks);
```

Do not store values that can be calculated from the current state. If `readCount` is the number of books marked as read, calculate it during rendering:

```jsx
const readCount = books.filter((book) => book.isRead).length;
```

Keeping both `books` and a separate `readCount` state means every change must update both values correctly. Deriving the count avoids that synchronization bug. The same applies to filtered lists, totals, and labels that follow other state.

---

## Replace objects and arrays when they change

React state should be treated as read-only. Do not assign to an existing object or change an existing array in place. Create a new value and pass it to the setter.

### Update an object

State setters replace the whole state value. They do not automatically merge object properties. Use spread syntax to copy the old properties and override the one that changed:

```jsx
setProfile((currentProfile) => ({
  ...currentProfile,
  city: "Mysuru",
}));
```

The parentheses around the returned object are needed so JavaScript treats it as the expression returned by the arrow function. Spread makes a shallow copy. If you change a nested object, copy each level along the path:

```jsx
setProfile((currentProfile) => ({
  ...currentProfile,
  preferences: {
    ...currentProfile.preferences,
    theme: "dark",
  },
}));
```

### Update an array

Use array methods that return a new array. Common patterns include:

```jsx
// Add an item
setBooks((currentBooks) => [...currentBooks, newBook]);

// Replace one item
setBooks((currentBooks) =>
  currentBooks.map((book) =>
    book.id === changedBook.id ? changedBook : book
  )
);

// Remove matching items
setBooks((currentBooks) =>
  currentBooks.filter((book) => book.id !== removedBookId)
);
```

Avoid `push`, `splice`, sorting the existing array in place, or assigning to a property such as `book.isRead`. These change the old state value. For an item inside an array, make a new array and a new object for the item that changed.

---

## Build a reading shelf

Replace the contents of `src/App.jsx` in your React practice app with this complete example:

**`src/App.jsx`**

```jsx
import { useState } from "react";

const initialBooks = [
  { id: 1, title: "Small Gardens", author: "Nila Rao", isRead: true },
  { id: 2, title: "The Quiet Workshop", author: "Dev Mehta", isRead: false },
  { id: 3, title: "Maps for a Rainy Day", author: "Ira Sen", isRead: false },
];

export default function ReadingShelf() {
  const [books, setBooks] = useState(initialBooks);
  const [filter, setFilter] = useState("all");

  const readCount = books.filter((book) => book.isRead).length;
  const visibleBooks = books.filter((book) => {
    if (filter === "read") return book.isRead;
    if (filter === "unread") return !book.isRead;
    return true;
  });

  function toggleRead(bookId) {
    setBooks((currentBooks) =>
      currentBooks.map((book) =>
        book.id === bookId ? { ...book, isRead: !book.isRead } : book
      )
    );
  }

  function removeBook(bookId) {
    setBooks((currentBooks) =>
      currentBooks.filter((book) => book.id !== bookId)
    );
  }

  return (
    <main>
      <h1>My reading shelf</h1>
      <p aria-live="polite">
        {readCount} of {books.length} books marked as read
      </p>

      <div role="group" aria-label="Filter books">
        <button
          type="button"
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          All
        </button>{" "}
        <button
          type="button"
          aria-pressed={filter === "unread"}
          onClick={() => setFilter("unread")}
        >
          To read
        </button>{" "}
        <button
          type="button"
          aria-pressed={filter === "read"}
          onClick={() => setFilter("read")}
        >
          Read
        </button>
      </div>

      {visibleBooks.length === 0 ? (
        <p>No books match this filter.</p>
      ) : (
        <ul>
          {visibleBooks.map((book) => (
            <li key={book.id}>
              <h2>{book.title}</h2>
              <p>by {book.author}</p>
              <p>{book.isRead ? "Read" : "To read"}</p>
              <button type="button" onClick={() => toggleRead(book.id)}>
                {book.isRead ? "Mark as to read" : "Mark as read"}
              </button>{" "}
              <button type="button" onClick={() => removeBook(book.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
```

### Follow the state through the example

- `books` is an array of objects. `setBooks` replaces it after a book changes or is removed.
- `filter` is a string with three possible values. The filter buttons set it directly because each next value is already known.
- `readCount` and `visibleBooks` are calculated from state on every render. They are not extra state variables.
- `toggleRead` uses `map` to create a new array. It creates a new object only for the selected book and leaves the other books unchanged.
- `removeBook` uses `filter` to create an array without the selected book.
- Each list item uses its stable `book.id` as its key. The buttons have clear text and can be used with a keyboard.

### Run and check it

Start your React development server and open the local page. You should see three books, with one marked as read.

1. Choose **To read**. Only the two unread books should appear.
2. Mark one as read. The book's status and the count should update. It should disappear from the **To read** filter.
3. Choose **Read**. The updated book should now appear in that list.
4. Remove a book. The book disappears and the total count changes.
5. Remove all books in a filter. The page should show the empty message.

If the screen does not change after an action, check that the handler calls a setter and returns a new array. If the wrong book changes, check that every book has a unique `id` and that the `map` condition compares the intended `id`.

---

## Common mistakes

### Mutating an object and setting it back

This changes the existing object instead of creating a new state value:

```jsx
book.isRead = true;
setBooks(books);
```

Use `map` to make a new array and copy the changed book, as `toggleRead` does. React can compare state values to decide whether an update is needed, so reusing the same array or object can prevent the intended update from being recognized.

### Expecting object state to merge automatically

This replaces the object with only one property:

```jsx
setProfile({ city: "Mysuru" });
```

If the other properties should remain, include them in the next object with spread syntax.

### Storing a value that is already available

Avoid setting a second state variable for a count or filtered list that can be calculated from the current state. Calculate it during rendering so it cannot become out of sync.

### Calling a Hook conditionally

Do not place `useState` inside a condition, loop, event handler, or nested function. Call it at the top level of the component on every render.

---

## Practice

1. Add a fourth book to `initialBooks`. Confirm that the total changes and the filters include it.
2. Add a **Clear read books** button. Its handler should remove books marked as read by using `filter` and the `setBooks` updater form.
3. Add a text state value for a search query and filter titles by that query. Keep the visible result list derived from `books`, `filter`, and the query rather than storing another list in state.

Check your work by marking and removing books in different filters. The displayed count, status, and visible list should always describe the same `books` state.

---

## Quick questions

**Does calling a setter change the state variable in the current event handler?**

No. That handler keeps the snapshot from its render. The next render reads the updated state.

**When should I pass an updater function?**

Use one when the next value depends on the previous value. It is also useful when multiple updates to that value may be queued before a render.

**Does setting one property merge an object into the old state?**

No. The setter replaces the whole state value. Copy the old properties that you want to keep, then set the changed property.

**Can I change an array in place and then call its setter?**

Do not mutate state arrays. Return a new array using methods such as `map`, `filter`, or spread syntax.

---

## Summary

- `useState` gives a component a value that React remembers between renders and a setter that requests an update.
- Each render reads a snapshot. A setter does not rewrite the state variable in the running handler.
- Use an updater function when a next value depends on the previous value.
- Treat objects and arrays in state as read-only. Replace them with new values when they change.
- Calculate counts and filtered values from current state instead of storing duplicates.
- Call Hooks at the top level of a function component in the same order on every render.

<hr>

<a href="043-introduction-to-react-hooks.md"><img align="left" src="nav/previous-react-use-state.svg" alt="&#8592; Previous: Introducing React Hooks"></a>
<a href="045-react-use-effect.md"><img align="right" src="nav/next-react-use-effect.svg" alt="Next: Synchronize with external systems using useEffect &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
