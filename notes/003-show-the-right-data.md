# 003 - Show the Right Data

**Level:** Beginner<br>
**Course section:** Core foundations<br>
**Prerequisites:** Basic JavaScript arrays, objects, functions, conditionals, HTML, CSS, a terminal, and npm<br>
**Core idea:** React renders the JSX your component returns. Use ordinary JavaScript conditions to choose what appears, and use arrays with `map()` and stable `key` values to render collections.

This chapter is self-contained. It does not require an earlier React lesson. It explains the JavaScript and React ideas used to build a workshop list, filter its data, show useful empty states, and keep each list item connected to the right data when the collection changes.

**Version note:** The examples use stable React function components, JSX, and ordinary JavaScript. They do not use experimental APIs or TypeScript.

---

## What you will learn

By the end of this chapter, you should be able to:

- Choose between an `if` statement, a ternary, and `&&` for conditional UI.
- Render an array as repeated JSX with `map()`.
- Filter data before rendering it.
- Add a useful key to each item in a rendered list.
- Explain why array indexes and random values are usually poor keys.
- Show loading, empty, filtered-empty, and populated UI intentionally.
- Understand that a key helps React preserve or reset a component's identity.

---

## Start a standalone practice app

If you already have a Vite React app, use it. Otherwise, create one:

```bash
npm create vite@latest openbench-list -- --template react
cd openbench-list
npm install
npm run dev
```

Open the local address printed by Vite. Keep the development server running while you edit. Replace `src/main.jsx`, `src/App.jsx`, and `src/index.css` with the examples in this chapter. The Vite template already has an HTML element with `id="root"` and loads `src/main.jsx`. Use the development server rather than opening a JSX file directly.

A React component is a capitalized JavaScript function that returns JSX. JSX can include JavaScript expressions inside braces, for example `{2 + 2}`. A parent can pass values to a component through **props**. The child receives those values in one object, often read with parameter destructuring:

```jsx
function WorkshopNotice({ title, isReady }) {
  return (
    <p>
      {title}: {isReady ? 'Ready' : 'Preparing'}
    </p>
  );
}

function App() {
  return <WorkshopNotice title="UI basics" isReady={true} />;
}
```

`title="UI basics"` passes a string. `isReady={true}` passes a JavaScript boolean. This is enough React component and JSX syntax to follow the examples below. The complete app uses one component named `App` so the focus stays on conditions, arrays, and keys.

---

## Choose what to render with conditions

A React component can return different JSX depending on ordinary JavaScript conditions. There is no special React-only condition syntax. Choose the form that makes the decision easiest to read.

### Use an if statement for larger branches

Use an `if` statement when a component has distinct states or when the condition needs more than a small inline expression:

```jsx
function WorkshopNotice({ isLoading, hasError, workshops }) {
  if (isLoading) {
    return <p>Loading workshops...</p>;
  }

  if (hasError) {
    return <p>We could not load workshops. Try again shortly.</p>;
  }

  if (workshops.length === 0) {
    return <p>No workshops are available yet.</p>;
  }

  return <p>Choose a workshop below.</p>;
}
```

Each early `return` finishes this component's render for the current call. Only the first matching branch is used. The order is meaningful: loading and error states are handled before checking the loaded data.

Use this approach for separate page states such as loading, failure, no results, and success. It is often clearer than nesting several inline conditions inside JSX.

### Use a ternary for either-or content

The conditional operator has the form `condition ? valueWhenTrue : valueWhenFalse`. It is useful when either one thing or another should appear:

```jsx
<p>
  {workshop.isFull ? 'This session is full' : 'Seats are available'}
</p>
```

Both branches must be expressions. A ternary returns the value from the selected branch, which can be text, a number, or JSX.

For a larger branch, put the JSX on multiple lines:

```jsx
{hasResults ? (
  <WorkshopList workshops={workshops} />
) : (
  <p>No workshops match this filter.</p>
)}
```

Avoid stacking ternaries inside ternaries. When the logic becomes hard to scan, calculate a value before the return or use `if` statements.

### Use && when content is optional

Use `condition && <Something />` when the condition should show an element or show nothing:

```jsx
{workshop.isFeatured && <span>Featured</span>}
```

JavaScript returns the right-hand side of `&&` only when the left side is truthy. When it is false, the expression evaluates to that false value and React renders no visible content for it.

Be careful when the condition is a number. If it is zero, React renders the number `0`:

```jsx
{workshops.length && <WorkshopList workshops={workshops} />}
```

