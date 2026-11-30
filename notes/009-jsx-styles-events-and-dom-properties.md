# 009 - JSX Styles, Event Props, and DOM Properties

> **Level:** Beginner to intermediate · **Stage:** Foundations · **Prerequisites:** Topics 007-008
>
> **Core idea:** JSX props connect React components to browser elements. Use CSS classes for most styling, style objects for values that truly depend on runtime data, and function values for event props. Choose DOM properties and elements that match the behavior and accessibility you intend.

## Learning objectives

By the end of this chapter, you should be able to:

- Apply CSS classes to JSX and choose when an inline style object is appropriate.
- Write style object property names and values in the format React expects.
- Pass booleans and other values to DOM props without turning them into misleading strings.
- Recognize common HTML-to-JSX DOM prop name changes and the exceptions for `aria-*` and `data-*` attributes.
- Attach an event handler by passing a function rather than calling it during render.
- Forward an event callback through a custom component and invoke it with a value when needed.
- Filter component-only props before spreading remaining props onto a DOM element.
- Use semantic interactive elements instead of relying on visual styling alone.

---

## Prerequisites

Read topics 007-008 first. You should understand JSX tags, curly-brace expressions, and the difference between a literal string and a JavaScript value. Topic 008 also introduces why rendering a value in JSX does not validate it for every destination.

This chapter concentrates on props passed to built-in browser elements. Topic 025 covers event handling and user interaction, topic 026 covers the event object and React's event system, and topics 028-030 cover form control values and submission in more detail. Topic 092 compares broader styling approaches.

---

## Theory notes

### JSX props describe values and behavior for an element

An opening JSX tag can include props that configure an element. For a browser element, props can specify an accessible name, an identifier, a class, a value, a style, or an event handler. React reads these props while rendering and updates the corresponding DOM element.

~~~jsx
function SaveButton({ isSaving, onSave }) {
  return (
    <button
      type="button"
      className="button button--primary"
      disabled={isSaving}
      onClick={onSave}
    >
      {isSaving ? 'Saving...' : 'Save'}
    </button>
  );
}
~~~

The `className` chooses CSS styling, `disabled` receives a boolean, and `onClick` receives a function. The child text can also depend on a value. These are different prop roles, so their types and behavior are different.

### Prefer CSS classes for most styling

Use a stylesheet for design rules that are known ahead of time. A CSS class can express layout, responsive rules, pseudo-classes, animations, and themes in one reusable place.

~~~jsx
function Card({ title, children }) {
  return (
    <article className="card">
      <h2 className="card__title">{title}</h2>
      <div className="card__body">{children}</div>
    </article>
  );
}
~~~

~~~css
.card {
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
  padding: 1rem;
}

.card__title {
  margin: 0 0 0.5rem;
}
~~~

The class string is in JSX, while the style rules live in CSS. This keeps content structure, runtime logic, and design rules easier to review separately. Use the project's existing CSS method, which could be global CSS, CSS Modules, a utility framework, or another styling system.

If the project uses CSS Modules, the generated class names are commonly read from an imported object:

~~~jsx
import styles from './Card.module.css';

function Card({ children }) {
  return <article className={styles.card}>{children}</article>;
}
~~~

The exact import behavior depends on the project's toolchain. Topic 092 compares styling strategies; this chapter focuses on how JSX receives the resulting class value.

### Use a `style` object for genuinely dynamic values

React's `style` prop expects a JavaScript object, not a CSS declaration string:

