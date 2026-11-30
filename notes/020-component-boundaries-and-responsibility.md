# 020 - Component Boundaries and Responsibility

> **Level:** Beginner - **Stage:** Foundations - **Prerequisites:** Topics 013-019
>
> **Core idea:** A useful component boundary gives a part of the interface a clear responsibility and an understandable contract. Split a UI where it improves ownership, composition, reuse, or changeability, and keep markup together when another boundary would only add indirection.

## Learning objectives

By the end of this chapter, you should be able to:

- Describe an interface as a hierarchy of components with clear responsibilities.
- Choose component boundaries based on behavior, data, reuse, and change rather than element count alone.
- Recognize when a component is doing too many unrelated jobs.
- Avoid extracting a component for every small DOM element.
- Define focused props and callbacks that make data flow explicit.
- Decide which component should own a piece of state.
- Lift shared state to the closest common parent when components must coordinate.
- Distinguish component state from values that can be derived from props or other state.
- Use composition and named content regions to reduce coupling between a layout and page-specific content.
- Separate UI components from reusable non-visual logic when that improves clarity.
- Organize component files around ownership and change without following a one-component-per-file rule.
- Consider semantics, accessibility, testing, and performance when choosing boundaries.

---

## Prerequisites

Read topics 013-019 first. You should understand function components, props, children, composition, conditional rendering, lists, and keys.

This chapter explains how to decide where components should begin and end. Topic 017 covers composition and containment. Topic 021 develops pure and predictable rendering. Topics 022-023 cover reusable component APIs and planning a component hierarchy. Topic 024 explains identity and state preservation. Topics 037-047 cover state design. Topic 050 covers Context. Topic 147 covers the Rules of React.

---

## Theory notes

### A component boundary gives a part of the UI a name and a contract

A React component is a function that describes part of the interface. Its inputs are usually props and context, and it may also own state. A useful component boundary lets a reader understand what that part does without tracing every detail of the whole page.

For example, a product page may be assembled from a page shell, search controls, a product result list, and product cards. The exact hierarchy depends on the page's data and interactions. The goal is not to create the largest possible component library; it is to make the interface easier to understand and change.

A component contract usually includes:

- The responsibility the component owns.
- The props it accepts and the values they represent.
- The callbacks through which a parent can respond to interaction.
- Any state the component owns internally.
- The structure or content it renders.
- Any important behavioral or accessibility expectations.

The component name and API should make the contract easy to infer. A caller should not need to know unrelated implementation details to use it correctly.

### Start with the interface and its information

Before extracting components, inspect the interface and the data it displays:

1. Identify the page's major regions and repeated patterns.
2. Name the pieces that have a clear purpose.
3. Determine which data each piece needs.
4. Identify which interactions change visible data or state.
5. Arrange the pieces into a parent and child hierarchy.
6. Build the static output before adding interaction when that makes the structure easier to reason about.
7. Add state to the component that must coordinate the affected pieces.

This process helps avoid arbitrary component boundaries based only on the shape of the markup. UI hierarchy and data hierarchy often correspond because both describe the same information, but they do not need to match exactly.

### Optimize for cohesion and clear responsibility

A component is cohesive when its props, state, behavior, and rendered output work together toward one understandable purpose. That purpose does not have to be tiny. A page component can own a whole page's composition. A feature component can coordinate a search form and its result list. A row component can render one item.

Single responsibility is a useful guide, not a rule that every component may contain exactly one operation or one HTML element. Keep together the code that changes together and belongs to the same UI responsibility. Split apart behavior that has a distinct purpose, lifecycle, data contract, or reuse need.

For example, a ProductExplorer can coordinate a search query, selected category, and visible products because those values work together as one feature. ProductCard can render one product because it has a clear repeated role. It may not help to create a component for each span inside ProductCard unless that span has independent behavior or meaning.

### Good reasons to create a component boundary

An extraction is useful when it does one or more of the following:

- Gives a meaningful name to a region or behavior.
- Encapsulates a repeated pattern so changes stay consistent.
- Separates a piece of state and its interactions from unrelated UI.
- Makes parent composition easier to read.
- Gives a reusable layout or feature a focused interface.
- Makes a complicated region easier to test in isolation.
- Creates a clear semantic or accessibility unit.
- Separates behavior that changes for different reasons.
- Keeps a large conditional or list implementation from obscuring its parent.