When `workshops.length` is zero, the page displays `0`. Write the intended comparison instead:

```jsx
{workshops.length > 0 && <WorkshopList workshops={workshops} />}
```

Use `&&` for a small optional detail, not as a substitute for a complete empty state. If a person needs to know why a list is empty, show a message.

### Return nothing for an intentionally absent element

A component may return `null` when it has no UI to show:

```jsx
function FeaturedLabel({ featured }) {
  if (!featured) {
    return null;
  }

  return <span className="featured-label">Featured</span>;
}
```

Use `null` when the component itself has no output for the current input. For a collection that may be empty, a visible empty-state message is usually more helpful.

---

## Render an array with map

A JavaScript array stores an ordered collection of values. A common UI task is to turn each data record into one repeated piece of JSX. The array method `map()` calls a function for every item and returns a new array containing each result.

Given this data:

```js
const topics = ['Layout', 'Forms', 'Accessibility'];
```

Map each topic to an element:

```jsx
const topicItems = topics.map((topic) => (
  <li key={topic}>{topic}</li>
));
```

Then place the resulting JSX array inside a parent element:

```jsx
<ul>{topicItems}</ul>
```

For objects, use the current record's fields:

```jsx
const workshopItems = workshops.map((workshop) => (
  <li key={workshop.id}>
    <h2>{workshop.title}</h2>
    <p>{workshop.description}</p>
  </li>
));
```

The callback passed to `map()` runs once per item. Its returned JSX becomes that item's UI. In this example the callback uses parentheses around JSX, so the arrow function returns the JSX expression implicitly.

If you use curly braces for a callback body, include an explicit `return`:

```jsx
const workshopItems = workshops.map((workshop) => {
  return <li key={workshop.id}>{workshop.title}</li>;
});
```

Without `return`, a block-bodied callback returns `undefined`, so that item produces no JSX.

Use semantic HTML for the kind of collection you are presenting. An ordered or unordered collection should usually use `<ol>` or `<ul>` with `<li>` children. Use a `<div>` when the content is a collection of layout cards rather than a meaningful list. The correct structure depends on the content, and should make sense to people using assistive technology.

---

## Give every mapped item a stable key

A **key** is a special string or number that identifies one item among its siblings in a rendered collection. Add it to the outermost JSX element returned for each mapped item:

```jsx
{workshops.map((workshop) => (
  <article key={workshop.id}>
    <h2>{workshop.title}</h2>
  </article>
))}
```

In a workshop dataset, an ID that is unique and stays attached to that workshop is a good key. The same key can appear in a different, separate list. Keys need to be unique among siblings in the same rendered collection, not across the whole application.

A key should be:

- **Unique among siblings:** Two items in one list must not have the same key.
- **Stable:** The same data item should have the same key on later renders.
- **Available from the data:** Prefer an existing database or domain ID.

Keys let React match an item in the new render with the corresponding item from the prior render. If an item is inserted, removed, or moved, a stable key tells React which item is which. React can then update the correct UI and preserve the correct component state.

### Why an array index can cause bugs

The second argument to a `map()` callback is the item's current index:

```jsx
workshops.map((workshop, index) => (
  <article key={index}>{workshop.title}</article>
))
```

An index is tied to the current position, not the identity of the workshop. If a new item is inserted at the beginning or the list is sorted, the item at index `0` now represents different data. React may associate existing component state or browser input with the wrong record.

An index key can be acceptable for a truly static list whose items will never be inserted, removed, reordered, or filtered. For normal data-driven lists, use a stable ID instead. Do not use the index just to silence the key warning.

### Why random keys are worse

Do not generate a new value as the key while rendering:

```jsx
{workshops.map((workshop) => (
  <article key={Math.random()}>{workshop.title}</article>
))}
```

A random key changes on every render. React treats each item as new, discards the previous item, and creates another one. This can lose input, reset local state, and do unnecessary work. Create or receive a stable ID when the data item is created, then store that ID with the item.

### key is not an ordinary prop

React consumes `key` for its own list tracking. The component cannot read it as `props.key`. If a child also needs the record's ID, pass it under a separate prop name:

```jsx
<WorkshopCard key={workshop.id} workshopId={workshop.id} />
```

Here `key` is for React, and `workshopId` is data supplied to the component.

### Lists that return multiple sibling elements

If one data item needs to return several adjacent elements, group them in a keyed Fragment. The shorthand `<>...</>` cannot receive a key, so import and use the explicit `Fragment` component:

```jsx
import { Fragment } from 'react';

const rows = workshops.map((workshop) => (
  <Fragment key={workshop.id}>
    <h2>{workshop.title}</h2>
    <p>{workshop.description}</p>
  </Fragment>
));
```

Use a normal wrapper element if the page structure needs that element. A Fragment groups elements for React without adding another DOM node.

---

## Filter data before mapping it

The array method `filter()` returns a new array with the items that pass a condition. Combine it with `map()` to show only matching records:

```jsx
const designWorkshops = workshops.filter(
  (workshop) => workshop.topic === 'design',
);

const designCards = designWorkshops.map((workshop) => (
  <article key={workshop.id}>
    <h2>{workshop.title}</h2>
  </article>
));
```

You can also chain the methods when the transformation is simple:

```jsx
const designCards = workshops
  .filter((workshop) => workshop.topic === 'design')
  .map((workshop) => (
    <article key={workshop.id}>
      <h2>{workshop.title}</h2>
    </article>
  ));
```

Filtering first makes the intention clear: select the records, then make UI from those records. `filter()` does not change the original array. Keep source data unchanged and derive the visible array from it.

A UI filter usually has a selected value. This chapter uses a constant so you can focus on the data transformation. A later state lesson will show how a person can change the selected filter with a control. For now, change the value in the example and see how the result changes.

---

## Build the complete workshop list

This example uses an original OpenBench workshop dataset. It shows conditions, mapping, filtering, stable keys, and an empty state in one small app. Change `activeTopic` to `'design'`, `'frontend'`, or `'backend'` to try other results. The backend filter intentionally has no matching workshops.

