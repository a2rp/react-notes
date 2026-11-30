# 023 - Thinking in React: From a Design to a Component Tree

> **Level:** Beginner - **Stage:** Components and composition - **Prerequisites:** Topics 014-022
>
> **Core idea:** Turn a visual design and its data into a React interface by identifying meaningful components, rendering a static version, choosing the minimum changing state, and placing each piece of state where the components that depend on it can stay in sync.

## Learning objectives

By the end of this chapter, you should be able to:

- Start from a design, a data shape, and the user actions the interface must support.
- Break an interface into components with clear responsibilities.
- Sketch a component hierarchy before writing implementation details.
- Build a static React version with props before adding interaction state.
- Classify values as source data, props, state, or derived values.
- Keep the state model minimal and avoid contradictory or duplicated state.
- Find the component that should own each piece of state.
- Pass data down and event handlers up through the component tree.
- Add filtering and other interactions without storing values that can be calculated.
- Check the interface against loading, empty, and other meaningful states.
- Refine the component tree without creating a component for every markup tag.

---

## Prerequisites

Read topics 014-022 first. You should understand props, children, composition, conditional rendering, lists and keys, component responsibility, predictable rendering, and reusable component APIs.

This chapter combines those ideas into a repeatable process for building an interface. Topics 037-043 explain state and state ownership more deeply. Topic 019 covers stable list keys, and topic 024 explains how component identity and position affect state preservation.

---

## Theory notes

### Start with the design, data, and interactions

A useful starting point is three things:

1. A visual reference, such as a mockup, screenshot, or written layout description.
2. The data the interface displays, including its shape and stable identifiers.
3. The actions a user can take and the visible result of each action.

For example, a product catalog may have a design with a search field, an in-stock checkbox, and a table grouped by category. The data might look like this:

~~~js
const products = [
  {
    id: "p-101",
    name: "Green tea",
    category: "Drinks",
    price: "$4.50",
    inStock: true
  },
  {
    id: "p-102",
    name: "Coffee beans",
    category: "Drinks",
    price: "$12.00",
    inStock: false
  },
  {
    id: "p-201",
    name: "Apples",
    category: "Produce",
    price: "$2.30",
    inStock: true
  }
];
~~~

The user can type a search phrase and choose whether to hide products that are out of stock. That tells us which values change and which parts of the screen depend on them. Make the interaction concrete before deciding where state belongs.

Do not begin by guessing which hooks or components to write. First understand the visible pieces, the information they use, and how they relate. A design system or existing component library may already define some parts, so check what can be reused.

### Draw the component hierarchy

Look for meaningful visual and behavioral regions. For the catalog, a possible hierarchy is:

~~~text
FilterableProductTable
  SearchBar
  ProductTable
    ProductCategoryGroup
      ProductRow
~~~

Each component has a distinct responsibility:

- `FilterableProductTable` owns the filtering controls and supplies the currently visible data.
- `SearchBar` displays and reports edits to the search controls.
- `ProductTable` lays out the table and the empty state.
- `ProductCategoryGroup` renders one category heading and its rows.
- `ProductRow` renders one product's values.

This is a working design, not a rule that every visual rectangle needs a component. A React component hierarchy does not have to mirror every HTML element in the DOM. Create a component when it gives a region a meaningful responsibility, reuse point, state boundary, or useful interface. Keep simple markup together when splitting it would only add indirection.

You can sketch a tree from the outside in or build small leaf components first and compose them upward. Either direction is useful. The important part is that each component's role and data needs are clear before state is added.

### Build a static version before adding interactions

Implement the layout from the design and data without interactive state first. Pass the data through props and render the controls in their initial form. This isolates component hierarchy, markup, and visual structure from behavior.

In a static version, the search field might display a fixed value and the table might show all products. It is fine for the controls not to change the results yet. The goal is to make sure the page structure and reusable pieces are correct.

Build either top-down or bottom-up:

- **Top-down:** Start at the page-level component and create the children it needs. This makes the page data flow visible early.
- **Bottom-up:** Build a focused leaf such as a product row, then a group, then the table and page. This helps when small reusable units need careful markup.

You can switch approaches as the design becomes clearer. Use realistic props while building so the component contracts are tested in context.

### Classify every value before making it state

For each value visible in the UI, ask whether it is source data, a prop, state, or a value that can be derived:

| Value | Example | Typical role |
| --- | --- | --- |
| Original product records | Product array provided by a page or loaded data layer | Source data or prop |
| Search text that changes as the user types | `filterText` | State |
| Whether to hide out-of-stock items | `inStockOnly` | State |
| Products matching the current controls | `filteredProducts` | Derived during render |
| Number of visible products | `filteredProducts.length` | Derived during render |
| Product groups formed from visible products | `groups` | Derived during render |

State is for information that changes over time and must be remembered between renders. If a value can be calculated from current props and existing state, calculate it during rendering instead of storing a duplicate copy. This keeps one source of truth and prevents results from getting out of sync.

The original product list does not have to be React state just because it is displayed. In this example it arrives as a prop. In a real application it might come from a route loader, server component, query cache, or a parent that owns fetched data. Keep that data source distinct from local UI state such as a filter string.

### Keep the state model minimal and consistent

The product table needs only two pieces of local UI state:

~~~jsx
const [filterText, setFilterText] = useState("");
const [inStockOnly, setInStockOnly] = useState(false);
~~~

Do not also store the filtered products, their count, or the list of visible categories in separate state variables. Those values follow from the products and the two controls. Duplicating them means every update has more values to keep synchronized.

Avoid contradictory state too. If a panel can only be either open or closed, one boolean is often clearer than separate `isOpen` and `isClosed` booleans. If exactly one category can be selected, store one selected ID rather than one boolean for every category.

Keep related values together when they always change together, but do not put unrelated values into one object merely to reduce the number of state declarations. State structure should make valid states easy to represent and updates easy to reason about.

### Place state with the components that need it

For each state value, identify every component that reads it or needs to change it. The state owner must be high enough in the tree to coordinate those components, while remaining as close as practical to the parts that use it.

For the product table:

- `SearchBar` displays `filterText` and `inStockOnly` and reports user changes.
- `ProductTable` displays the products filtered by those values.
- `FilterableProductTable` is their closest shared parent, so it owns both state values.

The parent passes current values and callbacks down as props. Children do not reach into the parent's state directly. If two distant components need to coordinate, locate their closest common parent and lift the state there. If only one leaf uses a transient value, keep it local to that leaf.

This choice can change as the interface evolves. Moving state upward or downward is a normal refactor when new requirements change which components need to coordinate.

### Follow one-way data flow

React data normally flows from parent to child through props. To let a child request a change, the parent passes a callback down:

~~~text
FilterableProductTable
  passes filterText, inStockOnly, and change handlers down
  SearchBar
    calls the handlers after user input
  ProductTable
    receives the already filtered product groups
~~~

The event path runs from the control toward the state owner:

~~~text
user changes a field
  -> SearchBar calls a callback
  -> FilterableProductTable updates state
  -> React renders the tree with new props
  -> ProductTable displays the new derived result
~~~

The parent owns the state; a child reports what happened or what value the user requested. This is sometimes described as data flowing down and events flowing up. It keeps the source of truth explicit and makes the data path easier to debug.

### Derive filtered and grouped data during render

Filtering and grouping are deterministic calculations from the current products and controls. Keep them in a pure helper or directly in the component:

~~~jsx
function filterProducts(products, filterText, inStockOnly) {
  const query = filterText.trim().toLowerCase();

  return products.filter(product => {
    const matchesText = product.name.toLowerCase().includes(query);
    const matchesStock = !inStockOnly || product.inStock;
    return matchesText && matchesStock;
  });
}
~~~

If the component receives a new product list or the user changes a filter, the next render calculates the matching result from the latest inputs. No synchronization Effect is required for an ordinary local calculation. Use memoization only if measurement shows that the calculation is expensive; it is not a substitute for a correct data model.

Grouping can also be derived. The helper below creates new grouping objects and arrays and does not mutate the product records:

~~~jsx
function groupProductsByCategory(products) {
  const groups = [];

  for (const product of products) {
    let group = groups.find(item => item.category === product.category);

    if (!group) {
      group = { category: product.category, products: [] };
      groups.push(group);
    }

    group.products.push(product);
  }

  return groups;
}
~~~

The function mutates only its fresh local arrays. The incoming product objects remain unchanged. Topic 021 covers pure rendering and safe local mutation.

### Make the empty state part of the design

When a filter matches no products, the interface still needs a clear result. Design the empty state as part of the component tree rather than leaving a blank table:

~~~jsx
function ProductTable({ groups }) {
  if (groups.length === 0) {
    return <p role="status">No products match these filters.</p>;
  }

  return <ProductTableMarkup groups={groups} />;
}
~~~