These are signals, not a checklist that every component must satisfy. A small page-specific component can still be useful if the name clarifies the page. A component used once can still be a good boundary when it owns coherent behavior.

### Keep simple markup together when a new boundary adds little

Do not extract a component merely because a JSX element exists or because a section has a few lines:

~~~jsx
function UserName({ name }) {
  return <span>{name}</span>;
}

function Profile({ user }) {
  return (
    <section>
      <h1>
        <UserName name={user.name} />
      </h1>
      <p>{user.biography}</p>
    </section>
  );
}
~~~

UserName adds an abstraction without defining its own responsibility, behavior, or useful reuse. Keeping the expression in Profile may be clearer:

~~~jsx
function Profile({ user }) {
  return (
    <section>
      <h1>{user.name}</h1>
      <p>{user.biography}</p>
    </section>
  );
}
~~~

A tiny component is not automatically bad. It is unnecessary when its name, contract, or reuse does not improve the code. Prefer the smallest hierarchy that makes the responsibilities clear.

### Recognize a component that has too many responsibilities

A component may have grown too broad when:

- It combines unrelated areas such as authentication, filtering, formatting, navigation, and modal behavior.
- Its props and state describe several different features.
- It has many branches that replace most of the UI with unrelated layouts.
- A small change requires understanding a large amount of unrelated code.
- The component has several independent effects or event workflows.
- The JSX is hard to scan because repeated sections and nested conditions dominate it.
- It is difficult to describe what it does in one clear sentence.

Do not split a large component only to lower its line count. Identify its responsibilities and data flow first, then extract components that make those relationships easier to follow.

### Avoid components that are too small or too generic

Too many tiny components can make readers jump among files to understand simple markup. Warning signs include:

- Components that only forward every prop without adding behavior, semantics, or a useful name.
- One-use wrappers that exist only to hide a single element.
- Several layers that pass the same values through unchanged.
- Component names that describe a tag or style instead of the role.
- An abstraction with many flags for unrelated modes.

A generic component can become harder to use than a few focused components:

~~~jsx
<Surface
  isCard
  isMenu
  isDialog
  hasSidebar
  isCompact
  isFloating
/>
~~~

These flags allow many combinations, some of which may not make sense. Compose focused components around a shared primitive, or define a small set of coherent variants. Topic 022 covers component API design.

### Put state where the responsibility lives

State belongs in the component that owns the meaning and updates of that value. Start by asking which part of the UI needs the value and which component should coordinate its changes:

- If one small component uses and updates a value, local state may be appropriate.
- If sibling components must stay in sync, move the state to their closest common parent.
- If a page or feature coordinates several related children, that feature component may own the shared state.
- If many distant components need shared information, first examine the hierarchy and prop contracts; Context may be appropriate for a genuinely shared value.

Avoid placing every state value at the top of the application. State that is shared by only one region should usually remain near that region. Keeping state local can limit unrelated updates and make its lifecycle easier to understand.

### Lift state only when components need to coordinate

If two controls must always reflect one shared value, let their closest common parent own the state and pass the value and callbacks to them:

~~~jsx
import { useState } from "react";

function TemperatureConverter() {
  const [celsius, setCelsius] = useState("");
  const fahrenheit = celsius === "" ? "" : (Number(celsius) * 9) / 5 + 32;

  return (
    <section>
      <h2>Temperature converter</h2>
      <TemperatureInput
        label="Celsius"
        value={celsius}
        onChange={setCelsius}
      />
      <TemperatureOutput label="Fahrenheit" value={fahrenheit} />
    </section>
  );
}

function TemperatureInput({ label, value, onChange }) {
  return (
    <label>
      {label}
      <input
        inputMode="decimal"
        value={value}
        onChange={event => onChange(event.target.value)}
      />
    </label>
  );
}

function TemperatureOutput({ label, value }) {
  return (
    <p>
      {label}: {value}
    </p>
  );
}
~~~

TemperatureConverter owns the source value because it determines both the input and the derived output. TemperatureInput reports edits through a callback. TemperatureOutput receives the calculated result. The children do not maintain competing copies of the same temperature.

If the two parts do not need to coordinate, lifting their state further up can make the owner and data flow less clear. See topic 043 for more on sharing state.

### Pass data and callbacks through explicit props

Props communicate the relationship between a parent and a child. Give a child the values it needs and callbacks that describe the actions it can report:

