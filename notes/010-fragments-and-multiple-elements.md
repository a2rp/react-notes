# 010 - Fragments and Returning Multiple Elements

> **Level:** Beginner to intermediate - **Stage:** Foundations - **Prerequisites:** Topics 007-009
>
> **Core idea:** A Fragment groups sibling React nodes into one JSX expression without adding a wrapper element to the browser DOM. Use a real HTML element when the group needs meaning, attributes, behavior, or a layout box. Use an explicit keyed Fragment when one list item must produce several sibling elements.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain why adjacent JSX elements in a component return need one enclosing expression.
- Use the short Fragment syntax `<>...</>` to group siblings without adding a DOM node.
- Use the named `Fragment` export when a Fragment needs a key, and recognize its version-sensitive ref API.
- Choose between a Fragment, a semantic HTML element, and an array of React nodes.
- Explain how a Fragment changes the React element tree but not the resulting HTML tree.
- Use Fragments in a list when each data item renders multiple sibling nodes.
- Diagnose common layout, list key, accessibility, and state identity misunderstandings involving Fragments.

---

## Prerequisites

Read topics 007-009 first. You should be comfortable reading JSX, embedding JavaScript expressions, and distinguishing a JSX element from the browser DOM element it may produce.

This chapter focuses on grouping rendered nodes. Topic 017 covers composition, containment, and layout patterns. Topic 018 covers conditional rendering. Topic 019 covers rendering collections and stable keys. Topic 024 covers how component identity, position, and keys affect state preservation.

---

## Theory notes

### A component returns a React node, not a list of unrelated statements

JSX is an expression that describes React elements. In a `return` statement, two adjacent JSX expressions are not one valid expression:

~~~jsx
function Greeting() {
  return (
    <h1>Hello</h1>
    <p>Welcome back.</p>
  );
}
~~~

JavaScript cannot return two separate values from one return statement this way, and the JSX syntax requires one expression at that location. Put the siblings inside an enclosing element or a Fragment:

~~~jsx
function Greeting() {
  return (
    <div>
      <h1>Hello</h1>
      <p>Welcome back.</p>
    </div>
  );
}
~~~

The `div` is a real element. It appears in the DOM, can be styled, and can affect layout and semantics. If the siblings do not need a wrapper element, a Fragment provides a grouping expression without that extra DOM node.

~~~jsx
function Greeting() {
  return (
    <>
      <h1>Hello</h1>
      <p>Welcome back.</p>
    </>
  );
}
~~~

The component still returns one React element expression: the Fragment. Its children are two elements. The browser DOM contains the `h1` and `p` as siblings, as if the Fragment boundary were not present.

### Fragment syntax

The short syntax is the most common form:

~~~jsx
function PageHeading() {
  return (
    <>
      <h1>Account settings</h1>
      <p>Manage your profile and preferences.</p>
    </>
  );
}
~~~

It is shorthand for the named `Fragment` component exported by React. The short form needs no import and works well for simple grouping. It cannot receive props, including a `key` or `ref`.

Use the explicit form when a Fragment needs a supported prop:

~~~jsx
import { Fragment } from 'react';

function PageHeading() {
  return (
    <Fragment>
      <h1>Account settings</h1>
      <p>Manage your profile and preferences.</p>
    </Fragment>
  );
}
~~~

For ordinary grouping, the short and explicit forms render the same child DOM. Prefer the short form unless a prop or a clear API reference makes the named form useful.

### A Fragment groups React children, not browser elements

There are two related trees to keep separate:

| Tree | What it represents | What a Fragment does |
| --- | --- | --- |
| React element tree | The values React reconciles while rendering | Provides a grouping element that can have children, and in some cases a key or ref |
| Browser DOM tree | The actual elements, text, and other nodes the browser receives | Adds no wrapper element; the Fragment children become siblings |

For example, this component:

~~~jsx
function SearchTitle() {
  return (
    <>
      <h1>Search</h1>
      <p>Find a product by name.</p>
    </>
  );
}
~~~

produces DOM equivalent to:

~~~html
<h1>Search</h1>
<p>Find a product by name.</p>
~~~

There is no `Fragment` tag in the HTML. Developer tools may show React's internal boundaries in development tooling, but those are not wrapper elements in the page DOM.

### Use a semantic element when the group has meaning

A Fragment is not a universal replacement for wrappers. Use the HTML element that accurately describes the content or behavior when one is appropriate:

~~~jsx
function ArticlePreview({ title, summary }) {
  return (
    <article className="article-preview">
      <h2>{title}</h2>
      <p>{summary}</p>
    </article>
  );
}
~~~

The `article` gives the preview a meaningful content boundary and provides a real element for CSS. A Fragment would not provide either. Similar decisions apply to `main`, `nav`, `section`, `ul`, `li`, `form`, `header`, and other elements. Choose an element based on the content and behavior, not just on the desire to make a JSX return compile.

Use a neutral element such as `div` when a real layout or styling box is needed and no semantic element fits. Avoid adding generic wrappers only from habit, because every real element can affect DOM structure, CSS selectors, layout, and accessibility inspection.

### A Fragment has no element attributes

The short syntax accepts no props. The explicit `<Fragment>` form supports a `key`, and current React documentation also describes a `ref` API. It does not become a configurable `div`:

| Need | Fragment suitable? | Better choice |
| --- | --- | --- |
| Group siblings with no added DOM node | Yes | `<>...</>` |
| Provide a stable identity for a group in a rendered list | Yes | `<Fragment key={stableId}>...</Fragment>` |
| Add `className`, `id`, `style`, `role`, or `aria-*` to the group | No | A suitable real HTML element |
| Attach JSX props such as `onClick` to one containing element | No | A suitable interactive or semantic element |
| Create a CSS grid or flex item for the whole group | No | A real layout wrapper, if the group must be one item |
| Keep valid document structure while avoiding an extra element | Often | A Fragment, if the children are valid siblings in that context |

Do not write `<Fragment className="group">` expecting a class on its children. A Fragment does not forward arbitrary attributes to each child. If the children need styling individually, apply classes to those children. If the group itself needs a shared visual box, use a real element.

### Fragments affect layout indirectly because wrappers are absent

Because a Fragment adds no DOM node, its children participate directly in their parent's layout. This is often exactly what is wanted, but it is important for CSS:

- A Fragment cannot be the single grid item or flex item that contains its children. Each rendered child participates in the parent's layout according to its own element type.
- A CSS selector such as `.list > li` can match Fragment children when they are actual direct `li` children of `.list`.
- A style, border, background, padding, or margin cannot be applied to the Fragment boundary.
- A Fragment boundary cannot be selected with CSS, queried as an element, or inspected as a DOM element.

If a design needs a box around a group, add a real wrapper and style it. If a wrapper would only add meaningless structure, a Fragment keeps the DOM flatter.

### Fragments and semantic HTML

A Fragment creates no HTML element and contributes no implicit role, label, landmark, or accessibility-tree node. Its children remain the elements and text that were written inside it. This means:

- A Fragment does not make invalid child-element combinations valid.
- A Fragment does not replace `ul`, `ol`, `li`, `dl`, `dt`, `dd`, or other elements needed for the document's structure.
- A Fragment cannot receive an accessible name or ARIA state because it has no corresponding element.
- Screen readers and browser accessibility tools encounter the actual child elements, not an extra Fragment wrapper.

When a semantic wrapper is required, use it even if it adds a DOM node. When no wrapper is required, a Fragment preserves the content structure without inventing another element.

### Using a Fragment inside a list

The short Fragment form cannot take a `key`. If one item in an array produces several sibling elements, use the explicit form and put the key on the Fragment:

~~~jsx
import { Fragment } from 'react';

const glossaryEntries = [
  {
    id: 'component',
    term: 'Component',
    definition: 'A reusable part of a user interface.'
  },
  {
    id: 'fragment',
    term: 'Fragment',
    definition: 'A way to group React nodes without adding a wrapper element.'
  }
];