Also consider the initial empty dataset, an error from a data source, or a loading state when those cases apply. They are separate states with different causes. Do not overload an empty array to mean loading, failure, and a successful search with no results unless the application has a clear discriminated status model.

### Make the structure usable and accessible

The component tree should render semantic elements that fit the content. For a searchable catalog, use labels for form controls, table headers for columns, and real buttons for actions. Stable product IDs should be used as keys when rendering rows. Accessibility and semantics are part of the component design, not polish to add after the tree is finished.

Responsive layout, keyboard behavior, and empty or disabled states can affect how the design should be decomposed. Include them when planning the hierarchy. A control that is reusable but inaccessible is not a complete component.

---

## Example walkthrough

### Build a filterable product table in stages

This example follows the complete process: the page receives product data, the parent owns the two changing filter values, the search controls report changes, and the table renders derived groups.

~~~jsx
import { useState } from "react";

const initialProducts = [
  {
    id: "p-101",
    name: "Green tea",
    category: "Drinks",
    price: "$4.50",
    inStock: true
  },
  {
    id: "p-102",
    name: "Coffee beans",
    category: "Drinks",
    price: "$12.00",
    inStock: false
  },
  {
    id: "p-201",
    name: "Apples",
    category: "Produce",
    price: "$2.30",
    inStock: true
  },
  {
    id: "p-202",
    name: "Carrots",
    category: "Produce",
    price: "$1.70",
    inStock: false
  }
];

function App() {
  return <FilterableProductTable products={initialProducts} />;
}

function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  const query = filterText.trim().toLowerCase();
  const visibleProducts = products.filter(product => {
    const matchesText = product.name.toLowerCase().includes(query);
    const matchesStock = !inStockOnly || product.inStock;
    return matchesText && matchesStock;
  });

  const groups = groupProductsByCategory(visibleProducts);

  return (
    <section>
      <h1>Product catalog</h1>
      <SearchBar
        filterText={filterText}
        inStockOnly={inStockOnly}
        onFilterTextChange={setFilterText}
        onInStockOnlyChange={setInStockOnly}
      />
      <ProductTable groups={groups} />
    </section>
  );
}

function SearchBar({
  filterText,
  inStockOnly,
  onFilterTextChange,
  onInStockOnlyChange
}) {
  return (
    <form onSubmit={event => event.preventDefault()}>
      <label>
        Filter products
        <input
          type="search"
          value={filterText}
          onChange={event => onFilterTextChange(event.target.value)}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={event => onInStockOnlyChange(event.target.checked)}
        />
        Only show products in stock
      </label>
    </form>
  );
}

function ProductTable({ groups }) {
  if (groups.length === 0) {
    return <p role="status">No products match these filters.</p>;
  }

  return (
    <table>
      <caption>Products and current availability</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Price</th>
          <th scope="col">Availability</th>
        </tr>
      </thead>
      {groups.map(group => (
        <tbody key={group.category}>
          <tr>
            <th scope="rowgroup" colSpan={3}>{group.category}</th>
          </tr>
          {group.products.map(product => (
            <ProductRow key={product.id} product={product} />
          ))}
        </tbody>
      ))}
    </table>
  );
}

function ProductRow({ product }) {
  return (
    <tr>
      <th scope="row">{product.name}</th>
      <td>{product.price}</td>
      <td>{product.inStock ? "In stock" : "Out of stock"}</td>
    </tr>
  );
}

function groupProductsByCategory(products) {
  const groups = [];

  for (const product of products) {
    let group = groups.find(item => item.category === product.category);

    if (!group) {
      group = { category: product.category, products: [] };
      groups.push(group);
    }

    group.products.push(product);
  }

  return groups;
}

export default App;
~~~

The main component has only the state that users can change: `filterText` and `inStockOnly`. The visible products and category groups are computed from props and those values. `SearchBar` is controlled by props and reports changes through callbacks. `ProductTable` and `ProductRow` focus on displaying the data they receive.

The table uses a `<caption>`, column headers, row headers, and stable product IDs. The form prevents its default submit navigation because these controls filter immediately and do not submit data. If the real product data is fetched asynchronously, add explicit loading and error UI in the component responsible for that data rather than making the product row own the request.

### Trace a search interaction

When someone types `tea`, follow the path:

1. The browser fires the input's change event.
2. `SearchBar` calls `onFilterTextChange` with the current input string.
3. `FilterableProductTable` passes `setFilterText` as that callback, so its state changes.
4. React renders `FilterableProductTable` with the new `filterText`.
5. It calculates `visibleProducts` and category groups from the latest props and state.
6. It passes the new groups to `ProductTable`, which renders matching rows.

