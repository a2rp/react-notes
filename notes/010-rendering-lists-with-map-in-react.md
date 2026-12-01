# 010 - Render Lists with map() in React

**Course section:** JavaScript for React<br>
**Prerequisites:** Arrays, arrow functions, JSX, and function components.<br>
**Core idea:** Use `map()` to turn each item in an array into a JSX element, and give every rendered sibling a stable `key` so React can track items when the list changes.

<hr>

<a href="009-javascript-variables-in-react.md"><img align="left" src="nav/previous-javascript-variables.svg" alt="&#8592; Previous: JavaScript variables in React"></a>
<a href="011-javascript-destructuring-in-react.md"><img align="right" src="nav/next-javascript-destructuring.svg" alt="Next: JavaScript destructuring in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Product catalogs, menus, comments, and search results all show repeated UI from collections of data. Writing one JSX element by hand for every item becomes difficult to maintain. JavaScript's `map()` method lets a component create the elements from an array, while React uses a `key` to keep track of each item as the list changes.

In this chapter, you will build a small workshop inventory list from JavaScript data, handle an empty list, and learn how to choose keys that remain attached to the same item.

---

## What you will learn

- Explain what `map()` takes and what it returns.
- Render an array of strings and an array of objects in JSX.
- Add a stable `key` to each item returned from a list.
- Choose a data ID instead of an array position for a changing list.
- Render multiple related elements and nested collections with the right keys.
- Filter data before rendering it and show a useful empty state.
- Sort a displayed list without changing the source array.
- Diagnose common mistakes such as missing returns and using `forEach()` to make JSX.

---

## What `map()` does

`map()` calls a function once for each item in an array. It puts each callback's returned value into a new array and returns that new array. The original array is not changed by `map()` itself.

```js
const temperatures = [12, 18, 23];
const labels = temperatures.map((temperature) => `${temperature} C`);

console.log(labels); // ["12 C", "18 C", "23 C"]
console.log(temperatures); // [12, 18, 23]
```

The callback receives the current item. It can also receive the item's index and the original array:

```js
const labels = temperatures.map((temperature, index) => `${index + 1}. ${temperature} C`);
```

Most React lists only need the item. Use the index when the display needs a position, such as numbering a fixed list. The third callback argument, the source array, is rarely needed in a component.

`map()` is useful when you want one output value for each input item. If you only want to perform an action and do not need a returned array, use a loop or `forEach()` instead.

---

## Render a simple list in JSX

For a short list of strings, call `map()` inside the JSX braces and return one element for each value:

```jsx
const workshopAreas = ["Wood shop", "Repair bench", "Paint room"];

function WorkshopAreas() {
  return (
    <ul>
      {workshopAreas.map((area) => (
        <li key={area}>{area}</li>
      ))}
    </ul>
  );
}
```

The expression inside `{}` is JavaScript. `map()` returns an array of `<li>` elements, and React renders those elements as children of the `<ul>`. The string is suitable as a key here because every area name is unique and does not change.

For real data, names can repeat or change. Use a stable ID from the data instead of relying on the displayed text.

---

## Render a list of objects

An object can hold all the values needed to display one row. Keep a stable `id` on each object, then use the object in the callback:

**File: `src/App.jsx`**

```jsx
const workshopItems = [
  {
    id: "clamp-set",
    name: "Clamp set",
    category: "Woodworking",
    available: true,
  },
  {
    id: "soldering-kit",
    name: "Soldering kit",
    category: "Electronics",
    available: false,
  },
  {
    id: "hand-plane",
    name: "Hand plane",
    category: "Woodworking",
    available: true,
  },
];

export default function App() {
  return (
    <main>
      <h1>Workshop inventory</h1>
      <ul>
        {workshopItems.map((item) => (
          <li key={item.id}>
            <h2>{item.name}</h2>
            <p>Category: {item.category}</p>
            <p>{item.available ? "Available" : "Checked out"}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

Place this component in the Vite project's `src/App.jsx`. It uses the existing app entry point from earlier chapters, so no additional package or import is needed. The browser should show a heading and three inventory entries. The second entry says `Checked out` because its `available` value is `false`.

Each callback returns one `<li>`. The `key` belongs on that outer returned element. If the callback returns a component instead, put the key on that component:

```jsx
{workshopItems.map((item) => (
  <InventoryRow key={item.id} item={item} />
))}
```

`key` is for React's list tracking. It is not passed to `InventoryRow` as a prop. The separate `item` prop provides the data to the component.

---

## Render multiple elements for one item

Sometimes one data item needs to produce more than one neighboring element. For example, a glossary entry may need both a term and its definition. A Fragment groups those elements without adding an extra DOM element:

```jsx
import { Fragment } from "react";

