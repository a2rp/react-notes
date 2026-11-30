# 019 - Rendering Collections and Stable Keys

> **Level:** Beginner - **Stage:** Foundations - **Prerequisites:** Topics 007-018
>
> **Core idea:** Use JavaScript to transform collection data into React elements, then give every repeated sibling a stable key that identifies the data item it represents. Keys let React match items across renders so insertions, removals, and reordering preserve the correct component identity and state.

## Learning objectives

By the end of this chapter, you should be able to:

- Render arrays of data with map and return an element for each visible item.
- Use explicit return statements correctly in block-bodied arrow functions.
- Explain what a React key identifies and how React uses it during reconciliation.
- Choose stable keys from item identity rather than current position.
- Explain when an array index is acceptable and when it is unsafe.
- Create item identifiers when data is created instead of generating them while rendering.
- Put a key on the outermost element returned for each mapped item.
- Use a keyed Fragment when one item needs to produce multiple sibling nodes.
- Filter and sort collections without mutating props or state.
- Keep keys unique among siblings and understand their local scope.
- Understand that key is a special React prop and is not passed to the child.
- Handle empty, loading, and filtered results with meaningful UI.
- Preserve component state correctly when a collection changes order.
- Build semantic, accessible lists and choose sensible component boundaries.

---

## Prerequisites

Read topics 007-018 first. You should understand JSX, JavaScript expressions, props, composition, conditional rendering, arrays, and basic function components.

This chapter focuses on transforming collections into repeated UI and identifying each rendered item. Topic 018 covers conditional output and empty states. Topic 020 develops component boundaries. Topics 037-043 cover state, immutable updates, derived values, and state ownership. Topic 024 explains component identity in more depth. Topic 147 covers the Rules of React.

---

## Theory notes

### Render repeated UI from data

When several elements share the same structure but have different content, store the content as data and transform it into JSX. The JavaScript map method returns a new array containing the result of calling a function for each item:

~~~jsx
const subjects = [
  { id: "math", title: "Mathematics" },
  { id: "science", title: "Science" },
  { id: "history", title: "History" }
];

function SubjectList() {
  return (
    <ul>
      {subjects.map(subject => (
        <li key={subject.id}>{subject.title}</li>
      ))}
    </ul>
  );
}
~~~

The data array describes the subjects. The map call describes how one subject becomes one list item. React renders the array of returned elements inside the ul.

This pattern works for cards, navigation links, table rows, messages, search results, menu options, and many other repeated interfaces. Keep the repeated structure in one place so each data item follows the same rendering rules.

### Return an element from every map callback

An arrow function without a block body implicitly returns its expression:

~~~jsx
const rows = records.map(record => (
  <li key={record.id}>{record.name}</li>
));
~~~

If the callback has a block body with braces, write return explicitly:

~~~jsx
const rows = records.map(record => {
  const label = record.name.trim();
  return <li key={record.id}>{label}</li>;
});
~~~

This callback is a common mistake:

~~~jsx
// Incorrect: the block body does not return an element.
const rows = records.map(record => {
  <li key={record.id}>{record.name}</li>;
});
~~~

Braces start a function body, not an object literal or implicit JSX return. Without a return statement, each callback produces undefined, so the expected rows do not appear. Use parentheses around a single JSX expression for an implicit return, or use an explicit return for multiple statements.

### What a key means

A key is a stable identity label React uses to match a rendered child with the corresponding child from a later render. It tells React which data item a component represents when siblings are inserted, removed, filtered, or moved.

In ordinary JSX, give key a stable string or number derived from the data. React uses it together with the child position and element type to match siblings. A key does not need to identify an item globally; it needs to distinguish that item from its siblings under the same parent.

For example, a keyed row can be recognized as the same task even if another task is inserted before it:

~~~jsx
function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map(task => (
        <TaskRow key={task.id} task={task} />
      ))}
    </ul>
  );
}
~~~

Without useful keys, React may rely on a child's position in the list. If the data order changes, it can associate the state or DOM work from one row with a different data item. A correct key gives React a consistent way to match each sibling across renders.

Keys are used by React during reconciliation. They are not rendered into the DOM as an HTML attribute, and they are not a regular prop available to TaskRow.

### Put the key on the outermost mapped element

The element returned from a map callback is the list item that needs a key. If a component is the outermost result, put the key on that component:

~~~jsx
function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
~~~

If a wrapper element is returned, put the key on the wrapper:

~~~jsx
function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map(product => (
        <article className="product-card" key={product.id}>
          <h2>{product.name}</h2>
          <p>{product.description}</p>
        </article>
      ))}
    </div>
  );
}
~~~

Putting the key on an element deeper inside the callback does not identify the outer list child. Each array entry's top-level returned element needs the key.

### Choose keys from stable item identity

The best key usually comes from data that already identifies the item:

- A persistent database ID.
- A stable ID supplied by an API.
- A client-generated ID created once when a local item is added and stored with it.
- A composite identity made from stable fields when the same entity may appear more than once among one set of siblings.

~~~jsx
function MessageList({ messages }) {
  return (
    <ol>
      {messages.map(message => (
        <li key={message.id}>
          <strong>{message.author}</strong>
          <p>{message.text}</p>
        </li>
      ))}
    </ol>
  );
}
~~~

The key must remain associated with the same logical item. It should not be derived from a value that changes during the item's lifetime, such as its current position, an editable title, or the current time.

For locally created data, assign the ID when creating the item and retain it in state or persistent storage. Do not create a fresh ID inside map on every render. An ID generator or UUID library can be useful at item creation time; the important property is that the resulting value is stored and reused.

### Why array indexes are often unsafe keys

The array index describes where an item currently appears, not which item it is:

~~~jsx
function ContactList({ contacts }) {
  return (
    <ul>
      {contacts.map((contact, index) => (
        <ContactRow key={index} contact={contact} />
      ))}
    </ul>
  );
}
~~~

This can appear to work while the list is fixed. But if an item is inserted, removed, filtered, or reordered, the same index can now refer to a different contact. React may then reuse the component instance at that position for the wrong contact.

This creates especially confusing bugs when a row has local state, an input value, focus, an animation, or uncontrolled form state. For example, after sorting, text typed into one row can appear beside a different person's data because the state stayed with the position instead of the item.

Index keys can be acceptable for a truly static list whose items will never be reordered, inserted, or removed, and whose rows have no state that could become associated with a different item. Prefer stable data IDs whenever possible. A list that looks static today may become sortable or editable later.

### Do not generate keys while rendering

This key is different every time the component renders:

~~~jsx
function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map(task => (
        <li key={Math.random()}>{task.title}</li>
      ))}
    </ul>
  );
}
~~~

React sees every item as new on each render because none of the keys match the prior render. It may discard and recreate the elements, lose local state, reset inputs, and repeat mounting work. A key is useful only when it is stable across renders for the same item.

The same problem applies to generating a UUID, reading the current timestamp, or incrementing a module counter inside the render or map callback. Generate an ID at the point where a new data item is created, then save that ID as part of the item.

### Keys are unique among siblings, not globally

Keys need to be unique among elements that are siblings in the same rendered collection. They do not need to be globally unique across the entire application. Two separate lists can each contain an item whose key is "first":

