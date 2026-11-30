# 017 - Composition, Containment, and Reusable Layouts

> **Level:** Beginner - **Stage:** Foundations - **Prerequisites:** Topics 007-016
>
> **Core idea:** Composition builds a larger interface by arranging smaller components together. Use props to configure a component, children to supply its main content, and named props for distinct regions. Design boundaries around clear responsibilities rather than forcing every screen into one generic component.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain composition as building a UI from nested React components.
- Plan a component hierarchy from a screen, design, or data model.
- Use containment when a wrapper owns structure but not the details of its content.
- Use props to specialize or configure a component for a particular use.
- Choose between children, named content props, data props, and explicit child components.
- Design reusable page shells and layouts with clear semantic regions.
- Keep data ownership and component responsibilities visible.
- Avoid over-generalized components, unnecessary extraction, and inheritance-based UI reuse.
- Recognize how composition interacts with state, identity, lists, and accessibility.

---

## Prerequisites

Read topics 007-016 first. You should understand JSX, function components, props, and the children prop.

This chapter focuses on assembling components into reusable interfaces. Topic 018 covers conditional rendering. Topic 020 develops component boundaries and responsibility. Topic 021 covers predictable rendering. Topic 024 explains identity and keys. Topic 043 covers lifting state up, and topic 050 introduces Context. Topic 124 covers lower-level React APIs that are usually unnecessary for ordinary composition.

---

## Theory notes

### Composition assembles a larger UI from components

Composition means using components together to describe a larger interface. A page can render a layout, the layout can render a navigation region and a content region, and the content region can render feature components:

~~~jsx
function App() {
  return (
    <SiteLayout>
      <DashboardPage />
    </SiteLayout>
  );
}