const workshopTerms = [
  { id: "vise", term: "Bench vise", meaning: "A clamp fixed to a workbench." },
  { id: "awl", term: "Awl", meaning: "A pointed tool for marking or starting holes." },
];

function WorkshopGlossary() {
  return (
    <dl>
      {workshopTerms.map((entry) => (
        <Fragment key={entry.id}>
          <dt>{entry.term}</dt>
          <dd>{entry.meaning}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
```

The short Fragment syntax `<>...</>` cannot receive a key. Use the named `Fragment` import when a mapped item needs a key but should not add a wrapper to the HTML. If a semantic wrapper such as `<li>` or `<article>` fits the markup, put the key on that wrapper instead.

---

## Render nested lists

When each parent item contains its own collection, map each array at the place where it is displayed. Every mapped level needs a stable key on its own returned element:

```jsx
const workshopSections = [
  {
    id: "woodworking",
    name: "Woodworking",
    items: [
      { id: "clamps", name: "Clamp set" },
      { id: "plane", name: "Hand plane" },
    ],
  },
  {
    id: "electronics",
    name: "Electronics",
    items: [{ id: "soldering-kit", name: "Soldering kit" }],
  },
];

function WorkshopCatalog() {
  return (
    <div>
      {workshopSections.map((section) => (
        <section key={section.id}>
          <h2>{section.name}</h2>
          <ul>
            {section.items.map((item) => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
```

The section key identifies each outer section among its siblings. The item key identifies an item in that section's list. Keys only need to be unique among the siblings in the same list, so separate sections can each have an item with the same local ID if those IDs are not shared in the same list.

---

## Why React needs a stable key

A `key` tells React which rendered sibling corresponds to which data item. When an item is inserted, removed, or moved, React can use the key to match the previous item with the current one. Use a stable value that belongs to the item, usually a database ID or another ID saved with the data.

Keys need to be unique among siblings in the same rendered list. They do not need to be unique across the whole application. A key should also stay the same between renders for the same item.

Avoid using the array index for a list that can be sorted, inserted into, or deleted from:

```jsx
{workshopItems.map((item, index) => (
  <li key={index}>{item.name}</li>
))}
```

If an item is inserted at the beginning, the indexes of all following items change. React can then associate an existing row with a different item. This can cause confusing behavior when rows contain state or user input. A permanent item ID does not shift when the order changes:

```jsx
{workshopItems.map((item) => (
  <li key={item.id}>{item.name}</li>
))}
```

Do not generate a key during rendering with `Math.random()` or a new ID call. It changes on every render, so React treats each row as a new item and may recreate its DOM and lose input state. Create an ID when the item is created, store it with that item, and reuse it while rendering.

---

## Filter first when only some items should appear

`filter()` keeps the items that pass a condition. Chain it before `map()` when a screen should render only matching data:

```jsx
const availableItems = workshopItems.filter((item) => item.available);

const availableRows = availableItems.map((item) => (
  <li key={item.id}>{item.name}</li>
));
```

`availableRows` contains only the two available items. Neither `filter()` nor `map()` changes `workshopItems`; each returns a new array. This makes the data flow easy to follow: first select the records, then turn those records into JSX.

You can also write the same operation as a chain:

```jsx
{workshopItems
  .filter((item) => item.available)
  .map((item) => (
    <li key={item.id}>{item.name}</li>
  ))}
```

Use a separate variable when the chain becomes difficult to read or when the filtered list is used more than once.

---

## Sort a list without changing the source

JavaScript's `sort()` changes the array it is called on. When the source array is state, a prop, or shared data, sorting it directly changes that array. Make a copy first, then sort the copy:

```jsx
const sortedItems = [...workshopItems].sort((first, second) =>
  first.name.localeCompare(second.name)
);

const sortedRows = sortedItems.map((item) => (
  <li key={item.id}>{item.name}</li>
));
```

The spread syntax creates a new array, so `sort()` changes only the copy. Continue using the item's stable ID for its key. Sorting changes positions, which is one reason an array index is not a reliable key.

---

## Show an empty state

Calling `map()` on an empty array returns an empty array, so React renders no list items. Add a message when an empty list would otherwise leave the user unsure what happened:

```jsx
{workshopItems.length === 0 ? (
  <p>No workshop items have been added yet.</p>
) : (
  <ul>
    {workshopItems.map((item) => (
      <li key={item.id}>{item.name}</li>
    ))}
  </ul>
)}
```

Try temporarily changing `workshopItems` to `[]`. The list should be replaced by the message. This condition also works when the data comes from props or state instead of a constant in the file.

---

## Common list rendering mistakes

| Mistake | What happens | Fix |
| --- | --- | --- |
| Leaving off `key` | React warns that a list child has no key | Add a stable ID as the key on the outer returned element |
| Using an array index for a changing list | After insertions or reordering, a key may point to a different item | Use an ID that stays with the item |
| Returning several adjacent JSX elements for one item | JSX needs one returned root element for the item | Put the item's content inside one parent element, such as its `<li>` |
| Using braces in an arrow callback but forgetting `return` | Each callback result is `undefined`, so no row appears | Add `return` or use a concise expression body with parentheses |
| Using `forEach()` to create list elements | `forEach()` returns `undefined`, not an array of JSX | Use `map()` when each item should produce an element |
| Calling `map()` only for side effects | The new array is ignored and the code hides its purpose | Use a loop or `forEach()` for side effects |

When an arrow function uses braces, it has a block body and needs an explicit `return`:

```jsx
const rows = workshopItems.map((item) => {
  return <li key={item.id}>{item.name}</li>;
});
```

With parentheses, the JSX is returned implicitly:

```jsx
const rows = workshopItems.map((item) => (
  <li key={item.id}>{item.name}</li>
));
```

Both forms work. The concise form is common when a callback returns one JSX expression.

---

## Practice

1. Add another workshop object with a unique `id`, a name, category, and availability. Confirm it appears as one more list item.
2. Change one object's `available` value and confirm its label changes without changing the rendering code.
3. Build a list of available item names by filtering and then mapping. Confirm checked-out items are not included.
4. Temporarily set the data to an empty array and check that the empty-state message appears.
5. Give two objects the same `id`, then correct the duplicate. Keys should be unique among rendered siblings.
6. Replace `item.id` with the array index, then reorder the data. Explain why the ID is the safer key for lists that can change order.
7. Render a glossary term and definition for each entry using a keyed `Fragment`.
8. Add a nested category and item list. Give each mapped level a key from its data.
9. Sort the inventory alphabetically without changing the original array.

---

## Quick self-check

1. What does `map()` return?
2. Where should the key go when a callback returns an `<li>`?
3. Why can an array index be a poor key when list items can move or be deleted?
4. Is `key` available as a prop inside the child component?
5. What is the practical difference between `map()` and `forEach()` when rendering JSX?

**Answers:** `map()` returns a new array containing each callback result. Put the key on the outer JSX element returned for each item. An index can refer to a different item after the list order changes. React uses `key` internally and does not pass it as a prop, so pass an ID separately if the child needs it. `map()` returns an array that React can render; `forEach()` does not return a mapped array.

---

## Summary

- Use `map()` to create one JSX result for each item in an array.
- Return the element from every callback, using either an expression body or an explicit `return`.
- Put a stable key on the outer element returned for each item.
- Use a keyed `Fragment` when one item needs multiple sibling elements without an extra DOM wrapper.
- Prefer IDs that belong to the data over array indexes for lists that can change.
- Use `filter()` before `map()` when only some items should render.
- Give each nested list its own stable keys and copy an array before sorting it.
- Add an empty state when rendering no items would be unclear to the user.
- Use `forEach()` or a loop for side effects, not to create an array of JSX.

You can now render data-driven lists and choose keys that help React preserve each item's identity as the list changes.

<hr>

<a href="009-javascript-variables-in-react.md"><img align="left" src="nav/previous-javascript-variables.svg" alt="&#8592; Previous: JavaScript variables in React"></a>
<a href="011-javascript-destructuring-in-react.md"><img align="right" src="nav/next-javascript-destructuring.svg" alt="Next: JavaScript destructuring in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
