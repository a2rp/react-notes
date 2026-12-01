# 024 - Using Children in React Components

**Course section:** Composing reusable components<br>
**Prerequisites:** JSX, function components, and props. See [React components](020-react-components.md) and [passing props to React components](022-passing-props-to-react-components.md).<br>
**Core idea:** JSX nested between a component's opening and closing tags is passed to that component as the `children` prop. A wrapper can render that content without needing to know exactly which elements the parent placed inside it.

<hr>

<a href="023-destructuring-props-in-react-components.md"><img align="left" src="nav/previous-react-children.svg" alt="&#8592; Previous: Destructuring props in React components"></a>
<a href="025-handling-events-in-react.md"><img align="right" src="nav/next-react-events.svg" alt="Next: Handling events in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

When several parts of an app need the same visual frame, such as a panel, notice, or page section, make one component for that frame and let its parent provide the content. React makes the nested content available through a prop named `children`.

---

## What you will learn

- Read the `children` prop in a function component.
- Pass text, elements, and nested components between a component's tags.
- Build a reusable wrapper whose content can change at each use.
- Choose between `children` and named props for a component's content.
- Handle missing children and avoid common rendering mistakes.

---

## Start with a wrapper

Here is a simple component that provides a consistent panel around content:

```jsx
function Panel({ children }) {
  return <section className="panel">{children}</section>;
}
```

Use it by placing the content between its opening and closing tags:

```jsx
function App() {
  return (
    <main>
      <Panel>
        <h2>Workshop schedule</h2>
        <p>Choose a session and add it to your plan.</p>
      </Panel>
    </main>
  );
}
```

The parent writes the heading and paragraph. React passes that nested JSX to `Panel` as `children`, and `Panel` decides where to render it. The panel does not need a separate prop for every heading, paragraph, link, or list it might contain.

The same content could be passed explicitly as a `children` prop, but nesting makes the relationship easier to read:

```jsx
<Panel children={<p>Workshop schedule</p>} />
```

For normal component use, prefer the nested form:

```jsx
<Panel>
  <p>Workshop schedule</p>
</Panel>
```

---

## Children can be different kinds of content

The parent can put plain text, one element, several elements, or another component inside a wrapper:

```jsx
function App() {
  return (
    <main>
      <Panel>Registration closes on Friday.</Panel>

      <Panel>
        <p>Registration closes on Friday.</p>
      </Panel>

      <Panel>
        <h2>Registration</h2>
        <p>Choose a workshop before Friday.</p>
        <button type="button">Browse workshops</button>
      </Panel>

      <Panel>
        <WorkshopList workshops={workshops} />
      </Panel>
    </main>
  );
}
```

`children` is a normal prop value supplied by the parent. It may represent text, a number, an element, nested components, a list of content, or no visible content. Do not assume that it is always one element. In particular, a component should usually just render `{children}` rather than inspect or reshape the value.

---

## Build a reusable information panel

A wrapper can accept ordinary props for its own settings and `children` for its inner content. This complete example gives every panel a heading and lets the parent choose the content:

```jsx
function InfoPanel({ title, tone = 'notice', children }) {
  return (
    <section className={`info-panel info-panel--${tone}`}>
      <h2 className="info-panel__title">{title}</h2>
      <div className="info-panel__content">{children}</div>
    </section>
  );
}

function App() {
  return (
    <main>
      <h1>Workshop checklist</h1>

      <InfoPanel title="Before you register">
        <p>Check the date and choose a session that fits your schedule.</p>
        <ul>
          <li>Bring a laptop.</li>
          <li>Arrive ten minutes early.</li>
        </ul>
      </InfoPanel>

      <InfoPanel title="Already registered?" tone="success">
        <p>Your place is saved.</p>
        <a href="/schedule">View the workshop schedule</a>
      </InfoPanel>
    </main>
  );
}

export default App;
```

Both uses share the same outer structure and styling hooks, while their inner content differs. The `title` and `tone` props configure the wrapper. The parent supplies the paragraphs, list, and link as children. A default value for `tone` is used when the parent omits it; passing `tone={null}` does not use that default.

The `className` values above are hooks for your stylesheet. The example still demonstrates the React composition pattern without requiring a particular CSS design.

---

## Put content where it belongs

The component receiving children chooses where they appear. For example, a wrapper might put them inside a `<div>`, a `<section>`, or a list item, depending on the HTML structure it represents:

```jsx
function TaskGroup({ title, children }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}

function App() {
  return (
    <TaskGroup title="Today">
      <li>Review the workshop notes</li>
      <li>Send the schedule to the group</li>
    </TaskGroup>
  );
}
```

