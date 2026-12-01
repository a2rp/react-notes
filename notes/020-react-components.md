# 020 - React Components

**Course section:** React UI basics<br>
**Prerequisites:** JSX, JavaScript functions, arrays, and basic component usage from the first app.<br>
**Core idea:** A React component is a named function that returns JSX. Compose components into a page, and pass values to child components when they need to show different data.

<hr>

<a href="019-conditional-rendering-in-react.md"><img align="left" src="nav/previous-conditional-rendering-components.svg" alt="&#8592; Previous: Conditional rendering in React"></a>
<a href="021-react-class-components-and-lifecycle.md"><img align="right" src="nav/next-react-class-components.svg" alt="Next: React class components and lifecycle &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A long page becomes easier to build when its meaningful parts have names. A workshop page, for example, may have a site header, an introduction, and several workshop cards. React components let you describe each part once and combine those parts into a complete screen. In this chapter you will build a small workshop page and see how data can flow from a parent component to a child.

---

## What you will learn

- Define a function component that returns JSX.
- Use a component in JSX and tell it apart from a built-in HTML element.
- Compose a page from parent and child components.
- Pass data to a child through props and render repeated components from an array.
- Choose a useful component boundary and avoid common setup mistakes.

---

## A component is a function that describes part of the UI

A React component is a JavaScript function that returns JSX. Its name should begin with a capital letter, such as WorkshopHeader or SessionCard. React uses that capitalization to tell a custom component apart from a built-in HTML tag.

```jsx
function WorkshopHeader() {
  return (
    <header>
      <p>OpenBench workshops</p>
      <h1>Learn by building</h1>
    </header>
  );
}
```

This function defines a component, but it does not render it by itself. To use it inside another component, include it as a JSX element:

```jsx
function App() {
  return (
    <main>
      <WorkshopHeader />
    </main>
  );
}
```

Write the custom component name with a capital first letter. React treats a lowercase name such as header as a browser element, and the capitalized WorkshopHeader as your component.

Use components in JSX instead of calling the function directly. JSX tells React where the component belongs in the interface and lets React manage its rendering.

---

## Compose a page from smaller components

The complete example below creates a workshop directory. The page is split into a header, a section that owns the workshop list, and a card for each workshop. Keep all of these functions in the src/App.jsx file for now so the relationships stay easy to see.

```jsx
const sessions = [
  {
    id: "layout-lab",
    title: "Build a clear page layout",
    description: "Arrange headings, content, and actions into a readable page.",
    duration: "45 minutes",
  },
  {
    id: "form-practice",
    title: "Make a practical signup form",
    description: "Organize labels and fields so a form is easier to complete.",
    duration: "35 minutes",
  },
  {
    id: "component-studio",
    title: "Create a reusable workshop card",
    description: "Turn repeated page content into a small component.",
    duration: "50 minutes",
  },
];

function SiteHeader() {
  return (
    <header>
      <a href="/">OpenBench</a>
      <p>Small workshops for practical web skills</p>
    </header>
  );
}

function SessionCard({ session }) {
  return (
    <li>
      <article>
        <h3>{session.title}</h3>
        <p>{session.description}</p>
        <p>Estimated time: {session.duration}</p>
      </article>
    </li>
  );
}

function SessionList({ items }) {
  return (
    <section aria-labelledby="sessions-heading">
      <h2 id="sessions-heading">Upcoming workshops</h2>
      <ul>
        {items.map((session) => (
          <SessionCard key={session.id} session={session} />
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <SiteHeader />
      <div>
        <h1>Choose a workshop</h1>
        <p>Pick a short activity and practice one useful skill.</p>
        <SessionList items={sessions} />
      </div>
    </main>
  );
}
```

The export default line makes App the main component that the existing project entry file can import. The other components are defined in the same file and used by App or SessionList.

The component tree describes how these pieces fit together:

```text
App
- SiteHeader
- SessionList
  - SessionCard
```

App is the parent of SiteHeader and SessionList. SessionList is the parent of each SessionCard. A child is simply a component rendered inside another component. This relationship helps you locate a piece of UI and understand which part of the page is responsible for it.

When this app runs, the browser receives ordinary HTML elements such as header, section, ul, and article. Component names organize your React code; they do not become special HTML tags in the browser.

---

## Give child components the data they need

The JSX element for SessionList includes an attribute named items. Its value is the sessions array. That value is a prop. Props are inputs that a parent gives a child component.

In the example, SessionList receives a props object and uses JavaScript destructuring to read its items value:

```jsx
function SessionList({ items }) {
  // items is the array provided by the parent
}
```

It then maps over that array and gives each SessionCard one session object:

```jsx
<SessionCard key={session.id} session={session} />
```

SessionCard reads the session prop and uses its title, description, and duration. The component can show any session object with the same shape. The parent supplies different data; the child supplies the repeated layout.

Treat props as read-only inputs. If a child needs a different value, the parent should provide that value. Do not change an object received through props. A later chapter will study props and data flow in more detail.

