# 042 - Style React Components with Sass

**Course section:** Styling React interfaces<br>
**Prerequisites:** React components, JSX class names, CSS selectors, and the Vite workflow. See [React components](020-react-components.md), [JSX attributes in React](018-jsx-attributes-in-react.md), and [Set up a React development environment](002-set-up-a-react-development-environment.md).<br>
**Core idea:** Sass adds useful authoring features to CSS. In a Vite React app, install a Sass compiler, import an `.scss` file from your component, and use Sass variables, modules, nesting, and mixins to organize styles that compile to ordinary CSS.

<hr>

<a href="041-higher-order-components-in-react.md"><img align="left" src="nav/previous-react-sass-styling.svg" alt="&#8592; Previous: Reuse UI with Higher-Order Components"></a>
<a href="043-introduction-to-react-hooks.md"><img align="right" src="nav/next-react-hooks.svg" alt="Next: Introducing React Hooks &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

When a React app has repeated colors, spacing, or component styles, plain CSS can become harder to keep consistent. Sass lets you define reusable style values and organize related rules while still delivering CSS to the browser. In this chapter, you will add Sass to a Vite project and style a small workshop list with SCSS files, a shared token file, nesting, and a mixin.

---

## What you will learn

- Explain what Sass adds to CSS and what the browser ultimately receives.
- Install Sass in a Vite project and import an SCSS file from a React component.
- Share variables through a partial loaded with the `@use` module system.
- Use nesting and the parent selector to express related component states clearly.
- Create a small mixin for a repeated style rule.
- Recognize that regular Sass selectors remain global and choose CSS Modules when local scoping is needed.

---

## Understand Sass in a React app

Sass is a stylesheet language that compiles into CSS. It adds authoring tools such as variables, nesting, mixins, and modules. React does not render Sass itself. Your build tool processes the Sass file, and the browser applies the resulting CSS to the DOM elements rendered by React.

This means the component still needs a class name, and the SCSS selector still needs to match that class. Sass changes how you write and organize styles, not how React components or props work.

Use Sass when its features make a stylesheet easier to maintain, such as sharing design tokens across files or expressing a component's hover and focus rules together. Plain CSS is a good choice when a stylesheet is small and its rules are already easy to follow.

---

## Install Sass and connect a stylesheet

The course examples use Vite. From the root folder of an existing React project, install the Sass preprocessor:

```bash
npm install -D sass
```

Vite detects `.scss` files when the Sass package is installed. You do not need a React-specific Sass plugin. The `-D` option adds the compiler as a development dependency because it is needed to process styles while developing and building the app.

Import the SCSS file from the React component that uses its styles. Here is the small starting point for the workshop page:

**`src/App.jsx`**

```jsx
import "./App.scss";

const workshops = [
  { id: "layout-lab", title: "Layout Lab", category: "CSS practice", seats: 8 },
  { id: "react-clinic", title: "React Clinic", category: "Component practice", seats: 5 },
  { id: "accessibility-hour", title: "Accessibility Hour", category: "Interface review", seats: 12 },
];

export default function App() {
  return (
    <main className="workshop-page">
      <header className="workshop-page__header">
        <p className="workshop-page__eyebrow">OpenBench learning club</p>
        <h1>Weekend workshops</h1>
        <p>Choose a short session and save a place for your next practice project.</p>
        <a className="workshop-page__jump-link" href="#workshops">
          Browse sessions
        </a>
      </header>

      <section className="workshop-grid" id="workshops" aria-label="Available workshops">
        {workshops.map((workshop) => (
          <article className="workshop-card" key={workshop.id}>
            <p className="workshop-card__category">{workshop.category}</p>
            <h2>{workshop.title}</h2>
            <p className="workshop-card__seats">
              {workshop.seats} places available
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}
```

The component uses regular React markup and class names. The `workshop-grid` section gives the page a destination for its link, while each card has a few classes that the stylesheet can target. The next sections create and connect those styles.

---

## Share design values with a Sass module

Repeated colors and sizes are easier to adjust when they have one source of truth. In Sass, a file whose name begins with an underscore is a **partial**. A partial is intended to be loaded by another Sass file instead of compiled as a separate entry stylesheet.