function Glossary() {
  return (
    <dl>
      {glossaryEntries.map(entry => (
        <Fragment key={entry.id}>
          <dt>{entry.term}</dt>
          <dd>{entry.definition}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
~~~

Each `entry` produces one `dt` and one `dd`. The keyed Fragment identifies that pair as one item among its siblings. The resulting DOM contains the `dt` and `dd` nodes directly under the `dl`; it does not contain one wrapper per entry. The key belongs on the element directly returned by `map`, which here is the Fragment.

Use an ID or other stable value from the data for the key. A key must be unique among siblings and remain stable as that collection changes. Do not use `Math.random()` or a position-based key for a collection that can be reordered, inserted into, or deleted from. Topic 019 explains key selection and collection rendering in depth.

An alternative is to use an actual wrapper element when it is valid and useful:

~~~jsx
function GlossaryWithGroups() {
  return (
    <dl>
      {glossaryEntries.map(entry => (
        <div key={entry.id}>
          <dt>{entry.term}</dt>
          <dd>{entry.definition}</dd>
        </div>
      ))}
    </dl>
  );
}
~~~

HTML permits groups of `dt` and `dd` elements inside a `div` child of `dl`, so this can be a valid choice when the group needs an element for styling or layout. Choose between the two structures based on the markup and styling requirements. A Fragment is not automatically better just because it produces fewer nodes.

### Keys belong to React, not to the DOM

A key tells React which sibling element corresponds to which data item across renders. React uses it during reconciliation; it is not rendered as an HTML attribute and is not available to the child component as a regular prop.

~~~jsx
<Fragment key={entry.id}>
  <dt>{entry.term}</dt>
  <dd>{entry.definition}</dd>
</Fragment>
~~~

The `key` identifies the Fragment group. It does not become a `key` attribute on `dt` or `dd`, and the Fragment does not pass the value down to those children. If a component also needs the ID as data, pass it separately:

~~~jsx
<EntryDetails key={entry.id} entryId={entry.id} entry={entry} />
~~~

Stable keys help React preserve the right child state and update the right elements as a collection changes. The key should identify an item, not describe its current position. More on component identity and state appears in topic 024.

### Fragments can group text with elements

A Fragment may contain text and elements. It is useful when a component needs to return a short inline phrase composed of several values:

~~~jsx
function DateRange({ start, end }) {
  return (
    <>
      From <time dateTime={start}>{start}</time> to{' '}
      <time dateTime={end}>{end}</time>
    </>
  );
}
~~~

The whitespace between JSX nodes is determined by the text and formatting in the source. In this example, `{' '}` explicitly adds a space before the second `time` element. Inspect the rendered text when whitespace affects the result. A Fragment groups the expression but does not add punctuation or spacing on its own.

### Arrays and Fragments are related but not interchangeable in every detail

React can render arrays of nodes in supported positions. For example, a component may construct an array and return it:

~~~jsx
function HeadingAndSummary() {
  return [
    <h1 key="heading">Account settings</h1>,
    <p key="summary">Manage your profile and preferences.</p>
  ];
}
~~~

Each JSX element in the array needs a stable key. An array is useful when program logic naturally creates a collection of nodes. A Fragment is often clearer when the intended meaning is simply, "these siblings are one grouped result." A keyed Fragment is especially useful when each data item maps to several siblings, because one key identifies the group rather than requiring a key on each sibling separately.

Neither a Fragment nor an array adds a DOM wrapper. Neither creates a semantic HTML container. Use actual elements where the browser structure, accessibility, styling, or layout requires them.

### Fragment refs are an advanced, version-sensitive API

Current React documentation describes passing a `ref` to the explicit `<Fragment>` form. The ref receives a `FragmentInstance`, which exposes methods for working with the Fragment's first-level DOM children, including event listener management, focus methods, observer methods, geometry, and scrolling. The shorthand `<>...</>` cannot receive a ref.

~~~jsx
import { Fragment, useRef } from 'react';

function Example() {
  const groupRef = useRef(null);
  function focusActions() {
    groupRef.current?.focus();
  }

  return (
    <>
      <button type="button" onClick={focusActions}>
        Focus the first action
      </button>
      <Fragment ref={groupRef}>
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </Fragment>
    </>
  );
}
~~~

Clicking the first button calls the FragmentInstance `focus` method, which focuses the first focusable child in the group. Fragment refs are a newer API and their availability depends on the React version and build you use. Most components should not need one. Prefer a semantic element with an ordinary DOM ref when a real wrapper is appropriate. Consult the current Fragment and FragmentInstance references before using this advanced API in an application.

### Fragment boundaries and component state

A Fragment does not create a DOM element, but it is still part of the React element description. For everyday code, think of it as a grouping node and use stable keys for list identity. Do not use a Fragment or array conversion as an implicit way to reset a child's state.

React's state preservation rules depend on component type, position, and keys. The exact behavior when changing between a Fragment, an array, and a direct child includes details about nesting depth. If preserving or deliberately resetting state matters, model the intended identity explicitly and read topic 024 before relying on a structural change.

---

## Example walkthrough

### Return sibling page content without a layout wrapper

~~~jsx
function WelcomePanel({ name }) {
  return (
    <>
      <h1>Welcome, {name}</h1>
      <p>Your workspace is ready.</p>
    </>
  );
}
~~~

1. `WelcomePanel` receives `name` as a prop.
2. The parenthesized JSX is one expression returned by the component.
3. The Fragment makes the heading and paragraph siblings without adding a `div`.
4. The browser receives an `h1` followed by a `p`.
5. If both elements need a shared background, padding, or layout box, replace the Fragment with a suitable element and style that element.

### Render paired nodes for each item

~~~jsx
import { Fragment } from 'react';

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

1. `map` creates one group of nodes for every entry.
2. The Fragment is the direct element returned by the callback, so it receives the list key.
3. A stable `entry.id` identifies each pair when entries are inserted, removed, or reordered.
4. The short syntax cannot be used here because it has no way to receive `key`.
5. The DOM remains a `dl` whose children are the individual `dt` and `dd` nodes.

### Choose an element when the group needs a shared class

~~~jsx
function WelcomePanel({ name }) {
  return (
    <section className="welcome-panel" aria-labelledby="welcome-title">
      <h1 id="welcome-title">Welcome, {name}</h1>
      <p>Your workspace is ready.</p>
    </section>
  );
}
~~~

Here the section has a shared class and an accessible relationship to its heading. The element is meaningful because the group is a distinct section of page content. A Fragment cannot receive `className` or `aria-labelledby`, so it would not meet this requirement.

---

## Common mistakes and debugging

### Returning adjacent JSX without an enclosing expression

**Problem:** A component returns two adjacent top-level JSX tags.

**Fix:** Wrap them in one appropriate semantic or layout element, or in a Fragment if no wrapper is needed.

### Adding a `div` only to satisfy the JSX parser

**Problem:** Every group receives a generic wrapper even when the page structure does not need one.

**Fix:** Use a Fragment for pure grouping. Keep a real wrapper when it communicates structure, supports styling, or is needed for layout.

### Trying to style the Fragment

**Problem:** A `className`, `style`, `role`, or event prop is added to a Fragment.

**Fix:** Fragments do not produce an element to receive those props. Put the prop on the relevant children or use a real wrapper.

### Using the short syntax in a mapped list

**Problem:** Each callback returns `<>...</>` and there is no place to attach the group key.

**Fix:** Import `Fragment` from `react` and use `<Fragment key={item.id}>...</Fragment>`.

### Putting the key on a child instead of the returned Fragment

**Problem:** A key is added to one inner element, but the callback returns a Fragment containing several children.

**Fix:** Put the key on the top-level element returned by the mapping callback, which is the explicit Fragment.

### Expecting the key to be a DOM attribute or child prop

**Problem:** Code expects to read `key` from the component or inspect it in HTML.

**Fix:** Keys are React's reconciliation hints. Pass a separate prop such as `entryId` if the component needs the same identifier as data.

### Using an unstable key

**Problem:** A key is generated randomly during render or is based on a changing list position.

**Fix:** Use a stable identifier from the data. See topic 019 for the collection rules.

### Expecting a Fragment to create one grid or flex item

**Problem:** Several Fragment children appear as separate items in a parent grid or flex layout.

**Fix:** A Fragment is not a layout box. Wrap the group in a real element if it must act as one item.

### Removing a semantically necessary element

**Problem:** A Fragment replaces an element such as `ul`, `li`, `main`, or `nav` that the document needs.

**Fix:** Keep the semantic element. A Fragment can group valid siblings inside it, but it cannot provide the element's meaning or behavior.

### Assuming a Fragment controls whitespace

**Problem:** Inline children run together or receive unexpected spaces.

**Fix:** Add the intended whitespace in JSX, for example with `{' '}`, and inspect the resulting text.

---

## Q&A review

### 1. Why can adjacent JSX tags not be returned as separate siblings?

The `return` position needs one JavaScript expression. Put the siblings inside one element expression, a Fragment, or another supported React node such as an array.

### 2. What does a Fragment add to the browser DOM?

No wrapper element. Its children are rendered as siblings in the surrounding DOM structure.

### 3. What is the short Fragment syntax?

`<>children</>`. It is convenient for grouping and does not require importing `Fragment`.

### 4. What is the main limitation of the short syntax?

It cannot receive props. In particular, it cannot receive a `key` or `ref`.

### 5. How do I give a Fragment a key?

Import `Fragment` from `react` and write `<Fragment key={stableId}>...</Fragment>`.

### 6. Why use a Fragment in a list?

One data item may need to render multiple sibling nodes. A keyed Fragment identifies those nodes as one list group without adding a wrapper element.

### 7. Where should the key go in a `map` callback?

On the element directly returned by the callback. If it returns a Fragment, put the key on that Fragment.

### 8. Does `key` appear in the HTML or become a component prop?

No. React uses it for identity among siblings. Pass a separate prop if application code also needs the identifier.

### 9. Does a Fragment have `className` or `style`?

No. It does not create an element that can receive element attributes or CSS declarations.

### 10. When should I keep a `div` or another wrapper?

Keep a real element when the group needs semantics, a shared class or ARIA attribute, an event target, or one layout box.

### 11. Does a Fragment create an accessibility-tree node?

No. The children retain their own HTML semantics. A Fragment adds no role, name, or landmark.

### 12. Can I use a Fragment inside any HTML element?

Only when its rendered children form valid markup for that location. The Fragment does not make invalid nesting valid.

### 13. Should I always use a Fragment instead of a wrapper?

No. Use the markup that fits the content and layout. A Fragment is for grouping without a DOM wrapper, not for removing meaningful structure.

### 14. Can a component return an array instead?

Yes, arrays of React nodes can be rendered in supported positions. Array items need stable keys. A Fragment is often clearer for a fixed group of siblings.

### 15. Does a Fragment make its children one CSS grid item?

No. There is no containing element, so each rendered child participates in its parent's layout.

### 16. Can a Fragment contain text and components together?

Yes. A Fragment can group text nodes and elements. Include explicit whitespace where needed.

### 17. What is a `FragmentInstance`?

It is the object current React docs describe as the value of a Fragment ref. It provides APIs that operate on the Fragment's DOM children. Check the docs for React version support before using it.

### 18. Should I use a Fragment ref for ordinary grouping?

No. A Fragment ref is an advanced, version-sensitive tool. Most grouping needs only the short syntax, while DOM behavior usually belongs on a real semantic element.

### 19. Can I rely on adding or removing a Fragment to reset state?

No. State preservation follows React's identity rules, including component type, position, and keys. Read topic 024 when state reset or preservation is intentional.

### 20. What should I check when a Fragment seems to have no effect?

Inspect the actual child DOM nodes. A Fragment is intentionally invisible in the browser DOM, so layout and styling apply to its children and their real parent.

---

## Practice task

Create a `ContactDetails` component that receives an array of contacts. Each contact has a stable `id`, `name`, `email`, and `phone`.

1. Return a `dl` containing one `dt` for the contact name and one `dd` for the email and phone.
2. Render each contact with `map` and use a keyed explicit Fragment to group the `dt` and `dd` nodes.
3. Confirm that the key comes from `contact.id` and that no wrapper is added per contact.
4. Add a shared background and padding to each contact group. Decide whether a real `div` wrapper is appropriate for the chosen `dl` structure and styling requirement.
5. Inspect the rendered DOM and explain which elements are direct children of the `dl`.
6. Reorder or remove an item and verify that the key is stable and attached to the group returned by `map`.

You have completed the task when the markup is valid, the grouping matches the visual requirements, and each collection item has a stable identity.

---

## Related topics

- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [008 - JavaScript expressions, attributes, and escaping in JSX](008-jsx-expressions-attributes-and-escaping.md)
- [009 - JSX styles, event props, and DOM properties](009-jsx-styles-events-and-dom-properties.md)
- [017 - Composition, containment, and layouts](017-composition-containment-and-layouts.md)
- [018 - Conditional rendering patterns](018-conditional-rendering-patterns.md)
- [019 - Rendering collections and stable keys](019-rendering-collections-and-stable-keys.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [097 - Semantic HTML and accessible React components](097-semantic-html-and-accessible-components.md)

---

## Official references

- [React: Fragment reference](https://react.dev/reference/react/Fragment)
- [React: Rendering lists and displaying several DOM nodes for each list item](https://react.dev/learn/rendering-lists)
- [React: Writing markup with JSX](https://react.dev/learn/writing-markup-with-jsx)
- [React: Keeping components pure](https://react.dev/learn/keeping-components-pure)

---