Create or replace `src/main.jsx`:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('The page is missing its #root element.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Create or replace `src/App.jsx`:

```jsx
const workshops = [
  {
    id: 'layout-basics',
    title: 'Plan a clear page layout',
    description: 'Arrange headings, details, and actions into a page people can scan.',
    topic: 'design',
    isFeatured: true,
    isFull: false,
  },
  {
    id: 'react-first-screen',
    title: 'Build your first React screen',
    description: 'Turn a small set of workshop details into a useful interface.',
    topic: 'frontend',
    isFeatured: false,
    isFull: true,
  },
  {
    id: 'accessible-forms',
    title: 'Make a friendly signup form',
    description: 'Use labels and helpful field instructions for a short registration form.',
    topic: 'design',
    isFeatured: false,
    isFull: false,
  },
  {
    id: 'browser-devtools',
    title: 'Explore browser developer tools',
    description: 'Inspect a page and learn where to look when something behaves unexpectedly.',
    topic: 'frontend',
    isFeatured: true,
    isFull: false,
  },
];

const activeTopic = 'all';

export default function App() {
  const visibleWorkshops = workshops.filter((workshop) => (
    activeTopic === 'all' || workshop.topic === activeTopic
  ));

  let resultsMessage;

  if (visibleWorkshops.length === 0) {
    resultsMessage = 'No workshops match this topic yet.';
  } else if (visibleWorkshops.length === 1) {
    resultsMessage = 'Showing 1 workshop.';
  } else {
    resultsMessage = 'Showing ' + visibleWorkshops.length + ' workshops.';
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">OpenBench / Learn together</p>
        <h1>Upcoming workshops</h1>
        <p className="intro">
          Browse practical sessions and find one that fits what you want to learn.
        </p>
      </header>

      <section aria-labelledby="workshops-heading">
        <div className="section-heading">
          <h2 id="workshops-heading">Workshop schedule</h2>
          <p className="result-count" aria-live="polite">
            {resultsMessage}
          </p>
        </div>

        {visibleWorkshops.length > 0 ? (
          <ul className="workshop-list">
            {visibleWorkshops.map((workshop) => (
              <li className="workshop-card" key={workshop.id}>
                <div className="card-topline">
                  <span className="topic-tag">{workshop.topic}</span>

                  {workshop.isFeatured && (
                    <span className="featured-tag">Featured</span>
                  )}
                </div>

                <h3>{workshop.title}</h3>
                <p className="description">{workshop.description}</p>

                <p className={workshop.isFull ? 'status status-full' : 'status'}>
                  {workshop.isFull ? 'Fully booked' : 'Seats available'}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state" role="status">
            No workshops match this topic yet. Try another topic.
          </p>
        )}
      </section>
    </main>
  );
}
```

Create or replace `src/index.css`:

```css
:root {
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  color: #edf3ff;
  background: #09111f;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
  background:
    radial-gradient(ellipse at 12% 0%, #1b3154 0, transparent 42%),
    #09111f;
}

.page {
  width: min(100% - 2rem, 68rem);
  margin-inline: auto;
  padding-block: clamp(3rem, 8vw, 6rem);
}

.page-header {
  max-width: 44rem;
  margin-block-end: 3rem;
}

.eyebrow {
  margin: 0;
  color: #9bc4ff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0.8rem 0 1rem;
  font-size: clamp(2.5rem, 7vw, 4.5rem);
  line-height: 1;
  letter-spacing: -0.05em;
}

.intro,
.description {
  color: #bdcbe0;
  line-height: 1.7;
}

.intro {
  max-width: 55ch;
  font-size: 1.1rem;
}

.section-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-block-end: 1.25rem;
}

.section-heading h2 {
  margin: 0;
  font-size: 1.35rem;
}

.result-count {
  margin: 0;
  color: #a9bad2;
  font-size: 0.9rem;
}

.workshop-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.15rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.workshop-card {
  min-width: 0;
  padding: clamp(1.25rem, 3vw, 1.75rem);
  border: 1px solid #31435d;
  border-radius: 1rem;
  background: linear-gradient(145deg, #17243a, #101a2a 72%);
  box-shadow: 0 1.25rem 3.5rem rgb(0 0 0 / 18%);
}

.card-topline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.topic-tag,
.featured-tag {
  display: inline-flex;
  align-items: center;
  min-height: 1.8rem;
  padding: 0.3rem 0.65rem;
  border: 1px solid #3c5475;
  border-radius: 999px;
  color: #c7d9f3;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: capitalize;
}

.featured-tag {
  border-color: #6a529c;
  color: #d8c6ff;
}

.workshop-card h3 {
  margin: 1rem 0 0.45rem;
  font-size: 1.35rem;
  line-height: 1.3;
}

.description {
  margin-block: 0;
}

.status {
  display: inline-flex;
  margin: 1.15rem 0 0;
  padding: 0.4rem 0.65rem;
  border-radius: 0.5rem;
  background: #153b31;
  color: #a8f0ce;
  font-size: 0.85rem;
  font-weight: 650;
}

.status-full {
  background: #452b30;
  color: #ffc3c8;
}

.empty-state {
  margin: 0;
  padding: 1.25rem;
  border: 1px dashed #52647e;
  border-radius: 0.85rem;
  color: #cbd7e8;
  line-height: 1.6;
}

@media (max-width: 42rem) {
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .workshop-list {
    grid-template-columns: 1fr;
  }
}
```

When `activeTopic` is `'all'`, four cards appear. Change it to `'design'` to show two, `'frontend'` to show two different ones, or `'backend'` to see the empty state. Each visible card is made from one object in the array. The `filter()` call chooses the records; the `map()` call turns those records into list items.

The key is on the `<li>` because that is the root element returned from the `map()` callback. The data ID remains with its workshop regardless of sort or filter order. The status uses a ternary because exactly one of two labels should appear. The featured label uses `&&` because it should appear only for featured sessions.

---

## Understand how keys relate to component identity

React preserves or resets UI based on a component's identity in the rendered tree. In a collection, the key helps React match a child with the same child from a previous render. If the list is reordered but IDs stay the same, React can keep each item connected to its data.

A changed key tells React that an item is a different identity. React will discard the old component and create a new one, which also resets any local state inside that component. This is sometimes useful, such as resetting a form when the selected record changes, but list keys should not change accidentally.

The most useful distinction is:

- A **key** tells React which sibling component this is.
- A **prop** gives your component data or behavior.
- An HTML **id** identifies an element for labels, links, or scripts in the document.

They are different tools. A key is not rendered as an HTML attribute and is not passed to the child as a prop. If code needs the same value, pass it separately under a meaningful prop name.

This chapter's cards are static, so there is no local state to watch. The same identity rule matters once list items contain editable fields, open/closed details, or other stateful UI.

---

## Common mistakes and fixes

### Returning no JSX from a map callback

With braces, explicitly return the item:

```jsx
items.map((item) => {
  return <li key={item.id}>{item.name}</li>;
});
```

Or use parentheses for the implicit return:

```jsx
items.map((item) => (
  <li key={item.id}>{item.name}</li>
));
```

### Putting the key on a nested child

The key belongs on the outermost element returned for each item:

```jsx
{items.map((item) => (
  <li key={item.id}>
    <h2>{item.name}</h2>
  </li>
))}
```

Adding a key to the inner `<h2>` does not identify the `<li>` siblings.

### Using duplicate keys in one list

If two sibling records share an ID, React cannot reliably distinguish them. Ensure the data has unique IDs. If combining two sources with overlapping IDs, create a stable composite ID from both source and record IDs.

### Using the array index for a changing collection

When records can be sorted, inserted, removed, or filtered, the index changes with position and can connect existing UI to a different record. Prefer the record ID.

### Creating a key during render

`Math.random()` and the current time change between renders. They create a new identity each time. Store an ID on the data when it is created and reuse that same value.

### Expecting key to arrive as a prop

Read `workshopId` or another explicitly passed prop in the child. React uses `key` internally and does not forward it.

### Showing zero with &&

`items.length && <List />` displays `0` when the array is empty. Compare explicitly with `items.length > 0` or use a ternary that includes a clear empty state.

### Using a conditional that cannot be true

Check both the condition and the actual data values. For example, if a topic value is `'frontend'`, comparing it to `'front-end'` will never match. Keep filter values consistent, and test both matching and non-matching cases.

### Hiding an empty state

An empty list is a normal result, not always an error. Explain what happened and give a useful next step when the person can change the filter or retry.

---

## Practice

1. Add one workshop object with a new unique `id` and confirm the card appears without copying the card markup.
2. Add a boolean `isBeginnerFriendly` field and conditionally show a small label with `&&`.
3. Change `activeTopic` to each available value and confirm that the filter shows only matching workshops.
4. Try a topic with no matches and improve the empty-state message so it tells the reader what to try next.
5. Add a new workshop at the beginning of the data array. Confirm the existing cards still have stable keys from their IDs.
6. Temporarily remove the key and inspect the browser console warning, then restore it.
7. Make a duplicate ID in the data and explain why the IDs must be unique among siblings. Restore a unique value afterward.
8. Add a second line of JSX per item using `<Fragment key={workshop.id}>`, or keep the list item as the single semantic wrapper.

**Practice check:** The same data should be reusable for filtering and rendering. The filter should not delete or mutate source data, each visible row should have one stable key, and a no-match result should show a helpful message rather than a blank page or stray zero.

---

## Quick self-check

1. **What does `map()` do in a list UI?** - It returns a new array by running a callback for every source item. The callback can return a JSX element for each item.

2. **What does `filter()` do?** - It returns a new array containing the items whose callback result is truthy. It leaves the source array unchanged.

3. **Why does a mapped element need a key?** - The key lets React match that item with the same sibling item between renders.

4. **Why is an index often a poor key?** - Its value changes when list positions change, so state or DOM can be associated with the wrong data item.

5. **Can a child read `props.key`?** - No. Pass the same data separately through a normal prop if the component needs it.

6. **When is `&&` a useful choice?** - When a small piece of UI should appear only if a condition is true.

7. **What can go wrong with `items.length && <List />`?** - An empty array has length zero, so JavaScript returns and React displays the number `0`.

8. **How should the UI respond when a filter matches nothing?** - Show a clear empty state that explains there are no matches and, where appropriate, suggests changing the filter.

9. **What happens if a component's key changes?** - React treats it as a different identity, discards the previous component instance, and creates a fresh one, resetting its local state.

---

## Key points

- Conditions in React are ordinary JavaScript. Use `if` for larger branches, a ternary for either-or content, and `&&` for small optional details.
- Use `map()` to turn data records into repeated JSX.
- Use `filter()` to derive a visible collection without changing the source array.
- Give each mapped sibling a stable key from its data, usually a unique ID.
- Do not create keys with `Math.random()`. Avoid indexes when a collection can change order or membership.
- A key is used by React for identity. It is not a prop and does not become an HTML attribute.
- Include a useful empty state so that no matches do not look like a broken page.
- Test both the populated and empty outcomes of each condition.

This chapter includes the React and JavaScript needed to render conditions and data-driven lists. The next topic focuses on responding to user actions and passing event handlers.

---

## References

- [Conditional rendering](https://react.dev/learn/conditional-rendering)
- [Rendering lists](https://react.dev/learn/rendering-lists)
- [Preserving and resetting state](https://react.dev/learn/preserving-and-resetting-state)
- [Your first component](https://react.dev/learn/your-first-component)
- [Vite guide](https://vite.dev/guide/)