Create a tokens partial:

**`src/styles/_tokens.scss`**

```scss
$color-ink: #17253b;
$color-muted: #526176;
$color-page: #f4f7fb;
$color-surface: #ffffff;
$color-brand: #2459a6;
$color-border: #d8e1ec;
$color-focus: #f2a900;

$content-width: 68rem;
$card-radius: 1rem;
```

The path is relative to the Sass file that loads the module. Sass can find `_tokens.scss` when the module is named `tokens`, so the underscore and file extension are omitted. A stylesheet can load the partial with `@use "./styles/tokens" as tokens;`. The `as tokens` part gives the module a namespace. Read a value as `tokens.$color-ink` so it is clear where that value comes from and so it does not become a global Sass variable.

`@use` must appear before style rules. Prefer it to the older Sass `@import` rule, which is deprecated. If a stylesheet uses the old syntax, Sass may print a deprecation warning even though it still compiles.

---

## Nest related component rules

Sass nesting lets you place a component's child selectors and states inside the component rule. The `&` character means "the current selector". For example, `&:hover` inside `.workshop-card` becomes `.workshop-card:hover` in the compiled CSS.

The nested `&__header` rule produces `.workshop-page__header`, following a common class naming convention. A nested `h1` rule targets an `h1` inside `.workshop-page`. The `&:hover` form produces a hover selector for the current class. The complete stylesheet later in this chapter uses each form. Keep nesting shallow. Deep selector chains are harder to understand and can make unrelated markup changes unexpectedly affect the style.

These are still global selectors. The `.workshop-card` class can match any element with that class anywhere in the app. Sass nesting organizes the source file, but it does not scope a class to a React component. For local class scoping, use the CSS Modules approach from [CSS Modules in React](036-react-css-modules.md); Vite supports the `.module.scss` filename pattern.

---

## Reuse a small style with a mixin

A **mixin** is a named group of Sass declarations that can be included in more than one rule. It is useful when the same group of declarations is repeated. Add a focus style that can be reused by keyboard-accessible controls.

Create the mixin in a partial:

**`src/styles/_mixins.scss`**

```scss
@use "./tokens" as tokens;

@mixin keyboard-focus {
  &:focus-visible {
    outline: 3px solid tokens.$color-focus;
    outline-offset: 3px;
  }
}
```

The final stylesheet will load this partial with `@use "./styles/mixins" as mixins;` and include it inside the link rule with `@include mixins.keyboard-focus;`. That inserts the focus selector beneath the link selector, so keyboard users can see where they are after pressing Tab.

Do not create a mixin for a single declaration that is unlikely to be reused. A Sass variable is a better fit for one shared value, and a plain CSS rule is clearer when a rule is only used once.

---

## Connect the modules and finish the stylesheet

Create `src/App.scss`. This complete stylesheet uses the token and mixin partials, styles every class in `App.jsx`, and switches the card grid to one column on a narrow screen:

**`src/App.scss`**

```scss
@use "./styles/mixins" as mixins;
@use "./styles/tokens" as tokens;

body {
  margin: 0;
  color: tokens.$color-ink;
  background: tokens.$color-page;
  font-family: system-ui, sans-serif;
}

.workshop-page {
  max-width: tokens.$content-width;
  margin: 0 auto;
  padding: 3rem 1.25rem;

  &__header {
    max-width: 42rem;
    margin-bottom: 2rem;
  }

  &__eyebrow {
    margin: 0 0 0.5rem;
    color: tokens.$color-brand;
    font-size: 0.875rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 5vw, 3.25rem);
  }

  &__jump-link {
    display: inline-block;
    margin-top: 0.75rem;
    color: tokens.$color-brand;
    font-weight: 700;

    @include mixins.keyboard-focus;
  }
}

.workshop-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.workshop-card {
  padding: 1.25rem;
  border: 1px solid tokens.$color-border;
  border-radius: tokens.$card-radius;
  background: tokens.$color-surface;
  box-shadow: 0 0.5rem 1.5rem rgb(23 37 59 / 7%);
  transition: transform 160ms ease, box-shadow 160ms ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 0.75rem 1.75rem rgb(23 37 59 / 12%);
  }

  h2 {
    margin: 0.5rem 0;
    font-size: 1.25rem;
  }

  &__category,
  &__seats {
    margin: 0;
    color: tokens.$color-muted;
  }

  &__category {
    font-size: 0.875rem;
    font-weight: 700;
  }
}

@media (max-width: 48rem) {
  .workshop-grid {
    grid-template-columns: 1fr;
  }
}
```