~~~jsx
function TwoGroups({ leftItems, rightItems }) {
  return (
    <div>
      <ul>
        {leftItems.map(item => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
      <ul>
        {rightItems.map(item => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </div>
  );
}
~~~

Each ul has its own sibling list. However, duplicate keys inside one sibling collection make matching ambiguous. Ensure IDs are unique in the collection where they are used. If an entity can appear twice in the same collection, use an identity that distinguishes the rendered occurrence as well as the entity.

### The key prop is special

React consumes key for identity. The child component cannot read it as an ordinary prop:

~~~jsx
function ProductRow({ key, product }) {
  return <p>{key}: {product.name}</p>;
}
~~~

The key value above is not available to ProductRow. If the component needs the data ID, pass it separately:

~~~jsx
function ProductRow({ productId, product }) {
  return <p>{productId}: {product.name}</p>;
}

function ProductList({ products }) {
  return products.map(product => (
    <ProductRow
      key={product.id}
      productId={product.id}
      product={product}
    />
  ));
}
~~~

It is normal to pass both key and an ID prop. They have different jobs: key tells React how to match the sibling, and productId is data the component may use.

### Keys also describe component identity and state

React associates state with a component's place in the render tree, including its type and key. When an item moves within the same list and keeps the same key and component type, React can preserve that item's component identity and local state.

~~~jsx
function EditableTasks({ tasks }) {
  return tasks.map(task => (
    <EditableTask key={task.id} task={task} />
  ));
}
~~~

If tasks are reordered, the key lets React match each EditableTask with its task. If a key changes, React treats the result as a different identity and resets the subtree's state. This is useful when a reset is intentional, but changing keys accidentally can erase a user's work.

Keys are local to one parent's set of children. Moving an element to a different parent does not preserve its state just because the key is unchanged. Changing the element type can also cause React to replace the subtree. Topic 024 covers these identity rules in depth.

A key does not make a component pure, prevent rendering, or automatically improve performance. It helps React match children correctly. The props, state, and context still determine whether and how a component renders.

### Use a keyed Fragment for multiple nodes per item

Sometimes one data item needs to render several adjacent elements without adding an extra DOM wrapper. The short Fragment syntax cannot receive a key:

~~~jsx
function Definitions({ entries }) {
  return (
    <dl>
      {entries.map(entry => (
        <>
          <dt>{entry.term}</dt>
          <dd>{entry.definition}</dd>
        </>
      ))}
    </dl>
  );
}
~~~

Use the explicit Fragment component and give the Fragment the key:

~~~jsx
import { Fragment } from "react";

function Definitions({ entries }) {
  return (
    <dl>
      {entries.map(entry => (
        <Fragment key={entry.id}>
          <dt>{entry.term}</dt>
          <dd>{entry.definition}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
~~~

The Fragment groups the two elements for React without adding an element to the DOM. The term and definition remain adjacent children of the dl, preserving its intended structure. If a wrapper is semantically appropriate, a keyed li, article, or div may be clearer.

### Filter before mapping when items should be excluded

Use filter to select the data items that belong in the rendered collection, then map the selected items into elements:

~~~jsx
function AvailableBooks({ books }) {
  const availableBooks = books.filter(book => book.inStock);

  if (availableBooks.length === 0) {
    return <p>No books are available right now.</p>;
  }

  return (
    <ul>
      {availableBooks.map(book => (
        <li key={book.id}>{book.title}</li>
      ))}
    </ul>
  );
}
~~~

The filter operation returns a new array and does not change the original books array. The keys still come from each book's identity, so filtering out an earlier book does not change the keys of the remaining books.

Avoid using map as a substitute for filtering by returning null for every excluded entry if the real intent is to remove those data items. Either pattern can render the correct output, but filter expresses selection directly. A condition inside map is useful when each item intentionally has a different rendering rule or must retain a corresponding position.

### Sort a copy, not props or state

Array sort mutates the array it is called on. Do not sort an array received through props or held in state directly during rendering:

~~~jsx
// Incorrect: sort changes the original array.
function SortedNames({ names }) {
  names.sort();
  return <ul>{names.map(name => <li key={name}>{name}</li>)}</ul>;
}
~~~

Sort a copy so the render remains pure:

~~~jsx
function SortedNames({ names }) {
  const sortedNames = [...names].sort((first, second) =>
    first.localeCompare(second)
  );

  return (
    <ul>
      {sortedNames.map(name => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}
~~~

This example uses each name as the key, which is only correct if names are unique in this sibling list and stable. If duplicate names are allowed, use a stable ID from the data instead. Keep the original data order intact unless sorting is part of the intended UI.

Sorting and filtering are often derived from props and state. Compute the visible collection during rendering rather than storing a second list in state that can become out of sync. Topic 042 discusses derived values.

### Choose semantic elements for the collection

The data shape does not decide the HTML semantics. Choose elements based on what the items mean:

- Use ul for a collection where order does not matter.
- Use ol when sequence or ranking is meaningful.
- Use li as a direct list item within ul or ol.
- Use table markup for genuinely tabular data with relationships between headers and cells.
- Use nav for a group of navigation links when it represents a navigation region.
- Use dl for terms paired with descriptions.
- Use a suitable section or article when the collection's items are independent content sections rather than simple list items.

Do not choose a list element only because mapping creates repeated children. Use markup that communicates the structure to browsers and assistive technology.

When a filtered collection becomes empty, provide a useful empty state instead of leaving a blank region when the user needs feedback. When data is still loading or unavailable, distinguish that state from a completed search with no matches. Topic 018 covers conditional rendering patterns.

### Render collections without hidden side effects

The map callback runs as part of calculating the render. It should return an element and any local calculated values, not mutate shared state or perform an external action:

~~~jsx
// Avoid changing an external variable during rendering.
const renderedRows = [];

function TaskList({ tasks }) {
  tasks.forEach(task => {
    renderedRows.push(<li key={task.id}>{task.title}</li>);
  });

  return <ul>{renderedRows}</ul>;
}
~~~

This code mutates a value outside the component and adds more rows on later renders. Prefer a direct transformation:

~~~jsx
function TaskList({ tasks }) {
  const renderedRows = tasks.map(task => (
    <li key={task.id}>{task.title}</li>
  ));

  return <ul>{renderedRows}</ul>;
}
~~~

Rendering can be repeated. Keep the transformation deterministic and side-effect free. Handle user actions in event handlers, and update collection state immutably through its state owner. Topics 040-041 cover immutable object and array updates.

### Keep component boundaries useful

A mapped item can be inline when its markup is small and specific to one list. Extract a row component when it has its own behavior, meaningful structure, reuse, or styling responsibility:

~~~jsx
function CommentList({ comments }) {
  return (
    <ul>
      {comments.map(comment => (
        <CommentRow key={comment.id} comment={comment} />
      ))}
    </ul>
  );
}

function CommentRow({ comment }) {
  return (
    <li>
      <strong>{comment.author}</strong>
      <p>{comment.text}</p>
    </li>
  );
}
~~~

Keep the key on CommentRow in the parent list. Putting the key inside CommentRow does not identify the parent list's child. The row should receive only the data and callbacks it actually needs.

Do not create a new component definition inside the mapping callback. Define components at module scope so their component type remains stable between renders. Topic 020 covers boundaries and responsibilities.

### Understand keys and performance

Keys help React determine whether a sibling is the same child as before. They do not stop that child from rendering when its props, state, or context change. They also do not make mapping or a large DOM tree inexpensive by themselves.

Start with a clear and correct list. If profiling shows that a very large collection is expensive, consider techniques such as pagination or windowing so only a useful range of rows is mounted. Avoid adding memoization or complicated key logic before measuring a real performance problem. Topic 149 covers the React Profiler API.

---

## Example walkthrough

### Build a searchable, sortable product list

Start with data that has a stable ID:

~~~jsx
const products = [
  {
    id: "p-101",
    name: "Desk lamp",
    category: "lighting",
    price: 34.5,
    inStock: true
  },
  {
    id: "p-102",
    name: "Notebook",
    category: "stationery",
    price: 8,
    inStock: true
  },
  {
    id: "p-103",
    name: "Reading light",
    category: "lighting",
    price: 22,
    inStock: false
  }
];
~~~

Derive the visible items from the inputs and give each row its product ID:

~~~jsx
function ProductList({ products, query, category }) {
  const normalizedQuery = query.trim().toLowerCase();
  const matchingProducts = products
    .filter(product => product.inStock)
    .filter(product => category === "all" || product.category === category)
    .filter(product => product.name.toLowerCase().includes(normalizedQuery))
    .slice()
    .sort((first, second) => first.name.localeCompare(second.name));

  if (matchingProducts.length === 0) {
    return <p>No available products match your filters.</p>;
  }

  return (
    <ul className="product-list">
      {matchingProducts.map(product => (
        <li key={product.id}>
          <article>
            <h2>{product.name}</h2>
            <p>Category: {product.category}</p>
            <p>Price: {"$"}{product.price.toFixed(2)}</p>
          </article>
        </li>
      ))}
    </ul>
  );
}
~~~

The steps are:

1. Normalize the query for a case-insensitive search.
2. Filter out unavailable products.
3. Apply the selected category.
4. Match the product name against the search query.
5. Copy and sort the resulting array so the source data is not mutated.
6. Render a distinct empty state if nothing matches.
7. Map each remaining product to one list item.
8. Use the persistent product ID as the key.

If the user changes the query or category, React compares the new list with the prior list. Products that remain keep their identity because their IDs remain stable. Products removed by filtering are unmounted. If a product row owns local state, that state is discarded when the row is filtered out and recreated if it later returns. Lift state or persist it elsewhere if it must survive removal.

### Preserve row state while reordering

Suppose each row has a locally edited draft. Stable keys ensure that sorting does not attach the draft to a different task:

~~~jsx
function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map(task => (
        <TaskTitleEditor key={task.id} task={task} />
      ))}
    </ul>
  );
}
~~~

When the array order changes, React matches each TaskTitleEditor by key. An index key instead identifies the first position, second position, and so on. After a reorder, React can reuse a position's previous component state for the new task at that position, producing confusing drafts or uncontrolled input values.

Stable keys preserve identity only within the same sibling collection and for the same component type. If the row is removed, its state is destroyed. If a new row with the same key is later added after a removal, it mounts again and initializes new state. If state needs to outlive the row, store it in an owner that remains mounted or in a persistent data store.

### Render several nodes for each item

Use a keyed Fragment when a semantic wrapper would make the markup invalid or misleading:

~~~jsx
import { Fragment } from "react";

function Glossary({ terms }) {
  return (
    <dl>
      {terms.map(term => (
        <Fragment key={term.id}>
          <dt>{term.word}</dt>
          <dd>{term.meaning}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
~~~

Each Fragment is one keyed React sibling that contributes a dt and dd pair to the definition list. A shorthand Fragment cannot receive a key, so use the imported Fragment component for this case.

### Use keys in nested collections at each level

Each mapped collection needs keys for its own immediate siblings:

~~~jsx
function DepartmentDirectory({ departments }) {
  return (
    <div>
      {departments.map(department => (
        <section key={department.id}>
          <h2>{department.name}</h2>
          <ul>
            {department.employees.map(employee => (
              <li key={employee.id}>{employee.name}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
~~~

Department keys identify sections among the div's children. Employee keys identify li elements among the ul's children. Keys from one nesting level do not replace keys at another level.

---

## Common mistakes and debugging

### Forgetting a key in a mapped collection

**Problem:** The console reports that each child in a list should have a unique key.

**Fix:** Put a stable key on the outermost element returned for every item in the map callback.

### Putting the key on a descendant instead of the mapped result

**Problem:** A component returns a wrapper with no key while a nested element has one.

**Fix:** Add the key to the component or wrapper returned directly by map.

### Using the array index for a changing list

**Problem:** Inserting, deleting, filtering, or sorting makes an index refer to a different item.

**Fix:** Use a stable ID from the data. Reserve index keys for a fixed list that never changes order or membership and whose rows have no state tied to their identity.

### Generating random keys during rendering

**Problem:** Every render makes each child appear new, so state resets and React recreates the subtree.

**Fix:** Generate an identifier when adding data, store it on the item, and reuse it as the key.

### Using an editable value as the key

**Problem:** Changing a title, email, or other editable field changes the key and remounts the component.

**Fix:** Key the item by stable identity, not by content that can change.

### Using a key that is not unique among siblings

**Problem:** Two elements in one collection use the same key, making their identities ambiguous.

**Fix:** Ensure each key is unique within the same sibling list. Add a stable occurrence identifier if the same entity can appear multiple times.

### Expecting key to be available as a child prop

**Problem:** The child reads props.key and gets no data value.

**Fix:** Pass the data ID separately under a regular prop such as productId.

### Forgetting return in a block-bodied arrow callback

**Problem:** map callbacks with braces calculate a JSX value but return nothing.

**Fix:** Add return, or use a concise callback with an implicit expression return.

### Returning multiple sibling nodes without grouping them

**Problem:** The callback tries to return adjacent elements without a wrapper.

**Fix:** Use a suitable semantic wrapper or a Fragment. Use an explicit keyed Fragment for multiple siblings produced by map.

### Keying a Fragment with shorthand syntax

**Problem:** The empty Fragment shorthand has no place to accept key.

**Fix:** Import Fragment from React and set key on the explicit Fragment component.

### Mutating the source array while sorting

**Problem:** sort changes a props or state array during rendering, which can make later behavior inconsistent.

**Fix:** Sort a copy and keep the source data unchanged.

### Keeping a second state copy of filtered items

**Problem:** The stored visible list can become stale when the source data or filter changes.

**Fix:** Derive the visible list from the current source items and filters during rendering. Add memoization only if measurement shows the calculation is expensive.

### Thinking keys prevent all rerenders

**Problem:** A key is treated as a rendering optimization or memoization feature.

**Fix:** Use keys for identity and correct reconciliation. Use profiling to decide whether a separate performance technique is needed.

### Assuming state survives after an item is removed

**Problem:** A filtered-out row is later restored with its local state reset.

**Fix:** Removal unmounts the component and discards its state. Lift or persist any state that must outlive the row.

### Rendering a blank area for an empty collection

**Problem:** The list disappears but users receive no explanation or next step.

**Fix:** Render a meaningful empty state when it helps the user understand the result. Keep empty, loading, and error states distinct.

### Using list markup for unrelated content

**Problem:** Repeated content is placed in ul and li even though it represents a table, definition list, or navigation region.

**Fix:** Choose semantic elements based on the relationship among the data, not only on repetition.

---

## Q&A review

### 1. How do I render an array of data?

Use map to turn each data item into a React element, then return the resulting array inside the appropriate parent.

### 2. Why does React need keys?

Keys let React match each sibling with the same logical item in a later render when items are inserted, removed, filtered, or reordered.

### 3. What makes a good key?

A good key is stable for the lifetime of the item and unique among its siblings, usually a persistent data ID.

### 4. Can I use the array index as the key?

Only for a truly static list that never changes order or membership and whose rows do not have state tied to item identity. Prefer stable IDs.

### 5. Why are random keys a problem?

They change on every render, so React treats existing items as new and can discard their state and recreate their DOM.

### 6. Are keys globally unique?

No. They need to be unique only among siblings in the same collection.

### 7. Does a child component receive key in its props?

No. React consumes key. Pass the underlying ID through a separate prop if the child needs it.

### 8. Where should the key go?

On the outermost element returned directly from a map callback.

### 9. How do I render multiple nodes for one item?

Return a keyed Fragment or a suitable wrapper. The shorthand Fragment syntax cannot accept a key.

### 10. Does a key become an HTML attribute?

No. It is used by React during reconciliation and does not appear in the rendered DOM.

### 11. Does a stable key preserve state if an item moves to another parent?

No. Keys are scoped to one parent's children. Moving to a different parent can unmount the old component and mount a new one.

### 12. What happens when an item's key changes?

React treats it as a different identity and recreates that subtree, resetting its local state.

### 13. Does key prevent a component from rendering?

No. A key supports correct matching. Props, state, context, and other rendering decisions still determine updates.

### 14. Do I need a key after calling filter?

Yes. The elements returned from the following map still need stable keys. Filtering does not change the identity of the remaining items.

### 15. Is an empty array false?

No. An empty array is truthy in JavaScript. Check its length to decide whether it has items.

### 16. How do I sort a list during rendering?

Sort a copy of the array instead of mutating props or state. Use stable IDs as keys even when display order changes.

### 17. Why does state move to a different row when a list is reordered?

Index keys can make React associate state with the position rather than the logical item. Use stable item IDs.

### 18. How should I create IDs for local items?

Create the ID when the item is added, store it with the data, and reuse it during later renders.

### 19. Should I use useId for list keys?

No. Keys should come from the data's identity and stay associated with that data item. useId is intended for accessibility relationships such as labeling.

### 20. When should I optimize a large list?

Start with correct data and keys. Profile the real interface, then consider techniques such as pagination or windowing if the measured cost warrants them.

---

## Practice task

Build a reorderable task list with stable identity.

1. Create task data with a persistent id, title, and completed status.
2. Render tasks as semantic list items with a TaskRow component.
3. Put each task's id on the TaskRow as its React key.
4. Add a filter that can show all tasks, active tasks, or completed tasks.
5. Add a sort control that changes task order without mutating the original array.
6. Add an editable input inside each row and verify that its value remains with the correct task after sorting.
7. Add a new task by generating and storing its ID at creation time, not during render.
8. Add a keyed Fragment only if a task needs multiple sibling nodes without a suitable wrapper.
9. Display separate messages for an empty task collection and a filter with no matches.
10. Check the console for missing or duplicate key warnings.
11. Remove a task, then confirm that its row is unmounted. Decide where any state that must survive removal should live.
12. Confirm the list semantics and keyboard behavior remain clear.

The task is complete when keys stay stable as the list changes, local input state remains attached to the correct task while it is reordered, source data is not mutated during rendering, and empty or filtered results are understandable.

---

## Related topics

- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [008 - JavaScript expressions, attributes, and escaping in JSX](008-jsx-expressions-attributes-and-escaping.md)
- [014 - Props and passing data](014-props-and-passing-data.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [018 - Conditional rendering patterns](018-conditional-rendering-patterns.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [037 - State with useState](037-state-with-usestate.md)
- [038 - State as a render snapshot](038-state-as-a-render-snapshot.md)
- [040 - Updating object state immutably](040-updating-object-state-immutably.md)
- [041 - Updating array state immutably](041-updating-array-state-immutably.md)
- [042 - Derived values and avoiding duplicated state](042-derived-values-and-duplicated-state.md)
- [043 - Lifting state up and sharing data](043-lifting-state-up-and-sharing-data.md)
- [060 - Memoization, useId, useMemo, and useCallback](060-memoization-useid-usememo-usecallback.md)
- [147 - Rules of React](147-rules-of-react.md)
- [149 - React Profiler API](149-react-profiler-api.md)

---

## Official references

- [React: Rendering Lists](https://react.dev/learn/rendering-lists)
- [React: Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
- [React: Conditional Rendering](https://react.dev/learn/conditional-rendering)
- [React: Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)
- [React: useId](https://react.dev/reference/react/useId)
