# 012 - Styling and Responsive Layouts

> **Level:** Beginner - **Section:** Common application features - **Prerequisites:** Chapters 001, 002, 003, and basic CSS
>
> **Goal:** Style React interfaces with regular CSS, organize component styles, and make layouts work across screen sizes.

## What you will learn

- How JSX connects an element to a CSS class with className.
- When to use global CSS, component CSS, and CSS Modules.
- How to reflect a component state in its classes without changing the DOM by hand.
- When an inline style is useful and when a class is a better choice.
- How to choose Flexbox or Grid for a layout.
- How to build mobile-first layouts with flexible sizes and content-based breakpoints.
- How to make images, focus states, and motion behave well in a responsive interface.

---

## 1. Keep presentation in CSS

React describes the interface. CSS controls its appearance and layout. For a regular HTML element, JSX uses className to set the same class attribute that HTML calls class:

~~~jsx
export default function Welcome() {
  return (
    <section className="welcome">
      <h1 className="welcome__title">Welcome back</h1>
      <p className="welcome__copy">Your projects are ready.</p>
    </section>
  );
}
~~~

~~~css
.welcome {
  padding: 2rem;
  border: 1px solid #d5deeb;
  border-radius: 1rem;
  background: #fff;
}

.welcome__title {
  margin: 0;
  font-size: clamp(1.5rem, 4vw, 2.25rem);
}

.welcome__copy {
  margin: 0.75rem 0 0;
  color: #526176;
  line-height: 1.6;
}
~~~

Import a stylesheet from the application entry point or from a component:

~~~jsx
import "./styles/global.css";
import Welcome from "./Welcome.jsx";
~~~

CSS is still CSS when used with React. Use React state and props to choose what appears, then use classes and CSS to present it. Avoid building an entire design with style objects or changing element styles through document selectors.

---

## 2. Separate global styles from component styles

Global styles are useful for rules shared by the whole application, such as a small reset, page background, default font, and reusable design tokens. Keep them in a file such as src/styles/global.css:

~~~css
:root {
  font-family: system-ui, sans-serif;
  color: #172033;
  background: #f5f7fb;
  font-synthesis: none;
  text-rendering: optimizeLegibility;

  --color-text-muted: #526176;
  --color-border: #d5deeb;
  --color-surface: #fff;
  --color-accent: #2457d6;
  --content-width: 72rem;
}

* {
  box-sizing: border-box;
}

body {
  min-height: 100vh;
  margin: 0;
}

button,
input,
select,
textarea {
  font: inherit;
}

img,
svg,
video {
  max-width: 100%;
}
~~~

Use component styles for rules that belong to one component. A useful rule of thumb:

- Put app-wide defaults, tokens, and truly shared utilities in global CSS.
- Put a component's layout, spacing, and visual states beside that component.
- Avoid broad selectors such as div, section, or article for page-specific styling. They can affect unrelated components.

CSS custom properties are normal CSS values. Define shared tokens on :root and use var() where they are needed:

~~~css
.panel {
  color: var(--color-text-muted);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
}

.primaryButton {
  color: white;
  background: var(--color-accent);
}
~~~

---

## 3. Use CSS Modules for component-local class names

In a Vite project, a stylesheet ending in .module.css is treated as a CSS Module. Import it as an object, then read a class name from that object:

~~~text
src/
  components/
    ProductCard.jsx
    ProductCard.module.css
~~~

~~~jsx
import styles from "./ProductCard.module.css";

export default function ProductCard({ product }) {
  return (
    <article className={styles.card}>
      <h2 className={styles.title}>{product.name}</h2>
      <p className={styles.description}>{product.description}</p>
    </article>
  );
}
~~~

~~~css
.card {
  padding: 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  background: var(--color-surface);
}

.title {
  margin: 0;
}

.description {
  margin: 0.75rem 0 0;
  color: var(--color-text-muted);
  line-height: 1.6;
}
~~~

The build tool gives module classes generated names, which prevents accidental name collisions between components. The names in the CSS file are still ordinary class selectors. Use the imported object when referring to them in JSX.

Use global classes for intentional app-wide styles and module classes for local component styles. Do not expect a module class string such as card to exist in the rendered HTML; styles.card contains the generated name.

### Compose more than one class

Build a class string when a component needs its base style and an optional modifier:

~~~jsx
const cardClassName = [
  styles.card,
  isFeatured ? styles.featured : "",
].filter(Boolean).join(" ");

return <article className={cardClassName}>{children}</article>;
~~~

For a short component, the expression can be inline:

~~~jsx
<button className={isActive ? styles.activeButton : styles.button}>
  Details
</button>
~~~