No child edits the parent's state directly, and no Effect copies a result list into another state variable. The data path remains visible from the controls to the state owner to the output.

### Adjust the hierarchy when a requirement changes

Suppose the search bar now needs to appear in a page toolbar, while a count of matching products appears in a separate summary. Both still depend on the filter state. The state owner must be a common parent of those regions, or an existing owner above them. The filtered count is still derived from the same `visibleProducts`; do not create a second filter implementation just for the summary.

If a category row gains independent expansion state, decide whether each category can expand independently or whether the page allows only one expanded category. Independent state can live in each group. A single-open accordion needs one selected category ID owned by the common parent. The interaction requirement determines the state shape and owner.

---

## Common mistakes and debugging

### Splitting the design into components without identifying responsibilities

**Problem:** The hierarchy contains many tiny wrappers that only rename a `div`, or a single page component owns layout, data, and unrelated interactions.

**Fix:** Give each component a clear visual or behavioral job. Combine trivial markup when a component boundary adds no useful interface, and split a component when its responsibility or data needs become difficult to reason about.

### Copying every design rectangle into a component

**Problem:** The component tree mirrors the mockup mechanically, even when the boxes do not represent reusable or meaningful units.

**Fix:** Use the visual design to discover possible regions, then choose boundaries by responsibility, behavior, and useful reuse. A component tree does not need one component per HTML element.

### Adding state before understanding the data

**Problem:** State is created for values that are fixed source data, props, or simple calculations.

**Fix:** List the values first and classify them. Use state only for changing information that the interface must remember.

### Storing both source and derived values

**Problem:** The component stores the query and the filtered list separately, then must update both every time the query changes.

**Fix:** Store the minimal inputs and derive the filtered list during render. This prevents synchronization bugs.

### Giving the same state to several children

**Problem:** SearchBar and ProductTable keep separate versions of the filter, so one can update without the other.

**Fix:** Give one component ownership of each shared piece of state. Pass its value and callbacks to the children that need them.

### Placing shared state too low in the tree

**Problem:** A child that needs to coordinate siblings owns the value, so other components cannot use it without awkward workarounds.

**Fix:** Move the state to the closest common parent of the components that depend on it, then pass values and callbacks down.

### Placing all state at the page root

**Problem:** The page root becomes a distant owner of local details that no other component needs.

**Fix:** Keep ephemeral state near its consumer. Lift state only as far as coordination requires.

### Recomputing related data differently in multiple components

**Problem:** A table and a result count each implement their own slightly different filtering rules.

**Fix:** Calculate the derived result once at the appropriate parent level and pass it to all consumers.

### Using Effects to synchronize a local calculation

**Problem:** An Effect copies filtered products, a count, or a full name into state after rendering.

**Fix:** Derive values from current props and state during rendering. Use Effects to synchronize with external systems, not to keep internal values in sync.

### Building every interaction and layout at the same time

**Problem:** It is hard to tell whether a bug comes from the visual hierarchy, data flow, or state updates.

**Fix:** Build a static version first, then add the minimum state and interactions. This makes each stage easier to inspect.

### Using array positions as keys for changing lists

**Problem:** Filtering or reordering causes React to associate state or DOM with the wrong item.

**Fix:** Use a stable identifier from the data. See topics 019 and 024.

### Ignoring empty, loading, and error states

**Problem:** The layout works only when data is present and filtering finds a result.

**Fix:** Include each meaningful data and interaction state in the design. Keep loading, failure, and successful empty results distinct when their causes or actions differ.

### Treating every child event as a direct state command

**Problem:** A child becomes coupled to the parent's internal state structure.

**Fix:** Define semantic callbacks that report user intent, such as `onFilterTextChange` or `onSelectProduct`. Let the state owner decide how to update its state.

### Optimizing before the component model is clear

**Problem:** Memoization and custom caching add complexity while state ownership and derived values are still incorrect.

**Fix:** First make data flow and rendering correct. Measure a real performance issue before adding an optimization. Topic 060 covers memoization.

---

## Q&A review

### 1. What does it mean to think in React?

It means decomposing a design into components, rendering it from data, identifying the minimum changing state, and making data flow through explicit props and callbacks.

### 2. What should I examine before writing components?

The design, data shape, user actions, visible states, and any existing components or design-system rules.

### 3. How do I decide where a component boundary belongs?

Look for a clear responsibility, a meaningful reusable unit, a distinct data contract, or a state boundary. Do not create a component for every markup element.