The `body` rule sets the page-wide base color and background. Sass processes the nested rules into selectors such as `.workshop-page__header`, `.workshop-page h1`, and `.workshop-card:hover`. The `@use` lines keep shared values and mixins explicit; the browser receives the generated CSS and does not see Sass variables or mixin calls.

---

## Run and check the page

From the project root, start Vite:

```bash
npm run dev
```

Open the local address printed in the terminal. You should see a heading, a "Browse sessions" link, and three workshop cards. The cards should sit in three columns on a wide screen and stack on a narrow screen. Use Tab to focus the link and confirm the gold outline appears. If the browser shows an error overlay, read the SCSS file and line number in the message first.

After the page works in development, make sure the production build can compile the SCSS too:

```bash
npm run build
```

The Sass compiler runs as part of Vite's stylesheet processing. You do not need to generate a separate CSS file by hand. If you change `$color-brand` in `_tokens.scss`, the brand text should update wherever `tokens.$color-brand` is used.

---

## Common problems

**Vite says it cannot process `.scss`.** Confirm `sass` is installed in this project's `devDependencies`, then stop and restart the development server after adding it.

**A variable is undefined.** Check that the file has an `@use` statement, the relative module path is correct, and the variable is written with its namespace, such as `tokens.$color-ink`.

**An `@use` rule appears after a selector.** Move all `@use` statements to the top of the SCSS file, before regular style rules.

**A class style affects more UI than expected.** A normal `.scss` file creates global CSS selectors. Use more specific component class names or a `.module.scss` stylesheet when local class scoping is needed.

**Nested selectors are difficult to follow.** Reduce the nesting and prefer a clear class name. Nesting is optional; it should make related rules easier to read.

---

## Practice

1. Change the brand color in `_tokens.scss`. Check that both the eyebrow and the jump link update together.
2. Add a fourth workshop with a unique `id`, title, category, and number of available places. Confirm it appears without adding another card's JSX by hand.
3. Add a small `&:hover` change to one card, then use the browser at a narrow width to make sure the change still works in the one-column layout.
4. Move the keyboard focus mixin into a second interactive link or button and verify it with Tab.

You are ready to continue when the cards render, the shared color change reaches every use of the Sass token, the layout responds to a narrow viewport, and keyboard focus remains visible.

---

## Quick questions

**Does React execute Sass in the browser?**

No. Vite processes SCSS into CSS. React renders elements and class names, and the browser applies the CSS.

**Does Sass nesting make selectors local to a component?**

No. Nesting changes how related selectors are written. The generated selectors remain regular CSS selectors and can match anywhere in the page.

**Why use `@use` instead of `@import`?**

`@use` loads Sass modules with explicit namespaces, which makes shared variables and mixins easier to trace. Sass has deprecated its older `@import` rule.

**Do I need Sass for every React stylesheet?**

No. Use plain CSS when it stays easy to maintain. Add Sass when variables, modules, nesting, or reusable mixins provide a clear benefit.

---

## Summary

- Install the Sass preprocessor in a Vite app and import an `.scss` file from a React component.
- Sass compiles to CSS; it does not change how React renders JSX or scopes CSS classes.
- Use partials and `@use` namespaces to share design values and mixins between Sass files.
- Use variables for repeated values, shallow nesting for related selectors, and mixins for repeated groups of declarations.
- Keep selectors readable and choose CSS Modules if component-local class names are needed.

<hr>

<a href="041-higher-order-components-in-react.md"><img align="left" src="nav/previous-react-sass-styling.svg" alt="&#8592; Previous: Reuse UI with Higher-Order Components"></a>
<a href="043-introduction-to-react-hooks.md"><img align="right" src="nav/next-react-hooks.svg" alt="Next: Introducing React Hooks &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