~~~jsx
function Meter({ percent }) {
  const boundedPercent = Number.isFinite(percent)
    ? Math.max(0, Math.min(percent, 100))
    : 0;

  return (
    <div
      className="meter"
      role="progressbar"
      aria-label="Progress"
      aria-valuenow={boundedPercent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="meter__fill"
        aria-hidden="true"
        style={{ width: `${boundedPercent}%` }}
      />
    </div>
  );
}
~~~

Use this pattern when a value such as a measured width, user-selected color, or data-driven position cannot reasonably be represented by a fixed class. Validate and bound values before using them. If the possible values are known states, conditional classes are often clearer and work better with the full CSS cascade.

This is not a style object:

~~~jsx
<p style="color: rebeccapurple">Highlighted</p>
~~~

This is a style object:

~~~jsx
<p style={{ color: 'rebeccapurple' }}>Highlighted</p>
~~~

The outer braces enter JavaScript from JSX. The inner braces create the object. A named object can be passed as well:

~~~jsx
function Panel({ accentColor, isVisible }) {
  const panelStyle = {
    borderColor: accentColor,
    opacity: isVisible ? 1 : 0.5
  };

  return (
    <section className="panel" style={panelStyle}>
      Content
    </section>
  );
}
~~~

In a complete component, define `panelStyle` after the component receives or calculates `accentColor` and `isVisible`. The values must still match the style properties' expected formats.

### Style object names use JavaScript property naming

CSS property names in the React style object use camelCase. For example, use `backgroundColor` rather than `background-color`, and `fontSize` rather than `font-size`.

~~~jsx
<p
  style={{
    backgroundColor: '#eff6ff',
    fontSize: '1rem',
    lineHeight: 1.5
  }}
>
  Style object properties
</p>
~~~

Values can be strings or numbers where the property supports them. React appends `px` to many numeric length values, so `width: 120` is interpreted as 120 pixels. Some CSS properties are unitless, including `opacity` and `lineHeight`, so their numeric values remain numbers. When a length needs a unit other than pixels, pass a string such as `'2rem'`, `'50%'`, or `'calc(100% - 1rem)'`.

CSS custom properties keep their double-hyphen names and are quoted object keys:

~~~jsx
<section style={{ '--accent-color': accentColor }}>
  Content
</section>
~~~

Use custom properties only with values the component is meant to accept. A dynamic value in a style object is still data that needs an appropriate type and range.

Inline styles are not a replacement for CSS. They are less suitable for media queries, pseudo-classes such as `:hover`, complex selectors, and shared design rules. For values and behavior known ahead of time, a CSS class is usually easier to maintain.

### Class names can depend on component data

`className` accepts a string. Use an expression to choose among class names:

~~~jsx
function Alert({ kind, children }) {
  const className = kind === 'error' ? 'alert alert--error' : 'alert';

  return <div className={className}>{children}</div>;
}
~~~

For a small component, this direct conditional is sufficient. When many conditions compose classes, build a clearly named value or use the class utility already adopted by the project. Avoid turning a class name into the only representation of state; the UI behavior and accessibility state may need explicit props such as `disabled` or `aria-expanded` too.

### JSX DOM prop names follow React and DOM conventions

JSX props often resemble HTML attributes, but many use the DOM property's camelCase spelling. Some common mappings are:

| HTML spelling | JSX prop | Notes |
| --- | --- | --- |
| `class` | `className` | CSS class string |
| `for` on a label | `htmlFor` | Associate the label with a control `id` |
| `tabindex` | `tabIndex` | Keyboard focus order property |
| `readonly` | `readOnly` | Boolean form-control property |
| `autofocus` | `autoFocus` | Focus behavior; use thoughtfully |
| `onclick` | `onClick` | Pass a function, not a string of code |
| SVG `stroke-width` | `strokeWidth` | SVG props generally use camelCase |

ARIA and data attribute names retain their standard dashed form:

~~~jsx
<button
  type="button"
  aria-expanded={isOpen}
  data-state={isOpen ? 'open' : 'closed'}
>
  Details
</button>
~~~

Use ARIA attributes to communicate a real accessibility state or relationship, not to replace correct HTML. For example, a native `<button>` already has button semantics. A `data-*` attribute is useful for metadata or integration needs, but it is not a substitute for a React prop or state value when the component itself needs that information.

The table is a guide, not a complete conversion map. Check the React DOM component reference for an unfamiliar HTML or SVG prop. Avoid copying markup mechanically and assuming every attribute has exactly the same name or value type in JSX.

### Boolean props need boolean values

Native boolean props such as `disabled`, `required`, `hidden`, and `multiple` are enabled when their value is true. Supply a boolean expression or use the shorthand when the value should always be true:

~~~jsx
<button disabled={isSaving}>Save</button>
<input required />
~~~

Do not use a quoted string such as `disabled="false"` to represent false. That is a string, not the JavaScript boolean `false`, and HTML boolean attributes are enabled by their presence. Use `disabled={false}` or omit the prop when the control should be enabled.

ARIA state props are different: they are accessibility attributes with a textual representation. React accepts a boolean expression such as `aria-expanded={isOpen}` and renders the corresponding attribute value. Follow the relevant ARIA pattern and ensure the state matches what the UI actually does.

Form props such as `value`, `defaultValue`, `checked`, and `defaultChecked` have special behavior in React. Do not choose between them by guessing. Topics 028-029 explain controlled and uncontrolled form controls.

### Event props receive functions

An event prop connects a browser interaction to a function. React event prop names use camelCase, such as `onClick`, `onFocus`, and `onMouseEnter`.

~~~jsx
function SaveButton({ onSave }) {
  function handleClick() {
    onSave();
  }

  return (
    <button type="button" onClick={handleClick}>
      Save
    </button>
  );
}
~~~

The handler is passed without parentheses. React calls it when the event occurs. This is different from writing `onClick={handleClick()}`, which calls it immediately during render and passes its result instead of the function.

If the handler needs a value, pass a wrapper function:

~~~jsx
function ProductRow({ product, onSelect }) {
  return (
    <button type="button" onClick={() => onSelect(product.id)}>
      Select {product.name}
    </button>
  );
}
~~~

The arrow function is created during render but its body runs when React invokes it after a click. Keep inline handlers short. For non-trivial behavior, use a named handler so it is easier to test and understand.

Built-in browser elements expect event props such as `onClick`. A custom component can expose an application-specific callback prop such as `onSave` or `onSelect`, then connect it to a browser event inside its implementation:

~~~jsx
function IconButton({ onActivate, children }) {
  return (
    <button type="button" onClick={onActivate}>
      {children}
    </button>
  );
}
~~~

Use function props rather than strings such as `onClick="save()"`. JSX does not evaluate a string as JavaScript code. Topics 025-026 explain event data, propagation, default browser behavior, and the React event object.

### Use semantic elements for interactions

Choose an element by its behavior:

- Use a `<button>` for an action, such as saving, opening a dialog, or selecting an item.
- Use an `<a href="...">` for navigation to a destination.
- Use a form control such as `<input>` or `<select>` for user-entered values.

A clickable `<div>` does not automatically behave like a keyboard-accessible button. Styling a generic element to look like a control does not supply its built-in semantics, focus behavior, or keyboard interaction. Prefer native controls and style them with CSS.

Set `type="button"` on a button that performs an action inside a form but should not submit it. A button in a form can otherwise submit the form by default. Use `type="submit"` when submission is intended. Form submission itself is covered in topic 030.

### Custom component props are not automatically DOM props

A component can accept any prop API it defines, but it should not forward every custom prop to a browser element. React can warn about an unsupported prop or the browser may receive an unintended attribute.

~~~jsx
function StatusBadge({ tone, className = '', children, id, title }) {
  const classes = ['badge', `badge--${tone}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span id={id} title={title} className={classes}>
      {children}
    </span>
  );
}
~~~

Here, `tone` is consumed to choose a CSS class and is not forwarded. The component forwards only the `id` and `title` props it explicitly supports. This makes the boundary easy to inspect. A component that intentionally accepts a broader set of DOM props can forward a rest object, but its API should say which props it accepts and it should avoid passing arbitrary data through. Validate `tone` against supported values rather than accepting arbitrary class fragments.

When building a reusable component, decide which props are part of its public API, which are passed through to an underlying element, and which are consumed internally. Topics 020-022 cover component responsibility and reusable APIs.

### Some props have special React behavior

Not every prop is an ordinary HTML attribute:

- `children` describes nested content and is usually supplied by nesting JSX tags.
- `style` expects an object of CSS properties.
- Event props expect functions.
- `key` is used by React when tracking elements in a collection and is not a regular prop available to the child component. Topic 019 explains keys.
- `ref` is a special mechanism for access to a DOM node or component capability. Topics 058-059 cover refs.
- `dangerouslySetInnerHTML` inserts raw HTML and needs a strict security review, as explained in topic 008.

Read the component or DOM element reference before assuming a prop is forwarded or interpreted as a standard attribute.

---

## Example walkthrough: a styled, interactive control

~~~jsx
function FavoriteButton({ isFavorite, onToggle }) {
  const label = isFavorite ? 'Remove from favorites' : 'Add to favorites';
  const className = isFavorite ? 'favorite-button is-active' : 'favorite-button';

  return (
    <button
      type="button"
      className={className}
      aria-pressed={isFavorite}
      onClick={onToggle}
    >
      {label}
    </button>
  );
}
~~~

The parent owns the favorite state and passes a callback. The button chooses its class and accessible label from the same state, exposes the pressed state with `aria-pressed`, and connects the callback to the native click event. The component uses a real button, so it retains browser keyboard and focus behavior.

Possible CSS:

~~~css
.favorite-button {
  border: 1px solid currentColor;
  border-radius: 999px;
  padding: 0.5rem 0.875rem;
}

.favorite-button.is-active {
  background: #dbeafe;
  color: #1d4ed8;
}
~~~

The style is known ahead of time, so CSS classes are a better fit than duplicating the declarations in a JSX style object. The component's dynamic state selects a class and accessible prop value.

---

## Common mistakes and useful corrections

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Writing `class` in JSX | React's DOM prop uses `className` | Use `className="card"` |
| Writing a CSS string in `style` | The React style prop expects an object | Use `style={{ color: 'red' }}` or a CSS class |
| Writing `background-color` as a style object key | Most style keys use JavaScript camelCase | Use `backgroundColor` |
| Passing `width: 100` when the intended width is `100%` | Numeric length values generally become pixels | Use `width: '100%'` |
| Using inline style for hover, media queries, or shared rules | Inline style objects do not express the full stylesheet cascade | Put those rules in CSS and select a class |
| Passing `disabled="false"` | A string does not mean the boolean false | Use `disabled={false}` or omit it |
| Writing `onclick` instead of `onClick` | React event prop names are camelCase | Use `onClick={handleClick}` |
| Writing `onClick="handleClick()"` | A string is not a function callback | Pass a function reference |
| Writing `onClick={handleClick()}` | The function runs during render | Pass `handleClick` or a wrapper `() => handleClick(value)` |
| Making a `<div>` clickable for an action | It lacks native button semantics and keyboard behavior | Use `<button type="button">` |
| Using a button for navigation | A button communicates an action, not a destination | Use an anchor with a meaningful `href` |
| Forwarding every prop to a DOM node | Component-only values may leak into DOM markup or cause warnings | Consume internal props and forward only supported DOM props |
| Using an ARIA prop that does not match the UI | Assistive technology receives incorrect state or relationships | Keep ARIA values synchronized with actual component behavior |
| Adding `data-*` instead of component state | A DOM attribute does not manage React state | Keep state in React and use data attributes only for their intended metadata or integration purpose |

---

## Q&A review

### 1. Should most styles go in a JSX `style` prop?

Usually no. Use CSS classes for design rules known ahead of time. Use a style object for a genuinely dynamic value that is awkward to express as a finite class choice.

### 2. What value type does React expect for `style`?

An object whose keys are CSS properties in camelCase and whose values are strings or numbers supported by those properties.

### 3. What does `width: 100` mean in a style object?

For a length property such as `width`, React generally appends `px`, so the result is 100 pixels. Use a string such as `'100%'` when the value needs a non-pixel unit.

### 4. Do all numeric style values get `px`?

No. Unitless CSS properties such as `opacity` and `lineHeight` use numbers without a unit. Check the CSS property before selecting a value.

### 5. How are CSS custom properties written in a style object?

Keep the custom property's name, including its `--` prefix, as a quoted key, such as `{'--accent-color': accentColor}`.

### 6. Why is `className` used?

It is React's JSX prop name for the DOM class property. Use it to select CSS rules.

### 7. What is the difference between `className="active"` and `className={activeClass}`?

The quoted form is a fixed string. The expression form reads a JavaScript value, which can be selected from props or component logic.

### 8. Can CSS Modules still be used with `className`?

Yes. A CSS Module commonly provides a generated class string through an imported object, for example `className={styles.card}`. The project's toolchain must support that convention.

### 9. Why does `disabled="false"` not disable the prop?

The value is a string, not the boolean `false`. Boolean HTML attributes are enabled by their presence. Pass `disabled={false}` or omit the prop.

### 10. Why do ARIA and data attributes keep hyphens?

They use their standard names in JSX, such as `aria-expanded` and `data-state`. Many other DOM props use camelCase.

### 11. Does `aria-expanded` replace the need for a button?

No. ARIA communicates state or relationships. Use the native semantic element, such as a button, and keep the ARIA state synchronized with what that control does.

### 12. How do I pass a click handler?

Pass a function value, such as `<button onClick={handleClick}>Save</button>`. React calls it when the event occurs.

### 13. Why not write `onClick={handleClick()}`?

That calls the function during rendering and passes its result. Pass the function reference, or pass a wrapper function when you need to supply arguments later.

### 14. How do I pass an argument to an event handler?

Use a wrapper callback, such as `onClick={() => onSelect(item.id)}`. The callback body runs when the click happens.

### 15. Can a custom component use a prop called `onSave`?

Yes. Custom components define their own APIs. A component can receive `onSave` and connect it to a native element's `onClick` or another appropriate event prop.

### 16. Why use `type="button"`?

A button inside a form defaults to submit behavior when no type is set. Use `type="button"` for an action that should not submit the surrounding form.

### 17. Should I put `onClick` on a `div`?

Prefer a native button for an action or an anchor for navigation. A generic `div` does not automatically have the keyboard and accessibility behavior of those controls.

### 18. Can a custom prop such as `tone` be passed straight to a `span`?

Only if the prop is meaningful and supported for that DOM element. Usually consume `tone` to choose a class and forward only valid DOM props.

### 19. Is `key` an ordinary prop that my component can read?

No. React uses `key` internally to identify elements among siblings. If the component also needs an identifier value, pass a separate prop such as `itemId`.

### 20. Where can I learn about the event object and propagation?

Topic 025 covers handling user interactions, and topic 026 covers the React event object, propagation, and default browser behavior.

---

## Practice task

Build a reusable `ToggleButton` using the existing project styling and component conventions.

1. Accept an `isOn` boolean and an `onToggle` function.
2. Use a native `<button type="button">` and pass `onToggle` to its `onClick` prop.
3. Use `aria-pressed` and visible text that both reflect `isOn`.
4. Choose a CSS class for the active and inactive states. Put hover and focus styles in CSS.
5. Add one style object only if a value is genuinely computed at runtime, and use valid units.
6. Add a custom internal prop such as `tone`, consume it for styling, and ensure it is not accidentally forwarded to the DOM.
7. Test with keyboard as well as pointer input and inspect the rendered element and accessibility state.

You have completed the task when the visual state, accessible state, and callback behavior remain in sync and the component uses only props appropriate for the underlying DOM element.

---

## Related topics

- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [008 - JavaScript expressions, attributes, and escaping in JSX](008-jsx-expressions-attributes-and-escaping.md)
- [018 - Conditional rendering patterns](018-conditional-rendering-patterns.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [022 - Designing reusable component APIs](022-designing-reusable-component-apis.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [026 - Event objects and React's event system](026-event-objects-and-react-event-system.md)
- [028 - Controlled form elements](028-controlled-form-elements.md)
- [092 - Styling strategies, CSS Modules, and theming](092-styling-and-theming.md)
- [097 - Semantic HTML and accessible React components](097-semantic-html-and-accessible-components.md)

---

## Official references

- [React: Responding to Events](https://react.dev/learn/responding-to-events)
- [React: Common DOM Components and Props](https://react.dev/reference/react-dom/components/common)
- [React: React DOM Components](https://react.dev/reference/react-dom/components)
- [React: Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx)
- [React: Keeping Components Pure](https://react.dev/learn/keeping-components-pure)

---