Do not write className={styles.activeButton} when the imported stylesheet has no activeButton rule. Check the CSS selector and the property name when a style seems missing.

---

## 4. Let state choose a visual class

Use React state or props to describe a meaningful UI state, then choose the matching class. A selected control is still a button; CSS only communicates its appearance:

~~~jsx
import { useState } from "react";
import styles from "./ChoiceButton.module.css";

export default function ChoiceButton() {
  const [selected, setSelected] = useState(false);

  return (
    <button
      className={selected ? styles.selected : styles.button}
      type="button"
      aria-pressed={selected}
      onClick={() => setSelected((value) => !value)}
    >
      {selected ? "Selected" : "Choose this option"}
    </button>
  );
}
~~~

~~~css
.button {
  padding: 0.65rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.65rem;
  color: inherit;
  background: var(--color-surface);
  cursor: pointer;
}

.selected {
  border-color: var(--color-accent);
  color: white;
  background: var(--color-accent);
}

.button:focus-visible,
.selected:focus-visible {
  outline: 3px solid #8bb8ff;
  outline-offset: 3px;
}
~~~

The state controls both the class and aria-pressed, so the visual and accessible states stay in sync. Use the right semantic element and accessible state for the job. For example, navigation should use a link, while an action should use a button.

Do not query the DOM and add or remove classes manually. React should render the class from the current props and state.

---

## 5. Use inline styles for genuinely dynamic values

The style prop accepts a JavaScript object. CSS property names use camelCase, and numeric values for length properties are usually treated as pixels:

~~~jsx
<div style={{ marginTop: 12, backgroundColor: "lavender" }}>
  Small dynamic example
</div>
~~~

Inline styles are useful for a value that changes at runtime, such as a progress amount calculated from data:

~~~jsx
function ProgressBar({ completed }) {
  const safeCompleted = Math.min(100, Math.max(0, completed));

  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label="Upload progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safeCompleted}
    >
      <div
        className={styles.fill}
        style={{ width: safeCompleted + "%" }}
      />
    </div>
  );
}
~~~

~~~css
.track {
  height: 0.6rem;
  overflow: hidden;
  border-radius: 999px;
  background: #e2e8f0;
}

.fill {
  height: 100%;
  border-radius: inherit;
  background: var(--color-accent);
  transition: width 180ms ease;
}
~~~

Prefer a class for static styles, hover and focus states, responsive rules, animations, and rules shared by several elements. A style object cannot express a normal media query or a :hover selector. Do not use style to replace a stylesheet.

---

## 6. Choose Flexbox or Grid for the layout

Use Flexbox when arranging items along one axis, such as a toolbar, navigation row, or a card's icon and text:

~~~css
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.toolbarActions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
~~~

Use Grid when laying out rows and columns together, such as a collection of cards:

~~~css
.productGrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}
~~~

Use gap for space between layout items rather than adding margins to every child. Use minmax(0, 1fr) in grid tracks when long content might otherwise force a column wider than its available space. Use min-width: 0 on a flex or grid child when it needs to shrink below its content's intrinsic width.

There is no need to make a layout more complicated than its content. A row of buttons is usually Flexbox. A two-dimensional gallery is usually Grid. Both can be combined when each solves a different part of the layout.

---

## 7. Start with a narrow layout and add space as needed

Responsive design means the content adapts to the available space. Start with styles that work in a narrow viewport, then add a breakpoint when the content needs more room:

~~~css
.productGrid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 42rem) {
  .productGrid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 68rem) {
  .productGrid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
~~~

Pick breakpoints by watching where the content becomes cramped, not by targeting a specific phone model. Check the page at widths just below and above each breakpoint.

For a card grid that should create as many columns as fit without fixed breakpoint counts, use auto-fit:

~~~css
.productGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 1rem;
}
~~~

Each column prefers to be at least 17rem wide, but min(100%, 17rem) lets a single column shrink to the container width on very narrow screens. The remaining columns share the available space.

Keep the main page content from becoming too wide:

~~~css
.pageContent {
  width: min(100% - 2rem, 72rem);
  margin-inline: auto;
}
~~~

The HTML document should include the viewport meta tag so a mobile browser lays out the page at the device width. Vite's standard HTML entry already includes it; preserve it if you edit index.html:

~~~html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
~~~

Avoid fixed page widths such as width: 1200px. Prefer max-width, percentages, flexible grid tracks, and breakpoints that respond to the content.

---

## 8. Make type, spacing, and images flexible

Use relative units such as rem for most text and spacing so the page scales with the user's browser settings. Use a fluid value when a size should grow smoothly but still have a sensible minimum and maximum:

~~~css
.pageTitle {
  font-size: clamp(1.8rem, 4vw, 3.25rem);
}

.pageSection {
  padding-block: clamp(2rem, 6vw, 5rem);
}
~~~

The first clamp() value is the minimum, the middle value is the preferred fluid value, and the last is the maximum.

Responsive images should not overflow their container. Keep their natural proportions unless the design needs a fixed crop:

~~~css
.articleImage {
  display: block;
  width: 100%;
  height: auto;
}

.productThumbnail {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 0.75rem;
}
~~~

Use object-fit: cover when a fixed frame should be filled and cropping is acceptable. Use object-fit: contain when the whole image must remain visible. Give informative images useful alternative text in JSX; decorative images should use empty alt text.

---

## 9. Style interaction states and respect user preferences

Controls need visible hover, focus, and disabled states. Keyboard users rely on focus just as pointer users rely on hover:

~~~css
.primaryButton {
  border: 0;
  border-radius: 0.65rem;
  padding: 0.7rem 1rem;
  color: white;
  background: var(--color-accent);
  cursor: pointer;
}

.primaryButton:hover:not(:disabled) {
  filter: brightness(0.92);
}

.primaryButton:focus-visible {
  outline: 3px solid #8bb8ff;
  outline-offset: 3px;
}

.primaryButton:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
~~~

Do not remove the browser focus outline unless you replace it with a clearly visible one. Make sure text and controls have enough contrast against their backgrounds. Chapter 013 covers accessibility more fully.

If an animation moves or scales content, respect the operating system's reduced-motion preference:

~~~css
.panel {
  transition: transform 180ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .panel {
    transition: none;
  }
}
~~~

Keep motion subtle and useful. A transition should not delay a control or hide important information.

---

## 10. A practical styling workflow

When a component looks wrong, check it in this order:

1. Confirm the component is rendered and the expected element exists.
2. Check that the stylesheet is imported from a reachable module or entry point.
3. Check that JSX uses className, and that a CSS Module uses the imported class property.
4. Inspect the browser's computed styles to see whether a rule is missing, overridden, or invalid.
5. Check the layout parent. A child often wraps or overflows because the grid, flex, or width rule belongs to its parent.
6. Test a narrow viewport, a wide viewport, keyboard focus, long text, and missing or unusually large images.
7. Remove obsolete declarations after fixing the cause instead of stacking overrides at the bottom of the file.

Common mistakes:

- Using class instead of className in JSX.
- Writing className="styles.card" instead of className={styles.card}.
- Referencing a CSS Module class that is not defined in the imported file.
- Applying a fixed width that makes a card overflow on a small screen.
- Using margins to space every child when gap would express the layout more clearly.
- Putting hover, focus, and responsive rules in inline style objects.
- Hiding the focus outline without adding a visible replacement.
- Trying to fix a child that overflows when the parent layout is the real problem.

---

## Practice: build a responsive product list

Create a ProductList component that renders an array of products. Give each product a title, price, and image. Use a CSS Module for its card, a CSS Grid for the collection, and an image style that keeps the image inside the card.

Requirements:

- Render each product with a stable key, as described in Chapter 003.
- Use a semantic heading and useful image alternative text.
- Keep the cards in one column on narrow screens and allow more columns when space permits.
- Make the page content readable at both narrow and wide widths.
- Add a visible keyboard focus style to any interactive control.
- Verify that long product names do not force the grid wider than its container.

## Quick check

1. What JSX prop applies a CSS class? **className.**
2. When should a component use a CSS Module? **When its styles should stay local and its class names should not collide with other components.**
3. Which layout is usually best for a row of controls? **Flexbox.**
4. Which layout is usually best for a grid of cards? **Grid.**
5. Should a media query target a specific phone model? **No. Choose a breakpoint where the content needs a layout change.**
6. Why should a visible focus style remain? **Keyboard users need to see which control currently has focus.**

## Key points

- Use className to connect JSX to CSS, and let React state choose the right class for a UI state.
- Keep shared defaults and design tokens global; keep component rules local with clear selectors or CSS Modules.
- Use inline styles for values that truly change at runtime, not as the main styling system.
- Use Flexbox for one-dimensional alignment and Grid for rows and columns.
- Build narrow layouts first, then add flexible columns and content-based breakpoints.
- Test real viewport widths, long content, keyboard focus, and user motion preferences.

## Official references

- [React: Applying CSS styles](https://react.dev/reference/react-dom/components/common#applying-css-styles)
- [Vite: CSS Modules](https://vite.dev/guide/features#css-modules)
- [MDN: Responsive web design](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design)
- [MDN: Basic concepts of grid layout](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts)
- [MDN: Basic concepts of flexbox](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox)