~~~jsx
function TaskList({ tasks, onComplete }) {
  return (
    <ul>
      {tasks.map(task => (
        <TaskRow
          key={task.id}
          task={task}
          onComplete={() => onComplete(task.id)}
        />
      ))}
    </ul>
  );
}

function TaskRow({ task, onComplete }) {
  return (
    <li>
      <span>{task.title}</span>
      <button type="button" onClick={onComplete}>
        Complete
      </button>
    </li>
  );
}
~~~

TaskRow does not reach into TaskList's state. It receives the task it displays and a callback for the user action. The state owner decides what completing a task means and how to update the collection.

Use clear prop names that describe values and events. Names such as onSave and onSelect usually communicate callbacks. Avoid passing a large object or broad application context when the child only needs one or two fields.

### Separate state from derived values

Not every changing display value needs its own state. If a value can be calculated from current props and state, derive it during rendering:

~~~jsx
function CartSummary({ items }) {
  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return <p>{totalItems} items in your cart.</p>;
}
~~~

Storing totalItems separately could make it disagree with items after an update. Keep one source of truth and calculate the display value from it. Topic 042 explains derived data and duplicated state.

### Use composition to separate structure from specific content

A layout can own common structure while the caller provides the page-specific content:

~~~jsx
function AccountLayout({ navigation, children }) {
  return (
    <div className="account-layout">
      <aside>{navigation}</aside>
      <main>{children}</main>
    </div>
  );
}

function BillingPage() {
  return (
    <AccountLayout navigation={<AccountNavigation />}>
      <BillingSettings />
    </AccountLayout>
  );
}
~~~

AccountLayout owns the arrangement and landmarks. It does not import or hard-code BillingSettings. This keeps the layout independent of a particular page. Use children for one main region and named props for distinct slots such as navigation, toolbar, or footer. Topic 017 covers composition and containment.

### Separate UI components from reusable non-visual logic

A component should describe UI. If logic is useful across components and has a clear lifecycle relationship with React state or Effects, a custom Hook may be a better boundary. If it is a pure transformation with no React behavior, a regular function may be simpler:

~~~jsx
function formatCurrency(amount, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency
  }).format(amount);
}

function Price({ amount, currency = "USD" }) {
  return <span>{formatCurrency(amount, currency)}</span>;
}
~~~

formatCurrency does not need to be a component because it returns a value rather than UI and does not use React state. Do not create a custom Hook for a simple calculation. Topic 050 and later Hook topics cover when custom Hooks are useful.

### Co-locate code that changes together

Component boundaries do not automatically dictate file boundaries. Place code where its ownership is easy to see:

- A page-specific helper may live beside the page that uses it.
- A feature's components and state logic may be grouped in a feature folder.
- A component reused across unrelated features may belong in a shared module.
- A pure formatter may live in a utilities module if several parts of the app use it.
- A public package component may need a stable export and documented contract.

Do not create one file per component as a universal rule. A group of small, tightly related components can be easier to understand in one file. Split files when navigation, reuse, ownership, or change frequency benefits from it.

### Component boundaries should support semantic and accessible UI

The element a component renders should fit its role. A ProductList should provide meaningful list structure. A SearchField should have a label. A disclosure component should expose whether it is expanded. A component boundary does not make its output accessible automatically.

Keep labels, status text, keyboard interaction, and focus behavior close to the UI that owns them. Avoid wrappers that create invalid nesting or unnecessary landmarks. If splitting markup makes its relationships harder to understand, keep related semantics together.

### Consider testing, but do not split only for a test

A clear boundary can make behavior easier to test. A ProductFilter can be tested with varied input, and ProductRow can be checked for its displayed task and button behavior. But extracting every expression just to create a test target adds indirection.

Test the behavior that matters to users: visible results, state transitions, form input, accessibility, and interactions between components. Prefer tests that exercise the public component contract. Topic 148 covers React's act testing API.

### Do not confuse component boundaries with performance optimization

Extracting a component may improve organization, but it does not automatically make rendering faster. A child component may still render when its parent renders. Memoization and other performance strategies should follow measurement and clear ownership, not be added to every component.

The main purpose of a boundary is to clarify responsibilities and data flow. Topics 021 and 060 cover predictable rendering and memoization separately.

### Keep component definitions stable

Define component functions at module scope rather than inside another component's render:

~~~jsx
function AccountPage({ account }) {
  return <AccountDetails account={account} />;
}

function AccountDetails({ account }) {
  return <h1>{account.name}</h1>;
}
~~~

