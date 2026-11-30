# 022 - Designing Reusable Component APIs

> **Level:** Beginner to intermediate - **Stage:** Components and composition - **Prerequisites:** Topics 014-021
>
> **Core idea:** A component API is the set of props and composition points that callers use to configure a component. A good API makes common use clear, keeps behavior predictable, supports the variations the component actually needs, and avoids exposing implementation details that callers should not depend on.

## Learning objectives

By the end of this chapter, you should be able to:

- Design a small, understandable prop interface around a component's responsibility.
- Choose meaningful names and clear types of values for props.
- Decide when to use a boolean, a named variant, a value prop, or composition.
- Distinguish controlled values from initial values and internal state.
- Design callback props that describe a clear user action or value change.
- Use `children` and explicit content slots for flexible composition.
- Forward native HTML and accessibility props without leaking internal props to the DOM.
- Choose defaults that make the common case simple without hiding important behavior.
- Avoid conflicting flags, excessive configuration, and unnecessary wrapper APIs.
- Review a component API from both the caller's and the component's perspective.

---

## Prerequisites

Read topics 014-021 first. You should understand props, destructuring, default values, children, composition, conditional rendering, component responsibility, and predictable rendering.

This chapter is about designing the public interface between a component and its callers. Topic 023 practices turning a design into a component tree. Topics 037-043 explain state ownership and updates in more depth. Topic 060 covers memoization, which is separate from API design.

---

## Theory notes

### A component API is a contract

Consider a reusable `Avatar` component:

~~~jsx
function Avatar({ person, size }) {
  return (
    <img
      src={person.imageUrl}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}
~~~

Its callers need to know that `person` supplies a name and image URL, and that `size` controls both dimensions. Those props form a small contract. Callers can use the component without knowing how the image markup is arranged internally.

A public component API includes more than the prop names. It also includes:

- What each prop means and which values are accepted.
- Whether a prop is required or optional, and what happens when it is omitted.
- Which props control ongoing behavior and which only supply initial values.
- What callbacks receive and when they are called.
- Which content callers may provide through `children` or named slots.
- Which native attributes, accessibility props, and event handlers are supported.
- The component's meaningful states, such as disabled, loading, expanded, or invalid.

Every undocumented or surprising behavior makes the contract harder to use. A component is reusable when a caller can understand and configure its meaningful behavior without reaching into its internals.

### Start from the caller's use cases

Before adding props, write down a few real call sites. These examples expose whether the interface is natural:

~~~jsx
<Button>Save changes</Button>

<Button variant="secondary" disabled>
  Cancel
</Button>

<Button variant="danger" onClick={deleteAccount}>
  Delete account
</Button>
~~~

Ask what callers need to vary, what should stay consistent, and what behavior belongs to a parent. If the component only needs to display a label, do not add props for data it never uses. If different callers need different children, prefer a content API that expresses that variation directly.

A useful first pass is to define:

1. The component's one main responsibility.
2. The common default use.
3. The small set of variations required by real screens.
4. The information the component owns and the information its parent owns.
5. The semantic HTML element and accessibility behavior it must preserve.

Do not design an API for every hypothetical future use. Add an extension point when a concrete use case demonstrates the need.

### Give each prop one clear meaning

Prop names should communicate what a value represents or what behavior it controls. Prefer `isOpen`, `onClose`, `placement`, and `maxLength` over vague names such as `active`, `action`, `mode`, or `data` when the vague names do not explain the contract.

Use names that answer the caller's question:

| Caller question | Example prop |
| --- | --- |
| What content should appear? | `title`, `description`, `children` |
| Which data should be displayed? | `user`, `items`, `value` |
| What state should the component show? | `isOpen`, `isLoading`, `disabled` |
| Which visual option should be used? | `variant`, `size`, `tone` |
| What should happen after an action? | `onClose`, `onSelect`, `onChange` |

Avoid a prop that changes several unrelated aspects at once. A prop called `compact` should not unexpectedly change layout, hide metadata, and change interaction behavior unless that combined mode is a deliberate, documented concept.

### Use values that describe the supported choices

When a component supports one of a few named modes, use a clear value such as `variant="primary"` or `size="small"`:

~~~jsx
function Badge({ tone = "neutral", children }) {
  const className = `badge badge--${tone}`;
  return <span className={className}>{children}</span>;
}

<Badge tone="success">Saved</Badge>
~~~

Document the supported values, and make sure each value has a distinct, understandable purpose. In a plain JavaScript project, the implementation may also normalize or validate externally supplied values if invalid input would create a broken interface.

Do not replace every choice with unrelated boolean flags:

~~~jsx
// Hard to reason about: callers can enable contradictory combinations.
<Button primary secondary danger small large />
~~~

This API permits several contradictory combinations at once. A named variant and a named size make the allowed dimensions explicit:

~~~jsx
<Button variant="danger" size="small">
  Remove
</Button>
~~~

Boolean props are useful for independent on/off states, such as `disabled`, `required`, or `isOpen`. They become difficult when multiple flags all select mutually exclusive versions of the same property.

### Keep required and optional props obvious

Required props should represent information the component cannot sensibly infer. Optional props should have a documented default that works for the common use case.

~~~jsx
function Greeting({ name, punctuation = "!" }) {
  return <p>Hello, {name}{punctuation}</p>;
}

<Greeting name="Mina" />
<Greeting name="Mina" punctuation="." />
~~~

Destructuring defaults apply when a prop is `undefined`. They do not replace an explicitly passed `null`, `false`, `0`, or empty string. Choose whether those values are valid and handle them intentionally. Topic 015 explains default values in more detail.

Avoid defaults that conceal required product decisions. For example, silently choosing a destructive action's target or substituting an empty label can make a component look usable while doing the wrong thing. A clear required prop or visible fallback is safer.

### Separate controlled values from initial values

A controlled component receives its current value from its parent. It reports user changes through a callback, and the parent decides whether to pass a new value back. The prop describes what is true now; the callback requests a change.

~~~jsx
function SearchBox({ value, onValueChange }) {
  return (
    <label>
      Search
      <input
        value={value}
        onChange={event => onValueChange(event.target.value)}
      />
    </label>
  );
}

import { useState } from "react";

function ProductSearch() {
  const [query, setQuery] = useState("");

  return (
    <SearchBox
      value={query}
      onValueChange={setQuery}
    />
  );
}
~~~

The input does not keep a second copy of the query. `ProductSearch` owns the value and can coordinate it with filtering, a clear button, or another input.

An uncontrolled component keeps some state internally. It may expose an initial value, often named `defaultValue`, without promising to stay synchronized with later changes to that prop:

~~~jsx
import { useState } from "react";

function LocalSearchBox({ defaultValue = "" }) {
  const [query, setQuery] = useState(defaultValue);

  return (
    <label>
      Search
      <input
        value={query}
        onChange={event => setQuery(event.target.value)}
      />
    </label>
  );
}
~~~

The default value initializes local state. If a parent must control every later value, use a controlled API instead. Do not copy a changing `value` prop into state and expect the two to stay synchronized automatically. Topics 037-043 cover state ownership and updates; React's terms controlled and uncontrolled describe a useful design spectrum, not an all-or-nothing rule.

If one component supports both modes, define the rules carefully. State which prop chooses the mode, what happens when the mode changes, whether `defaultValue` is ignored in controlled mode, and what callback shape callers receive. For a small component, two explicit components or a single controlled interface may be easier to understand than a hybrid.

### Design callbacks around a useful contract

Callback props should have names that describe the event or change, usually with an `on` prefix. The callback arguments should give the caller the information needed to respond.

For a custom selection component, the useful contract may be the selected ID:

~~~jsx
function CategoryPicker({ categories, selectedId, onSelect }) {
  return (
    <ul>
      {categories.map(category => (
        <li key={category.id}>
          <button
            type="button"
            aria-pressed={category.id === selectedId}
            onClick={() => onSelect(category.id)}
          >
            {category.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
~~~

Here `onSelect` receives a category ID rather than an implementation detail from inside the list. The parent owns selection and can update it:

~~~jsx
import { useState } from "react";

function Catalog({ categories }) {
  const [selectedId, setSelectedId] = useState(null);

  return (
    <CategoryPicker
      categories={categories}
      selectedId={selectedId}
      onSelect={setSelectedId}
    />
  );
}
~~~

For a thin wrapper around a native input, passing the browser event through `onChange` can be useful because callers may need its target, selection range, or other event details. Another wrapper may intentionally expose only the value through `onValueChange`. Choose one contract, name it clearly, and document it. Do not make callers guess whether the callback receives a DOM event, a value, an ID, or the entire object.

Prefer a callback such as `onClose` or `onSelect` when it describes a user action. Avoid passing a setter function by a misleading name or exposing internal state shape when the component can offer a stable semantic callback instead. The parent may happen to pass a state setter, but the component's public contract should express its meaning.

### Use children when content belongs inside the component

Use `children` when the caller naturally supplies nested content:

~~~jsx
function Panel({ children }) {
  return <section className="panel">{children}</section>;
}

<Panel>
  <h2>Account settings</h2>
  <p>Manage your profile and security preferences.</p>
</Panel>
~~~

This lets the caller decide which React nodes appear inside the panel. The wrapper does not need separate props for every possible paragraph, link, or nested component. Topic 016 covers the `children` prop.

If the component has a small number of meaningful regions, explicit slots can be clearer than a large collection of booleans or a rigid all-purpose object:

~~~jsx
function Dialog({ title, children, actions }) {
  return (
    <section role="dialog" aria-label={title} className="dialog">
      <header className="dialog__header">
        <h2>{title}</h2>
      </header>
      <div className="dialog__body">{children}</div>
      {actions && <footer className="dialog__actions">{actions}</footer>}
    </section>
  );
}

<Dialog
  title="Discard changes?"
  actions={(
    <>
      <button type="button">Keep editing</button>
      <button type="button">Discard</button>
    </>
  )}
>
  <p>Your unsaved edits will be lost.</p>
</Dialog>
~~~

This example demonstrates an API shape, not a complete accessible modal dialog. A real modal needs correct focus management, keyboard behavior, labeling, and dismissal rules. Topic 098 covers keyboard support, focus, and dialogs. Do not use a role alone as a substitute for correct interaction behavior.

Use named slots such as `header`, `footer`, or `actions` when those regions are stable concepts. If callers need arbitrary layout, allow them to compose children or smaller components instead of adding a prop for every possible arrangement. Topic 017 covers composition and reusable layouts.

### Choose between data props and composition

Data props work well when the component owns the repeated structure and needs data to render it:

~~~jsx
function TagList({ tags }) {
  return (
    <ul className="tag-list">
      {tags.map(tag => <li key={tag.id}>{tag.label}</li>)}
    </ul>
  );
}
~~~

Composition works well when callers need control over the content or structure:

~~~jsx
function Toolbar({ children }) {
  return <div className="toolbar">{children}</div>;
}

<Toolbar>
  <SearchBox value={query} onValueChange={setQuery} />
  <Button onClick={createReport}>Create report</Button>
</Toolbar>
~~~

Avoid turning arbitrary data into a large configuration language when ordinary components and children are easier to read. On the other hand, do not require callers to hand-build identical repeated markup when a data-driven component has a clear responsibility.

### Forward supported native props deliberately

A component that renders a native element may need to pass through attributes such as `id`, `className`, `aria-*`, `data-*`, and native event handlers. Destructure the props the component owns, and forward the remaining supported attributes to the appropriate element:

~~~jsx
function Button({ variant = "primary", className = "", children, ...buttonProps }) {
  const classes = [
    "button",
    `button--${variant}`,
    className
  ].filter(Boolean).join(" ");

  return (
    <button
      {...buttonProps}
      className={classes}
    >
      {children}
    </button>
  );
}

<Button
  type="submit"
  id="save-profile"
  aria-describedby="save-help"
  onClick={trackSave}
>
  Save profile
</Button>
~~~

Because the component renders a real `<button>`, the browser provides keyboard activation and button semantics. The forwarded `type` should be chosen deliberately; a reusable button often defaults to `button` so it does not accidentally submit a surrounding form. A form submit control can pass `type="submit"` explicitly.

Use prop spread intentionally. Place explicit props after the spread when the component must protect its own invariant, such as combining its base class with the caller's class. If the caller is intended to override a default, arrange the values and document that behavior. A prop later in JSX wins when names collide.

Do not spread all component props onto a DOM element without checking them. Internal props such as `variant`, `isLoading`, or `onValueChange` may not be valid for that element and should usually be consumed by the component. Forward only the native and accessibility attributes that the root element is meant to support. React documents the supported DOM attributes and events for built-in browser elements.

### Preserve accessibility in the API

Accessibility is part of the component's public behavior. Select the semantic element that matches the action or content, and make necessary labels, descriptions, state, and keyboard behavior possible through the interface.

For an input component, the API should make it possible to associate a visible label and helpful text with the control:

~~~jsx
function TextField({ id, label, hint, value, onValueChange, ...inputProps }) {
  const hintId = hint ? `${id}-hint` : undefined;
  const callerDescription = inputProps["aria-describedby"];
  const describedBy = [callerDescription, hintId]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        value={value}
        aria-describedby={describedBy}
        onChange={event => onValueChange(event.target.value)}
      />
      {hint && <p id={hintId}>{hint}</p>}
    </div>
  );
}
~~~

This is a deliberately controlled text field. Callers must supply a stable `id`, a visible label, a string `value`, and an `onValueChange` callback. The component preserves an existing `aria-describedby` value and adds the hint ID. A production field with validation should also expose an error message and set `aria-invalid` when appropriate.

Do not add a generic `label` prop and then hide the label visually or omit it from the accessibility tree without a clear design. If a component requires an accessible name, make the required labeling contract explicit. Prefer native HTML semantics where they already provide the needed behavior.

### Keep customization proportional

The API should make common changes possible without exposing every CSS detail. For example, a small set of documented variants is usually easier to maintain than arbitrary color and spacing props that let each caller create a different design system.

Use a customization point when it serves a real need:

- `variant` or `size` for a few named, supported visual choices.
- `className` for integration with a caller's styling system when that is part of the component contract.
- `children` or a slot when caller-provided content is expected.
- Native props when the component intentionally wraps a native control.
- A render prop only when the caller needs to control rendering based on data or behavior that cannot be expressed more simply through children or a smaller component.

Do not expose internal class names, DOM structure, or state representation as if they were stable API unless consumers truly need them. A component API that mirrors every implementation detail becomes hard to change.

An `as` prop that allows a component to render as different element types can be useful in a carefully designed library, but it changes semantics, supported attributes, keyboard behavior, and often type definitions. Add it only when real use cases justify that complexity. Changing a visual button into an anchor must also change the required destination and expected interaction semantics.

### Avoid combining unrelated responsibilities

A component with props for fetching, filtering, sorting, editing, saving, routing, and styling is difficult to reuse because its responsibilities are unclear. Separate data ownership from presentation and use smaller components with explicit interfaces.

~~~jsx
function UserRow({ user, onSelect }) {
  return (
    <button type="button" onClick={() => onSelect(user.id)}>
      <strong>{user.name}</strong>
      <span>{user.email}</span>
    </button>
  );
}

function UserDirectory({ users, onSelectUser }) {
  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>
          <UserRow user={user} onSelect={onSelectUser} />
        </li>
      ))}
    </ul>
  );
}
~~~

`UserRow` presents one user and reports a selection. `UserDirectory` owns the collection layout. A parent can load data, manage selection, or choose another layout without making either component responsible for every concern. Topics 020 and 023 discuss component boundaries and component trees.

### Document the contract with examples

A short API description should explain the props that affect behavior, required values, defaults, callback arguments, and supported content. Examples are especially important for controlled components and components with multiple states.

~~~jsx
<TextField
  id="email"
  label="Email address"
  value={email}
  onValueChange={setEmail}
  autoComplete="email"
  required
/>
~~~

This example communicates more than a list of prop names. It shows that the field is controlled, uses a visible label, forwards native input props, and reports its new value through `onValueChange`.

When documenting an API, include at least:

1. A minimal common-use example.
2. The prop meanings and expected value shapes.
3. Defaults and required props.
4. The controlled or uncontrolled behavior, if relevant.
5. Callback arguments and when callbacks fire.
6. Accessibility expectations and native attributes supported.
7. An example of an important state such as disabled, invalid, or loading.

Documentation should match actual behavior. If the API is difficult to explain without a long list of exceptions, consider simplifying it.

---

## Example walkthrough

### Replace conflicting button flags with a clear API

Start with a component whose flags can conflict:

~~~jsx
function ActionButton({ primary, danger, quiet, small, large, children }) {
  // Many combinations are possible, including contradictory ones.
  return <button>{children}</button>;
}

<ActionButton primary danger small large>
  Delete
</ActionButton>
~~~

First identify the independent dimensions. The button needs a visual variant and a size. Give each dimension one explicit value, and add a real disabled state if the component needs it:

~~~jsx
function Button({
  variant = "primary",
  size = "medium",
  disabled = false,
  type = "button",
  className = "",
  children,
  ...buttonProps
}) {
  const classes = [
    "button",
    `button--${variant}`,
    `button--${size}`,
    className
  ].filter(Boolean).join(" ");

  return (
    <button
      {...buttonProps}
      type={type}
      disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
}
~~~

Now the call site makes the choice clear:

~~~jsx
<Button variant="danger" size="small" onClick={deleteAccount}>
  Delete account
</Button>
~~~

The rendered element remains a native button, so the API preserves its built-in interaction semantics. The component consumes its own `variant` and `size` props rather than forwarding them as arbitrary attributes.

### Make a value change contract explicit

Suppose a component displays a selected tab. Avoid a prop called `active` when it is unclear whether it means current selection, initial selection, or a request to activate:

~~~jsx
function Tabs({ tabs, active, onChange }) {
  // The API does not say whether active is current or initial state.
  return null;
}
~~~

If the parent owns selection, name the current value and the callback's requested change:

~~~jsx
function Tabs({ tabs, value, onValueChange }) {
  return (
    <div role="tablist" aria-label="Account sections">
      {tabs.map(tab => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === value}
          onClick={() => onValueChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
~~~

This is a simplified illustration of the value contract. A production tab interface must also implement the required keyboard navigation and relationships between tabs and panels. The parent can now coordinate the current value:

~~~jsx
import { useState } from "react";

function AccountSections({ tabs }) {
  const [selectedTab, setSelectedTab] = useState(tabs[0]?.id ?? "");

  return (
    <Tabs
      tabs={tabs}
      value={selectedTab}
      onValueChange={setSelectedTab}
    />
  );
}
~~~

The prop `value` is the current selection. `onValueChange` receives the next selected ID. The component asks for a change; the parent remains the source of truth.

### Choose a content slot instead of many layout flags

An early card API might add flags such as `showHeader`, `showFooter`, `centerContent`, `withActions`, and then require separate props for each possible element. A more composable interface can let the caller supply the regions that actually exist:

~~~jsx
function ContentCard({ children, footer }) {
  return (
    <article className="content-card">
      <div className="content-card__body">{children}</div>
      {footer && (
        <footer className="content-card__footer">{footer}</footer>
      )}
    </article>
  );
}

<ContentCard
  footer={<a href="/reports/42">Open report</a>}
>
  <h2>Monthly report</h2>
  <p>Revenue increased this month.</p>
</ContentCard>
~~~

This API keeps the card's outer responsibility small while allowing meaningful content. Do not add a slot merely because it is possible; add it when callers need that region and its placement is part of the component's contract.

---

## Common mistakes and debugging

### Adding a prop for every hypothetical future option

**Problem:** The component has many flags and modes that no current caller needs.

**Fix:** Start with real call sites. Add a variation when a concrete use case appears, then choose the smallest prop or composition point that explains it.

### Using vague prop names

**Problem:** A name such as `mode`, `type`, or `active` has several possible meanings.

**Fix:** Name the value by what it describes, such as `variant`, `value`, `isExpanded`, or `onSelect`.

### Using mutually exclusive boolean props

**Problem:** Callers can enable contradictory combinations such as `primary` and `danger` at the same time.

**Fix:** Use one named value for a set of exclusive choices. Keep booleans for independent on/off states.

### Mixing controlled and uncontrolled behavior without rules

**Problem:** A component reads a `value` prop sometimes and local state at other times, with unclear precedence.

**Fix:** Document one mode clearly, or define how the mode is selected, how defaults work, and what happens if the mode changes. Prefer a simpler single-mode API when flexibility is not needed.

### Treating a default value as a synchronized value

**Problem:** A `defaultValue` prop changes later, but the component's internal state does not follow it.

**Fix:** Use `defaultValue` for initial state only. Use a controlled `value` prop when the parent must update the current value.

### Passing a browser event when callers need only a value

**Problem:** Every consumer must understand DOM event details even though it only needs the selected ID or text.

**Fix:** Expose a semantic callback such as `onValueChange(nextValue)` or `onSelect(id)`. For a thin native input wrapper, forwarding the native event may be the right contract, but state the choice.

### Passing an internal setter as a public abstraction

**Problem:** A child is coupled to the parent's state representation or a callback's name implies a user event when it is just an implementation setter.

**Fix:** Use a semantic callback and document its argument. A parent can pass its setter behind that callback when the signatures match.

### Forwarding every prop to the DOM

**Problem:** Internal component props leak onto a native element, causing warnings or unexpected attributes.

**Fix:** Destructure internal props and forward only supported native, accessibility, and event props to the correct element.

### Replacing native semantics with a styled generic element

**Problem:** A clickable `div` looks like a button but lacks keyboard behavior and native semantics.

**Fix:** Render the appropriate native element and style it. If the component can render multiple element types, ensure each choice has the correct role, attributes, and interaction behavior.

### Hiding important content behind an undocumented slot

**Problem:** A component expects a particular child order or element type that callers cannot infer.

**Fix:** Document stable slot names or use explicit child components when structure carries meaning. Validate unsupported structures where the application needs to fail clearly.

### Combining data loading and visual presentation in one reusable primitive

**Problem:** A presentational component unexpectedly fetches data or owns unrelated business state.

**Fix:** Let a data-owning parent load and transform data, then pass the required values and callbacks to the presentation component.

### Exposing every style detail as a prop

**Problem:** The component API becomes a second styling language with many combinations to support.

**Fix:** Expose a small set of design variants. Use `className` or a documented styling integration only when callers genuinely need it.

### Assuming an `as` prop is free flexibility

**Problem:** Switching the rendered element changes semantics and supported props, but the API does not explain those differences.

**Fix:** Use an `as` prop only when needed. Document the supported elements and ensure each option preserves the expected accessible behavior.

---

## Q&A review

### 1. What is a component API?

It is the public contract callers use to provide data, choose behavior, supply content, and respond to component events.

### 2. What should I decide before adding props?

Clarify the component's responsibility, real caller use cases, state ownership, required variations, and semantic element.

### 3. When should I use a boolean prop?

Use it for an independent on/off behavior such as `disabled` or `isOpen`. Use a named value when callers choose one option from several exclusive variants.

### 4. When is a `variant` prop useful?

When the component supports a small, documented set of named choices for one dimension, such as visual tone or size.

### 5. What is the difference between `value` and `defaultValue`?

`value` describes the current value supplied by a parent. `defaultValue` usually provides an initial value for internal state and does not promise to track later prop changes.

### 6. What makes a component controlled?

Its important current value is driven by props, and it notifies the parent of user changes through a callback.

### 7. Does a controlled component update its own prop?

No. Props are read-only. It calls the callback to request a change, and the owner decides which value to pass on the next render.

### 8. Should every input wrapper pass `event.target.value`?

Not necessarily. A thin native wrapper may expose the event. A higher-level component may expose a semantic value. Pick and document the useful contract.

### 9. Should callbacks be named with `on`?

Usually. Names such as `onClose`, `onSelect`, and `onValueChange` communicate that the prop is a callback and indicate what it represents.

### 10. When should content use `children`?

When the caller supplies nested content that belongs inside the component and the wrapper does not need a more specialized data contract.

### 11. When should I add a named slot?

When the component has a small, stable region such as `header`, `footer`, or `actions` whose placement is part of the API.

### 12. Should I use data props or children for a repeated list?

Use data props when the component owns consistent repeated markup. Use children when callers need control over the items or layout.

### 13. What does prop spreading mean for a wrapper component?

It forwards remaining props to a child element. Do it deliberately so native attributes and accessibility props reach the right element while internal props are consumed.

### 14. Should `variant` be forwarded to a DOM element?

Usually not. It is typically an internal component prop used to select styles and should be removed before forwarding props to the native element.

### 15. Why should a reusable button render a `<button>`?

The native element already provides button semantics and keyboard activation. Replacing it with a generic element means the component must recreate those behaviors.

### 16. How should a component expose styling customization?

Offer a small set of named variants for common supported choices. Add `className` or another styling integration only when it is part of real usage.

### 17. Is an `as` prop always a good way to make a component flexible?

No. It changes semantics, supported attributes, and interaction behavior, so it adds a meaningful contract and testing burden.

### 18. Should a component expose its parent's state setter?

The parent may pass a setter when it matches the callback contract, but a semantic callback usually decouples the child from how the parent stores state.

### 19. How do I keep an API understandable as it grows?

Group props by clear responsibility, remove unused options, keep variants non-conflicting, and use composition for flexible content rather than adding unrelated flags.

### 20. What is the best way to review a component API?

Read realistic call sites without looking at the implementation. Check whether required values, defaults, control behavior, callbacks, and accessibility needs are clear.

---

## Practice task

Design a reusable `Notice` component for success, informational, warning, and error messages.

1. Write three realistic call sites before implementing the component.
2. Decide whether the message uses `children`, a `message` prop, or both, and explain the choice.
3. Choose one prop for mutually exclusive visual tones rather than four competing booleans.
4. Decide whether the component needs a title, an icon slot, a dismiss action, or none of them.
5. If it can be dismissed, decide who owns whether it is visible and define a clear callback.
6. Choose the correct semantic element and accessible role for the message types you support.
7. Decide which native attributes and class customization the component should forward.
8. Ensure internal props such as `tone` do not leak onto the DOM.
9. Document required props, defaults, callback arguments, and supported variants.
10. Add an example for each important state and check for contradictory prop combinations.

The task is complete when another developer can use the component from the examples alone, its defaults are predictable, its state ownership is clear, and its semantics remain correct for every supported variant.

---

## Related topics

- [014 - Props and passing data](014-props-and-passing-data.md)
- [015 - Destructuring props and default values](015-destructuring-props-and-default-values.md)
- [016 - The children prop and nested content](016-children-prop-and-nested-content.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [018 - Conditional rendering patterns](018-conditional-rendering-patterns.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [023 - Thinking in React: from a design to a component tree](023-thinking-in-react-and-component-trees.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [037 - State with useState](037-state-with-usestate.md)
- [042 - Derived values and avoiding duplicated state](042-derived-values-and-duplicated-state.md)
- [043 - Lifting state up and sharing data](043-lifting-state-up-and-sharing-data.md)
- [060 - Memoization, useId, useMemo, and useCallback](060-memoization-useid-usememo-usecallback.md)
- [098 - Keyboard support, focus, and dialogs](098-keyboard-focus-and-dialogs.md)
- [147 - Rules of React](147-rules-of-react.md)

---

## Official references

- [React: Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [React: Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React: Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [React: Common DOM Components and Props](https://react.dev/reference/react-dom/components/common)
- [React: Components and Hooks Must Be Pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)