The key is a special hint React uses to match items when a rendered list changes. It is not a regular prop, so SessionCard does not receive key inside its session object. Use a stable identifier from the data, such as session.id, instead of the item position when the list can change.

---

## Choose useful component boundaries

A component is useful when giving a piece of UI a name makes the page easier to understand or the piece can be reused. The example has three clear jobs:

- SiteHeader shows the site identity.
- SessionList organizes a section and turns its data into cards.
- SessionCard describes the layout for one workshop.

A component does not need to be used many times to be useful. A page header might appear only once, but naming it can make App easier to read. At the same time, avoid turning every individual word or paragraph into a separate component. Split along meaningful pieces that can be understood, changed, or reused as a unit.

Start with related small components in one file. Move a component to a separate file when the file becomes difficult to navigate, or when the component has a clear reuse boundary. The export and import steps are the same JavaScript module ideas used elsewhere in this course.

---

## Return valid JSX

When a component returns JSX, that return must have one root expression. If you need several sibling elements, wrap them in a meaningful HTML element or use a fragment:

```jsx
function WorkshopTitle() {
  return (
    <>
      <p>OpenBench workshops</p>
      <h1>Learn by building</h1>
    </>
  );
}
```

A fragment groups siblings for JSX but does not add an extra element to the browser page. Prefer a semantic element when the content really is a section, list, header, or other meaningful structure.

For multiline JSX, put the opening parenthesis on the same line as return:

```jsx
function PageContent() {
  return (
    <main>
      <h1>Workshop directory</h1>
    </main>
  );
}
```

If you put JSX on the next line without parentheses, JavaScript can treat the return as finished before it reaches the markup. The component then returns nothing. Keeping the parentheses around multiline JSX avoids this mistake.

---

## Common mistakes and fixes

### Starting a component name with a lowercase letter

**Problem:** A lowercase custom name looks like a browser element, not a React component.

**Fix:** Name the function SessionCard and use that capitalized component in JSX.

### Defining a component inside another component

**Problem:** Defining SessionCard inside App creates a new function whenever App runs. React can treat it as a different component type, which may reset child state and do extra work.

**Fix:** Define components at the top level of the module, then compose them in JSX. Pass the child any data it needs through props.

### Calling a component like an ordinary function

**Problem:** Calling SessionCard with parentheses bypasses the normal JSX component boundary.

**Fix:** Render it as a component element and pass the session prop. React can then track it as part of the UI tree.

### Returning adjacent JSX elements without a wrapper

**Problem:** JSX cannot return two sibling elements as separate top-level results.

**Fix:** Wrap them in a semantic parent element or a fragment.

### Forgetting a list key

**Problem:** React cannot reliably match list items after an item is added, removed, or reordered.

**Fix:** Put a stable key on the component rendered directly inside map(), using an identifier from the item data.

### Repeating almost the same markup by hand

**Problem:** Manually writing each card makes changes easy to miss and causes the page code to grow.

**Fix:** Store the changing information as data and use one child component to render each item.

---

## Practice

1. Add a fourth object to sessions with a unique id, a title, a short description, and a duration. Confirm one more card appears.
2. Change the tagline inside SiteHeader. Confirm the header text changes without editing App.
3. Add a level field to each workshop and display it in SessionCard.
4. Create a small PageIntro component for the page heading and paragraph. Render it from App.
5. Temporarily rename SessionCard to sessionCard. Observe the error, then restore the capitalized name.
6. Move the list rendering into SessionList if it is not there already. Keep the key on SessionCard where it is created in the map.

**Check your result:** Each workshop should have the same layout, while its text comes from its own object. Adding one object should add one card without copying the card markup.

---

## Quick self-check

1. What does a React component return?
2. Why does a component name such as SessionCard start with a capital letter?
3. How does SessionList receive the items array?
4. Why is SessionCard written as JSX inside the map instead of called as a JavaScript function?
5. Where should a component function be defined?
6. What is the purpose of the key on each mapped component?

**Answers:** A component returns JSX that describes its UI. Capital letters distinguish your components from lowercase browser tags. The parent passes the array with the items prop, which SessionList reads from its props object. JSX creates a component element in the React tree so React can manage it. Define component functions at the top level of the module, not inside another component. A stable key helps React match each item when the list changes.

---

## Summary

- Components are named JavaScript functions that return JSX.
- Begin component names with a capital letter and render them with JSX tags.
- Compose pages from parent and child components with clear jobs.
- Pass changing data to child components as props, and treat those props as read-only.
- Use a stable key for each component rendered from a list.
- Keep related components together at first, then split files when the structure benefits from it.
- Return one JSX result, using a semantic parent or a fragment when needed.

You can now break a page into components and reuse one layout for many data items. Next, continue with the details of passing values to components and designing their props.

<hr>

<a href="019-conditional-rendering-in-react.md"><img align="left" src="nav/previous-conditional-rendering-components.svg" alt="&#8592; Previous: Conditional rendering in React"></a>
<a href="021-react-class-components-and-lifecycle.md"><img align="right" src="nav/next-react-class-components.svg" alt="Next: React class components and lifecycle &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