### 4. Does the React component hierarchy need to match the DOM tree exactly?

No. The component tree describes responsibilities and composition. It can be more or less abstract than the final DOM structure.

### 5. Why build a static version first?

It lets you validate the hierarchy, markup, and data rendering before adding the separate complexity of state and user interactions.

### 6. What values usually belong in state?

Values that change over time and must be remembered to render the interface, such as a user's current query or selected filter.

### 7. Should the original data always be in component state?

No. It may arrive through props or another data layer. State is for information owned and changed by the component, not every value it displays.

### 8. Should a filtered array be stored in state?

Usually not. It can be calculated from the source data and current filter state during render.

### 9. How can I detect redundant state?

Ask whether the value can be calculated from current props or other state. If so, storing a second copy can make the values disagree.

### 10. Where should state live when multiple components need it?

In a common parent that can coordinate them, typically the closest common parent that needs to own the value.

### 11. How does a child request an update to parent-owned state?

The parent passes a callback down as a prop. The child calls it in response to an event, and the parent updates its state.

### 12. What is meant by data flowing down and events flowing up?

Parents pass values to children through props; children report user actions through callbacks supplied by their parent.

### 13. Should all state live in the page component?

No. Keep local transient state near the component that uses it unless another component needs to coordinate with it.

### 14. Is grouping derived data allowed during render?

Yes, when the calculation is pure and operates on the current inputs. Mutating fresh local arrays is safe; mutating props or shared data is not.

### 15. When should I use an Effect to update derived data?

Usually not. Calculate internal values from props and state during rendering. Use an Effect when synchronizing with an external system.

### 16. How should a filterable table handle no matching rows?

Render a deliberate empty-state message or action instead of an unexplained blank area.

### 17. Why are stable keys relevant to component design?

Keys help React match list items across insertions, filtering, and reordering so each item's identity and state remain attached to the correct data.

### 18. Should I build the tree top-down or bottom-up?

Either is valid. Top-down clarifies page data flow; bottom-up helps refine leaf components. Combine the approaches as needed.

### 19. What if state ownership changes as the interface evolves?

Move the state to the component that now needs to coordinate its consumers, then pass its value and callbacks through the tree.

### 20. When should I optimize a derived calculation?

After the data flow is correct and measurement shows the calculation is a meaningful performance cost. Keep the initial design simple.

---

## Practice task

Design and implement a searchable, filterable directory of courses.

1. Sketch the page design and list the user actions before creating components.
2. Define a course data shape with a stable ID, title, subject, level, and availability.
3. Draw a component hierarchy and write one responsibility for each component.
4. Build a static version using props and realistic sample data.
5. List every value that changes and every value that can be derived.
6. Store only the search query and selected level as UI state.
7. Place those state values in the nearest component that coordinates the filter controls and result list.
8. Pass current values and callbacks to controlled child components.
9. Derive matching courses and the visible result count during render.
10. Add empty, loading, and error states if the data source requires them.
11. Use semantic headings, labels, buttons, list markup, and stable keys.
12. Test the initial state, a matching query, no matches, each level, and changing the course data prop.
13. Review whether any component is too broad or split without a clear reason.

The task is complete when each state value has one owner, derived results never get out of sync, controls update the list through props and callbacks, and the component hierarchy is understandable from its names and responsibilities.

---

## Related topics

- [014 - Props and passing data](014-props-and-passing-data.md)
- [016 - The children prop and nested content](016-children-prop-and-nested-content.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [019 - Rendering collections and choosing stable keys](019-rendering-collections-and-stable-keys.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [022 - Designing reusable component APIs](022-designing-reusable-component-apis.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [037 - State with useState](037-state-with-usestate.md)
- [040 - Updating object state immutably](040-updating-object-state-immutably.md)
- [041 - Updating array state immutably](041-updating-array-state-immutably.md)
- [042 - Derived values and avoiding duplicated state](042-derived-values-and-duplicated-state.md)
- [043 - Lifting state up and sharing data](043-lifting-state-up-and-sharing-data.md)
- [060 - Memoization, useId, useMemo, and useCallback](060-memoization-useid-usememo-usecallback.md)
- [097 - Semantic HTML and accessible React components](097-semantic-html-and-accessible-components.md)

---

## Official references

- [React: Thinking in React](https://react.dev/learn/thinking-in-react)
- [React: Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [React: Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React: Rendering Lists](https://react.dev/learn/rendering-lists)
- [React: You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