Defining a child component inside a parent creates a new function identity during each parent render. React can treat it as a different component type and reset state below it. Component boundaries are useful only when the component identity itself remains stable. See topics 013 and 024.

### Make render responsibilities predictable

Keep a component's render as a calculation of UI from props, state, and context. Do not use a component boundary to conceal mutations or external side effects. User actions belong in event handlers. Synchronization with external systems belongs in an Effect when necessary.

A clear boundary makes it easier to see which component owns a value and which component merely displays it. Topic 021 develops purity and predictable rendering.

---

## Example walkthrough

### Compose a product explorer from focused components

The feature needs to coordinate two filters and a result list. ProductExplorer owns the filter state because that state determines the visible products:

~~~jsx
import { useState } from "react";

function ProductExplorer({ products }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProducts = products.filter(product => {
    const matchesQuery = product.name
      .toLowerCase()
      .includes(normalizedQuery);
    const matchesCategory =
      category === "all" || product.category === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <section>
      <h1>Products</h1>
      <ProductFilters
        query={query}
        category={category}
        onQueryChange={setQuery}
        onCategoryChange={setCategory}
      />
      <ProductResults products={visibleProducts} />
    </section>
  );
}

function ProductFilters({
  query,
  category,
  onQueryChange,
  onCategoryChange
}) {
  return (
    <div className="product-filters">
      <label>
        Search products
        <input
          type="search"
          value={query}
          onChange={event => onQueryChange(event.target.value)}
        />
      </label>

      <label>
        Category
        <select
          value={category}
          onChange={event => onCategoryChange(event.target.value)}
        >
          <option value="all">All categories</option>
          <option value="books">Books</option>
          <option value="home">Home</option>
          <option value="technology">Technology</option>
        </select>
      </label>
    </div>
  );
}

function ProductResults({ products }) {
  if (products.length === 0) {
    return <p>No products match these filters.</p>;
  }

  return (
    <ul className="product-results">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </ul>
  );
}

function ProductCard({ product }) {
  return (
    <li>
      <article>
        <h2>{product.name}</h2>
        <p>{product.description}</p>
        <p>Category: {product.category}</p>
      </article>
    </li>
  );
}
~~~

Each component has a focused role:

1. ProductExplorer owns query and category because both controls coordinate the visible collection.
2. ProductFilters renders labeled controls and reports edits through callbacks.
3. ProductResults owns the result-list presentation and empty message.
4. ProductCard presents one product and does not know how the filter works.
5. Products remain data passed through props, and the list uses each product's stable ID.

The input fields are controlled by parent state. If the filters did not need to coordinate with results, the state could be local to ProductFilters. Ownership follows the data flow and behavior, not a fixed rule that every input belongs in the page.

### Lift state to coordinate sibling panels

Suppose an interface allows only one panel to be expanded at a time. The common parent owns the active panel ID and passes each child its current state and callback:

~~~jsx
import { useState } from "react";

function HelpAccordion({ topics }) {
  const [activeId, setActiveId] = useState(null);

  return (
    <div>
      {topics.map(topic => (
        <HelpPanel
          key={topic.id}
          topic={topic}
          isOpen={activeId === topic.id}
          onToggle={() => {
            setActiveId(currentId =>
              currentId === topic.id ? null : topic.id
            );
          }}
        />
      ))}
    </div>
  );
}

function HelpPanel({ topic, isOpen, onToggle }) {
  return (
    <section>
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={onToggle}
        >
          {topic.title}
        </button>
      </h2>
      {isOpen && <p>{topic.answer}</p>}
    </section>
  );
}
~~~

HelpAccordion owns activeId because the one-open-at-a-time rule applies across its children. Each HelpPanel receives a boolean and callback, so it does not keep a conflicting copy of the shared state. If each panel could open independently, local state inside each panel could be a simpler design.

### Refactor a component that mixes responsibilities

Imagine a page component that fetches data, owns search state, renders every filter, formats every row, manages a modal, and shows unrelated navigation. Do not split it into components at arbitrary line breaks. First identify the decisions:

- Which state must coordinate the filters and results?
- Which region is shared page structure?
- Which part repeats for each data item?
- Which interaction has a distinct lifecycle?
- Which calculations are pure transformations?

Then create a hierarchy that reflects those responsibilities. Keep data ownership with the feature that coordinates it, keep each repeated row coherent, and pass page-specific content into shared layouts. Refactor gradually and compare the behavior before and after each change.

---

## Common mistakes and debugging

### Creating a component for every HTML element

**Problem:** Simple markup is spread across many tiny components with no independent purpose.

**Fix:** Keep the markup together unless a name, behavior, semantic unit, reuse, or testing boundary makes the code clearer.

### Keeping an entire application in one component

**Problem:** Unrelated state, data transformations, conditionals, and UI all live in one large function.

**Fix:** Identify cohesive regions and extract them around their responsibilities. Keep the parent responsible for composition.

### Splitting by line count alone

**Problem:** A component is extracted because it has many lines, even though its new boundary obscures data flow.

**Fix:** Split where ownership, behavior, or change differs. Line count can signal complexity but should not decide the architecture.

### Mixing unrelated features in one component

**Problem:** A component manages navigation, authentication, search, and a modal as unrelated responsibilities.

**Fix:** Separate distinct feature workflows and keep their state close to the components that coordinate them.

### Creating a generic component with too many flags

**Problem:** Many boolean props enable confusing combinations and unrelated roles.

**Fix:** Use purpose-specific components or compose smaller primitives with a focused API.

### Passing every page value through every intermediate component

**Problem:** Layout components accept data that they do not use only to forward it to descendants.

**Fix:** Compose the configured feature as children or pass data directly to the component that needs it. Consider Context only for genuinely shared distant values.

### Duplicating shared state in sibling components

**Problem:** Two components store separate values that are meant to represent the same choice.

**Fix:** Lift the shared state to their closest common parent and pass the value and event callbacks down.

### Lifting all state to the application root

**Problem:** Unrelated pages and features become dependent on one top-level state owner.

**Fix:** Keep state near the lowest component that can coordinate all consumers. Move it higher only when more components need to share it.

### Storing values that can be derived

**Problem:** A total, filtered collection, or display label is stored separately and becomes stale.

**Fix:** Calculate derived values from the current props and state. Keep a single source of truth.

### Making a layout know about one specific page

**Problem:** A supposedly shared layout imports and renders a concrete page's content directly.

**Fix:** Pass the page through children or a named content prop so the layout owns structure and the caller owns page content.

### Moving logic into a component when it is not UI

**Problem:** A pure formatter or calculation is wrapped in a React component solely to reuse it.

**Fix:** Use an ordinary function for a pure value calculation. Use a custom Hook for reusable React state or Effect logic when that relationship is clear.

### Moving event behavior into the wrong owner

**Problem:** A leaf component directly changes data owned by a parent through hidden shared state.

**Fix:** Give the child an explicit callback. Let the state owner decide how to update the data.

### Defining a child component inside its parent

**Problem:** A component function is recreated inside another component on each render.

**Fix:** Declare components at module scope and pass their changing data through props.

### Treating a boundary as a performance optimization

**Problem:** Components are extracted or memoized under the assumption that boundaries automatically prevent rendering.

**Fix:** Design boundaries for clarity first. Measure performance and optimize the actual bottleneck separately.

### Organizing one file per component without a reason

**Problem:** Small related components are split into files that make routine changes harder to follow.

**Fix:** Group tightly related components when ownership and use are local. Split files when reuse, size, or independent change makes it helpful.

### Ignoring accessibility when extracting markup

**Problem:** A component split separates a control from its label, state description, or focus behavior.

**Fix:** Keep accessible relationships explicit across props and rendered markup. Verify the full interaction, not only the isolated visual component.

---

## Q&A review

### 1. What is a component boundary?

It is the point where a part of the UI has a distinct responsibility and a defined relationship to its parent through props, children, or shared context.

### 2. What makes a component boundary useful?

It makes responsibility, reuse, state ownership, composition, testing, or future changes easier to understand.

### 3. Should every HTML element be a component?

No. Extract an element when it has a meaningful role, behavior, reuse, or independent contract.

### 4. Should a component do exactly one tiny task?

No. It should have a coherent responsibility. That responsibility may include several related operations.

### 5. What is a sign that a component is too large?

It combines unrelated workflows, owns unrelated state, has many independent branches, or is hard to describe and change as one unit.

### 6. What is a sign that a component is too small?

It only forwards props or hides simple markup without adding a name, behavior, semantics, reuse, or clarity.

### 7. Where should shared state live?

In the closest common parent that can coordinate all components that need the value.

### 8. Should every state value live in the page component?

No. Keep local state near its owner and lift it only when other components need to coordinate with it.

### 9. What is the difference between state and a derived value?

State is stored and updated over time. A derived value can be calculated from current props or state and usually should not be stored separately.

### 10. How should a child report an interaction to a parent?

The parent passes a callback prop, and the child calls it with the relevant data.

### 11. Should a shared layout import a particular page?

Usually not. The caller should supply page-specific content through children or a named prop.

### 12. Is a component used once still useful?

Yes, if it has a coherent responsibility or makes the parent easier to understand. Reuse is not the only reason to create a component.

### 13. When should logic become a custom Hook?

When React state or Effect behavior is reusable and has a clear lifecycle relationship. Pure calculations can usually stay ordinary functions.

### 14. Does a component boundary automatically improve performance?

No. It primarily organizes UI and data flow. Use profiling to identify actual performance issues.

### 15. Should every component be in its own file?

No. Group related components when it clarifies ownership, and split files when reuse or independent change warrants it.

### 16. What does lifting state up mean?

Moving shared state from sibling components to their closest common parent, which then passes values and callbacks down.

### 17. When is Context appropriate?

When information is needed by many components in a subtree and explicit props or clearer composition are not a better fit.

### 18. How do keys relate to component boundaries?

Keys identify repeated sibling component instances in a collection. The parent that maps the items supplies the keys.

### 19. Should a leaf component know how the parent stores its state?

No. It should receive the values and callbacks needed for its own responsibility, without depending on the parent's internal storage.

### 20. How do I know whether to split a component?

Check whether the proposed boundary clarifies a responsibility, state owner, contract, or change pattern. If it only adds indirection, keep the code together.

---

## Practice task

Refactor a searchable directory page into components with focused responsibilities.

1. Sketch the page's regions and list the data each region needs.
2. Identify the state that controls both the search input and visible results.
3. Place that state in the closest common parent that coordinates the controls and results.
4. Extract a labeled SearchControls component that receives values and callbacks.
5. Extract a DirectoryResults component that owns the result list and empty message.
6. Extract a DirectoryRow only if it clarifies repeated markup or row behavior.
7. Pass stable item IDs as keys from the component that maps the rows.
8. Keep pure filtering and formatting logic in ordinary functions when that makes it easier to understand.
9. Keep page-specific content out of any shared layout.
10. Avoid a component for every small span or wrapper.
11. Check that props describe clear inputs and callbacks rather than forwarding unrelated page data.
12. Verify that labels, keyboard behavior, and empty-state content remain understandable.
13. Change the search and confirm the filters and results stay coordinated.
14. Review whether any state has been duplicated or lifted farther than necessary.

The refactor is complete when each component has a clear purpose, the data flow is explicit, shared state has one owner, and the page remains easier to follow than the original.

---

## Related topics

- [013 - Function components and component naming](013-function-components-and-naming.md)
- [014 - Props and passing data](014-props-and-passing-data.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [018 - Conditional rendering patterns](018-conditional-rendering-patterns.md)
- [019 - Rendering collections and choosing stable keys](019-rendering-collections-and-stable-keys.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [022 - Designing reusable component APIs](022-designing-reusable-component-apis.md)
- [023 - Thinking in React: from a design to a component tree](023-thinking-in-react-and-component-trees.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [037 - State with useState](037-state-with-usestate.md)
- [042 - Derived values and avoiding duplicated state](042-derived-values-and-duplicated-state.md)
- [043 - Lifting state up and sharing data](043-lifting-state-up-and-sharing-data.md)
- [044 - Single source of truth and state ownership](044-single-source-of-truth-and-state-ownership.md)
- [045 - Controlled and uncontrolled component APIs](045-controlled-and-uncontrolled-component-apis.md)
- [047 - Reducer design, transitions, and state machines](047-reducer-design-and-state-machines.md)
- [050 - Context and useContext](050-context-and-usecontext.md)
- [060 - Memoization, useId, useMemo, and useCallback](060-memoization-useid-usememo-usecallback.md)
- [147 - Rules of React](147-rules-of-react.md)
- [148 - React act testing API](148-react-act-testing-api.md)
- [149 - React Profiler API](149-react-profiler-api.md)

---

## Official references

- [React: Thinking in React](https://react.dev/learn/thinking-in-react)
- [React: Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React: Managing State](https://react.dev/learn/managing-state)
- [React: Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [React: Rules of React](https://react.dev/reference/rules)
- [React: Components and Hooks Must Be Pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)