Here the parent supplies list items and `TaskGroup` places them inside the `<ul>`. Use this pattern only when the wrapper's expected child structure is clear. If the parent should supply arbitrary content, use a neutral container such as a `<div>` or a semantic section suited to the page.

---

## Provide fallback content when it helps

An optional wrapper may need a useful empty state. A nullish fallback handles omitted children and explicit `null`:

```jsx
function EmptyState({ children }) {
  return (
    <div className="empty-state">
      {children ?? <p>No information is available yet.</p>}
    </div>
  );
}
```

If the parent provides content, it is shown. If `children` is `null` or `undefined`, the fallback paragraph is shown. Use a fallback only when it makes sense for the component. For required content, fix the call site instead of hiding the missing content with a generic message.

---

## Choose children or a named prop

Use `children` when the content is the main thing that belongs inside a wrapper and the parent should choose its structure:

```jsx
<Card>
  <h2>Morning session</h2>
  <p>Practice building accessible forms.</p>
</Card>
```

Use named props when the component needs specific pieces of data or content with distinct roles:

```jsx
<WorkshopCard
  title="Accessible forms"
  description="Practice labels, errors, and keyboard use."
  durationMinutes={45}
/>
```

The component can also use both. For example, a dialog might accept a `title` prop for its heading and `children` for its main body. If a component needs separate header, body, and footer areas, named props such as `header` and `footer` can make those roles explicit. Keep the interface clear for the person using the component.

---

## Keep the parent and wrapper responsibilities clear

The parent decides what content to provide. The wrapper decides how that content fits into its shared structure. For example, the parent can provide a custom message while the wrapper consistently supplies spacing, border, and heading placement.

Children do not create a separate data channel. They are part of the same one-way prop flow: the parent passes a value down, and the child component reads it. If content needs to change after a click or form entry, manage that changing value with state in the appropriate component and pass the resulting content or values down.

---

## Common mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Forgetting to render `{children}`. | The parent can pass content, but the wrapper never displays it. | Include `{children}` at the intended position in the returned JSX. |
| Writing `{children()}`. | Children are not necessarily a function. | Render the prop as `{children}`. |
| Assuming children is exactly one element. | A parent may pass text, several elements, a component, or no content. | Treat children as content to render, unless the component has a specific documented structure. |
| Adding props for every possible nested tag. | The wrapper becomes tied to one exact content shape. | Use children for flexible nested content and named props for clearly defined slots or data. |
| Passing content that does not fit the wrapper's HTML. | The rendered page may have invalid or confusing structure. | Decide what kind of content the wrapper accepts and choose suitable semantic elements. |
| Hiding required content with an empty fallback. | A missing parent value can go unnoticed. | Add a fallback only when an empty state is an intentional behavior. |

---

## Practice

Create a `ResourcePanel` component for a page of learning links.

1. Give it a `title` prop and a `children` prop.
2. Render the title as a heading inside a `<section>`.
3. Render the children below the heading.
4. Use the component twice. In one instance, put a short paragraph and a link inside it. In the other, put an unordered list of two links inside it.
5. Add an intentional fallback message for a third panel with no content.

**Check your result:** Both panels share the same heading and section structure. Their inner content can be different, and the empty panel displays its fallback only when no content was provided.

---

## Quick self-check

1. What prop receives content nested between a component's opening and closing tags?
2. Where should the wrapper render that value so it appears on the page?
3. Can children contain more than one element?
4. When are named props clearer than `children`?
5. What does `children ?? fallback` show when `children` is `null`?
6. Should a component call `children` like a function?

**Answers:** The content is passed in the `children` prop. Render it with `{children}` where it belongs in the returned JSX. Yes, children can contain several elements or other content. Named props are clearer for specific data or distinct roles such as a title, description, or footer. The fallback is shown for `null` or `undefined`. No, render children as a value with `{children}` unless you deliberately designed a render-function API, which is a different pattern.

---

## Summary

- JSX nested inside a component tag is passed to the component as `children`.
- Render `{children}` where the nested content belongs in the component's JSX.
- Use children for flexible content inside wrappers such as panels, cards, and sections.
- Use named props for specific values or content areas with distinct roles.
- Children are props from the parent, so normal one-way data flow still applies.
- Do not assume children is one element, call it like a function, or omit rendering it.

You can now build wrappers that provide a consistent structure while allowing each parent to choose the content inside them.

<hr>

<a href="023-destructuring-props-in-react-components.md"><img align="left" src="nav/previous-react-children.svg" alt="&#8592; Previous: Destructuring props in React components"></a>
<a href="025-handling-events-in-react.md"><img align="right" src="nav/next-react-events.svg" alt="Next: Handling events in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