function SiteLayout({ children }) {
  return (
    <div className="site-layout">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
~~~

SiteLayout owns the shared page frame. App chooses which page appears inside it. React renders the nested component tree described by the JSX.

Composition is a way to organize behavior and markup. It is not a special rendering mode, and it does not require an inheritance hierarchy. A component can render another component using JSX and pass it data or nested content.

### Start by identifying responsibilities

When a screen grows, identify meaningful responsibilities before extracting components:

- Repeated pieces of UI may deserve a reusable component.
- A region with its own behavior or data requirements may deserve a boundary.
- A section that can be described clearly by its name may make the page easier to scan.
- A unit that needs separate tests or styling may benefit from a component boundary.
- A visual wrapper that is reused with different inner content may be a layout or containment component.

Do not make every HTML element its own React component. A component boundary adds a name, props, and another place for a reader to navigate. Extract when the boundary clarifies the code or enables useful reuse.

React's Thinking in React workflow starts by breaking a design into a component hierarchy, then building a static version from data before adding interactions. Component structure and data structure often align because both represent the same information. A hierarchy is a practical model, not a rule that every visual box must be a component.

### Think in a component tree

Components describe relationships between interface regions. For a simple shop page, the hierarchy might be:

~~~text
ShopPage
├── SiteLayout
│   ├── SiteHeader
│   └── SiteFooter
└── ProductCatalog
    ├── CatalogFilters
    └── ProductGrid
        └── ProductCard
~~~

This tree answers useful questions:

- Which component owns the overall page?
- Which parts are shared across pages?
- Which component repeats for each product?
- Which component owns filter state or product data?
- Which details belong to a card and which belong to the catalog?

The tree can change as the design evolves. Keep it aligned with actual responsibilities and information flow instead of treating it as a fixed architecture diagram.

### Containment: a component wraps content it does not need to know

Containment is useful when a component owns a visual or semantic container while the parent decides what goes inside it:

~~~jsx
function Notice({ children }) {
  return (
    <aside className="notice">
      {children}
    </aside>
  );
}

function BillingPage() {
  return (
    <Notice>
      <h2>Payment method expires soon</h2>
      <p>Update your card to avoid interruption.</p>
      <button type="button">Update payment</button>
    </Notice>
  );
}
~~~

Notice does not need separate props for every possible heading, paragraph, and button. It owns the aside and its reusable styling. BillingPage controls the specific content.

Containment is especially useful for cards, panels, dialogs, page shells, and layout components. It allows a wrapper to stay independent of the details of its child content.

### Specialization: configure a component through props

Props specialize a component when it has a known set of variations:

~~~jsx
function StatusBadge({ status }) {
  const label = status === "ready" ? "Ready" : "Pending";
  const className =
    status === "ready" ? "badge badge-ready" : "badge badge-pending";

  return <span className={className}>{label}</span>;
}

function TaskSummary() {
  return (
    <div>
      <StatusBadge status="ready" />
      <StatusBadge status="pending" />
    </div>
  );
}
~~~

The same component type uses a prop to choose a supported variation. Props work well when the component's differences are simple, named, and part of one coherent responsibility.

A component can combine specialization and containment:

~~~jsx
function Callout({ tone, title, children }) {
  return (
    <aside className={"callout callout-" + tone}>
      <h2>{title}</h2>
      <div className="callout-content">{children}</div>
    </aside>
  );
}

function SecurityPage() {
  return (
    <Callout tone="warning" title="Protect your account">
      <p>Use a unique password and turn on two-step verification.</p>
      <SecuritySettingsLink />
    </Callout>
  );
}
~~~

The tone and title configure the callout. The nested content supplies its main body. Keep a component's variants understandable, and avoid adding flags for unrelated behaviors.

### Use children for one primary content region

When a component has one main content area, children usually expresses the API naturally:

~~~jsx
function CenteredPage({ children }) {
  return (
    <main className="centered-page">
      <div className="centered-page-content">{children}</div>
    </main>
  );
}

function SignInRoute() {
  return (
    <CenteredPage>
      <SignInForm />
    </CenteredPage>
  );
}
~~~

CenteredPage owns alignment and width. SignInRoute chooses the form. The layout component does not need to know the form's internal fields.

Use children when the caller should control the composition and ordering of the inner content. Do not use it as a catch-all for several regions that have separate meanings or behavior.

### Use named props or components for distinct regions

A layout with separate regions can expose named props:

~~~jsx
function AdminLayout({ navigation, toolbar, children }) {
  return (
    <div className="admin-layout">
      <aside className="admin-navigation">{navigation}</aside>
      <div className="admin-workspace">
        <header className="admin-toolbar">{toolbar}</header>
        <main>{children}</main>
      </div>
    </div>
  );
}

function UsersRoute() {
  return (
    <AdminLayout
      navigation={<AdminNavigation />}
      toolbar={<UserToolbar />}
    >
      <UserTable />
    </AdminLayout>
  );
}
~~~

The names navigation and toolbar communicate their roles. Children is the main workspace. Named regions make a multi-slot layout clearer than requiring a caller to rely on an undocumented order of nested content.

For a reusable group of related pieces, a component family can make the hierarchy explicit:

~~~jsx
function Tabs({ children }) {
  return <div className="tabs">{children}</div>;
}

function TabList({ children }) {
  return <div role="tablist">{children}</div>;
}

function Tab({ children }) {
  return <button type="button" role="tab">{children}</button>;
}

function AccountTabs() {
  return (
    <Tabs>
      <TabList>
        <Tab>Profile</Tab>
        <Tab>Security</Tab>
      </TabList>
    </Tabs>
  );
}
~~~

This example shows the component structure only. A complete accessible tab interface also needs keyboard behavior, selected state, relationships between tabs and panels, and appropriate ARIA attributes. Use a well-tested tab implementation when building a production tab system.

### Keep data flow explicit

Composition does not make a child automatically know its parent's data. Pass data to the component that needs it:

~~~jsx
function OrderPage({ order }) {
  return (
    <PageLayout>
      <OrderSummary order={order} />
    </PageLayout>
  );
}

function PageLayout({ children }) {
  return <main className="page-layout">{children}</main>;
}

function OrderSummary({ order }) {
  return (
    <section>
      <h1>Order {order.number}</h1>
      <p>Status: {order.status}</p>
    </section>
  );
}
~~~

PageLayout does not receive an order prop because it does not use order. OrderPage supplies an already-configured OrderSummary as children. This keeps intermediate layout components from carrying data they do not need.

For values needed by several distant descendants, first consider clearer component extraction and explicit composition. Context can help when the data is genuinely shared throughout a subtree. Topic 050 explains Context and its tradeoffs.

### Put changing data with the component responsible for it

Composition helps arrange components, but it does not decide where changing state belongs. Keep state with a component that can own the update, then pass values and callbacks to the components that need them:

~~~jsx
import { useState } from "react";

function Accordion({ sections }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div>
      {sections.map((section, index) => (
        <AccordionSection
          key={section.id}
          title={section.title}
          isOpen={openIndex === index}
          onToggle={() => {
            setOpenIndex(openIndex === index ? -1 : index);
          }}
        >
          {section.content}
        </AccordionSection>
      ))}
    </div>
  );
}

function AccordionSection({ title, isOpen, onToggle, children }) {
  return (
    <section>
      <h2>
        <button type="button" onClick={onToggle} aria-expanded={isOpen}>
          {title}
        </button>
      </h2>
      {isOpen && <div>{children}</div>}
    </section>
  );
}
~~~

The example illustrates composition and data flow, not a complete accordion accessibility pattern. A production accordion may need additional relationships and keyboard details. The parent owns which section is open, while each section renders the supplied state and reports interaction through a callback. Topic 043 focuses on sharing state through a common parent.

### Keep component identity and keys stable

Composing components with JSX gives React explicit component types and positions in the tree. Keep component definitions stable at module scope and give repeated children stable keys:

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

Do not define ProductCard inside ProductGrid. A new nested function would be created on each render and could cause its subtree state to reset. Use stable data keys for items that can be inserted, removed, or reordered. Topic 024 explains component identity and keys.

### Reuse the right amount

Reusable does not mean universally configurable. A component with many unrelated boolean props can become difficult to reason about:

~~~jsx
<Surface
  isDialog
  isToast
  isNavigation
  hasSidebar
  isCompact
  isFloating
/>
~~~

When prop combinations describe unrelated concepts, separate the components or compose a smaller primitive into purpose-specific components:

~~~jsx
function Toast({ children }) {
  return (
    <div className="toast" role="status">
      {children}
    </div>
  );
}

function SaveConfirmation() {
  return <Toast>Changes saved.</Toast>;
}
~~~

Avoid both extremes: copying a large block of identical markup everywhere and building a universal component whose API has too many combinations. Extract a component when it gives the interface a useful name, isolates a responsibility, or makes repeated structure easier to change consistently.

### Composition is usually preferable to UI inheritance

React components are designed to be combined through JSX and props. To reuse UI structure or behavior, build a component from smaller components, pass children, and expose a focused prop interface. Do not subclass a component to inherit its visual structure for ordinary UI reuse.

JavaScript class inheritance remains a language feature, and React still supports class components, but it is not the usual way to share interface structure in new React code. Composition makes the relationship visible at the place where components are assembled.

### Keep layouts semantic, accessible, and responsive

A layout component owns real structure, so its HTML affects accessibility and browser behavior:

- Use one meaningful main landmark for the page's primary content.
- Use navigation for navigation links and lists when those semantics fit.
- Give sections and dialogs accessible names where necessary.
- Do not add wrappers solely because it is convenient if a Fragment is sufficient.
- Preserve heading order and avoid using a heading only for its visual style.
- Make interactive controls work with a keyboard and expose their state.
- Do not assume CSS class names or a visual container provide semantics by themselves.

Composition can make a shared layout consistent, but the layout still needs good HTML and CSS. Use semantic HTML in reusable wrappers and let each page supply content that fits the structure.

### Composition does not require a separate file for every component

Place components in files based on reuse, ownership, and maintainability. A small page-specific helper may be clearest beside its page. A component shared across features may deserve a module of its own. File boundaries are an organization choice; the component hierarchy is the UI structure.

When a component is exported for reuse, keep its public props focused and document unusual behavior. Prefer passing only values it needs rather than forwarding a large object because it is available.

---

## Example walkthrough

### Assemble a support page from reusable pieces

~~~jsx
function App() {
  return (
    <SupportLayout
      header={<SupportHeader />}
      sidebar={<SupportNavigation />}
      footer={<SupportFooter />}
    >
      <ContactSupportPage />
    </SupportLayout>
  );
}

function SupportLayout({ header, sidebar, children, footer }) {
  return (
    <div className="support-layout">
      {header}
      <div className="support-layout-main">
        {sidebar}
        <main>{children}</main>
      </div>
      {footer}
    </div>
  );
}

function ContactSupportPage() {
  return (
    <article>
      <h1>Contact support</h1>
      <p>Tell us what you need help with.</p>
      <SupportForm />
    </article>
  );
}
~~~

Follow the responsibilities:

1. App assembles the page and supplies each region.
2. SupportLayout owns the shared arrangement of header, navigation, main content, and footer.
3. ContactSupportPage owns the page-specific heading, explanation, and form.
4. SupportLayout does not need to know how SupportForm works.
5. Each region uses the component or content the layout receives rather than importing a specific page component.

This structure makes the layout reusable for another support page. The next route can provide a different main child while using the same shell.

### Extract a repeated product card without over-generalizing

~~~jsx
function ProductCard({ product, onSelect }) {
  return (
    <article className="product-card">
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <p>{"$"}{product.price.toFixed(2)}</p>
      <button
        type="button"
        onClick={() => onSelect(product.id)}
      >
        View product
      </button>
    </article>
  );
}

function ProductGrid({ products, onSelect }) {
  return (
    <div className="product-grid">
      {products.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
~~~

ProductCard owns one product's presentation and interaction callback. ProductGrid owns the repeated layout and maps the data. The page that owns the products can pass them to ProductGrid. There is no need to give ProductCard options for unrelated roles such as dialog, sidebar, or notification.

---

## Common mistakes and debugging

### Treating composition as inheritance

**Problem:** A component is subclassed to reuse another component's markup or visual behavior.

**Fix:** Build the UI from components with JSX, props, and children. This makes composition visible and keeps each component's contract explicit.

### Building one component for an entire application

**Problem:** A page component contains every section, repeated card, and conditional detail in one long JSX tree.

**Fix:** Extract meaningful responsibilities and repeated structures. Keep the parent responsible for assembling the page.

### Extracting a component for every element

**Problem:** Simple markup is split into dozens of tiny components with no reuse or separate responsibility.

**Fix:** Extract a component when a name, boundary, behavior, or reuse makes the code clearer.

### Passing layout data through components that do not use it

**Problem:** A layout accepts page-specific data only to pass it unchanged to a nested page component.

**Fix:** Pass the configured page or feature as children when the layout only provides surrounding structure.

### Hard-coding page content inside a reusable layout

**Problem:** A shared layout imports and renders one specific page's content directly.

**Fix:** Let the route or parent supply the content through children or a named region prop.

### Using children for multiple unclear slots

**Problem:** Callers must place a header, toolbar, and footer in a positional order that is not obvious.

**Fix:** Give distinct regions named props or expose clear components for those regions.

### Creating a component with unrelated flags

**Problem:** A generic component has many boolean props that combine into unrelated visual modes.

**Fix:** Split distinct responsibilities into purpose-specific components and compose shared primitives.

### Forgetting that children is caller-owned

**Problem:** A wrapper tries to decide which exact page-specific elements its children should contain.

**Fix:** Keep the wrapper responsible for its own shell and let the parent compose the inner content.

### Duplicating state in composed children

**Problem:** Two sibling components keep separate copies of data that must always agree.

**Fix:** Move the shared state to their closest common parent and pass values and callbacks down. See topic 043.

### Expecting a wrapper to inspect rendered child output

**Problem:** A layout counts or queries a child component's future DOM while rendering.

**Fix:** Pass the needed data explicitly or expose a named prop. Composition elements describe what React should render; they are not the final DOM.

### Omitting keys in composed lists

**Problem:** A list of child components is rendered without stable keys because a layout wraps the list.

**Fix:** Add keys to the elements produced by the list mapping function. Wrapping does not remove the key requirement.

### Changing component definitions between renders

**Problem:** A child component is declared inside a parent component to keep it nearby.

**Fix:** Move it to module scope so its component type stays stable. See topic 013 and topic 024.

### Using a generic div where semantics matter

**Problem:** A reusable layout uses generic wrappers for navigation, main content, or an article without considering semantics.

**Fix:** Choose elements that fit their purpose, and ensure landmarks and headings remain meaningful.

### Reusing a static ID in repeated components

**Problem:** Multiple instances create the same id for a heading or form control.

**Fix:** Pass a unique id or generate one with React's useId. Topic 060 introduces useId.

---

## Q&A review

### 1. What is composition in React?

It is assembling a larger interface by rendering smaller components inside other components.

### 2. What does a parent component do?

It can arrange child components, pass them data, and define how content fits into the larger UI.

### 3. What is containment?

It is a pattern where a wrapper owns its structure but receives its inner content from a parent, usually through children.

### 4. What is specialization through props?

It is configuring one component for a supported variation by passing values such as tone, size, or status.

### 5. When should I use children?

Use children for a primary content area when the caller should choose what appears inside a wrapper or layout.

### 6. When should I use a named content prop?

Use named props for separate regions with distinct meaning, such as a toolbar, sidebar, or footer.

### 7. Does a layout need to know what its children render?

No. A layout can arrange the React elements it receives without inspecting their eventual DOM.

### 8. Should every visible box be a component?

No. Extract meaningful, reusable, or independently responsible pieces. Keep simple markup where it is easiest to understand.

### 9. Does composition require one file per component?

No. File boundaries are an organization choice based on reuse and maintainability.

### 10. Is composition the same as inheritance?

No. Composition combines components through JSX and props. Inheritance creates a class relationship. Composition is the usual approach for sharing UI structure.

### 11. Should I pass a large data object through a layout that does not use it?

Usually not. Pass the configured feature component as children so the layout does not carry data it does not need.

### 12. How should two composed siblings share changing state?

Move the state to their closest common parent and pass values and callbacks to the children.

### 13. Does a wrapper remove the need for list keys?

No. Elements produced from a list still need stable keys, even when nested inside a wrapper.

### 14. Can a wrapper automatically see how many DOM nodes its children create?

No. It receives React element descriptions and values, not the final DOM result.

### 15. When should I split a component with many flags?

When its flags describe unrelated responsibilities or allow confusing combinations, split purpose-specific components and compose them.

### 16. Is a Fragment a layout component?

No. A Fragment groups sibling nodes without creating a DOM element or controlling layout styles.

### 17. Does composition make a component accessible automatically?

No. The elements, labels, keyboard behavior, and state communication still need to be implemented correctly.

### 18. Should I use Context as soon as props pass through a few components?

No. First consider explicit props and component extraction with children. Context helps when many distant descendants need shared information.

### 19. What does a reusable layout own?

It owns shared structure and arrangement. Its parent or caller supplies page-specific content.

### 20. What should I check when a shared layout hides page content?

Confirm that the layout renders children or its named content props in the intended locations.

---

## Practice task

Build a reusable LearningLayout and use it for two different pages.

1. Make LearningLayout accept a header, navigation, main children, and optional footer.
2. Use semantic elements for the page's header, navigation, main region, and footer.
3. Keep the layout independent of specific lesson or topic content.
4. Build a LessonsPage that supplies a lesson list as children.
5. Build a NotesPage that supplies a notes summary as children.
6. Add a named toolbar prop because it has a different role from main content.
7. Extract a repeated LessonCard and configure it with focused props rather than unrelated mode flags.
8. Keep any state with the component responsible for changing it. Pass values and callbacks to children that need them.
9. Add stable keys to repeated lesson cards.
10. Check that the same layout can render both pages without importing either page itself.
11. Verify the landmarks and headings remain meaningful and do not reuse static IDs across repeated instances.

You have completed the task when the layout owns shared structure, each page owns its content, repeated pieces have clear boundaries, and the component data flow is easy to follow.

---

## Related topics

- [013 - Function components and component naming](013-function-components-and-naming.md)
- [014 - Props and passing data](014-props-and-passing-data.md)
- [015 - Destructuring props and default values](015-destructuring-props-and-default-values.md)
- [016 - The children prop and nested content](016-children-prop-and-nested-content.md)
- [018 - Conditional rendering patterns](018-conditional-rendering-patterns.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [043 - Lifting state up and sharing data](043-lifting-state-up-and-sharing-data.md)
- [050 - Context and useContext](050-context-and-usecontext.md)
- [060 - Memoization, useId, useMemo, and useCallback](060-memoization-useid-usememo-usecallback.md)
- [124 - Legacy React and React DOM APIs](124-legacy-react-apis-and-migration.md)

---

## Official references

- [React: Thinking in React](https://react.dev/learn/thinking-in-react)
- [React: Understanding Your UI as a Tree](https://react.dev/learn/understanding-your-ui-as-a-tree)
- [React: Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [React: Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)
- [React: Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React: Children](https://react.dev/reference/react/Children)
- [React: Rules of React](https://react.dev/reference/rules)

---
