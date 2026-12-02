# 046 - Share Values with Context using useContext

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, props, state, and Hooks. See [React components](020-react-components.md), [Passing props to React components](022-passing-props-to-react-components.md), and [Manage component state with useState](044-react-use-state.md).<br>
**Core idea:** Create a context for a kind of value, provide its current value above the components that need it, and read the closest provider's value with `useContext`.

<hr>

<a href="045-react-use-effect.md"><img align="left" src="nav/previous-react-use-context.svg" alt="&#8592; Previous: Synchronize with external systems using useEffect"></a>
<a href="047-react-use-ref.md"><img align="right" src="nav/next-react-use-ref.svg" alt="Next: Store DOM references and values with useRef &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

Props make data flow explicit from a parent to a child. They become repetitive when a value must pass through several components that do not use it. **Context** lets a parent make a value available to components below it, and `useContext` lets a component read that value without every middle component forwarding a prop. In this chapter, you will share a theme preference with nested parts of an OpenBench page.

---

## What you will learn

- Recognize prop drilling and decide when passing a prop is still the clearer choice.
- Create a context with `createContext` and provide a value to part of the component tree.
- Read the nearest provided value with `useContext`.
- Connect context to state so consumers respond when the value changes.
- Explain the default value, provider scope, and common reasons a consumer does not see the expected value.

---

## The problem Context solves

Suppose a page has a theme preference, and a deeply nested toolbar and notice card both need it. Without Context, the value may be passed through each component:

```jsx
function App() {
  const theme = "dark";
  return <Workspace theme={theme} />;
}

function Workspace({ theme }) {
  return <Toolbar theme={theme} />;
}

function Toolbar({ theme }) {
  return <ThemeStatus theme={theme} />;
}

function ThemeStatus({ theme }) {
  return <p>Current theme: {theme}</p>;
}
```

`Workspace` and `Toolbar` only pass `theme` along. This repeated forwarding is called **prop drilling**. It is not automatically bad, but it can make component interfaces noisy when many distant components need the same value.

Context offers another path through a component tree. A provider supplies the value, and any descendant that reads that context can access it. Components that do not need the value can stay unaware of it.

Use ordinary props when data belongs to a direct parent-child relationship or only travels through a small number of layers. Context is useful for values needed by multiple descendants in a shared area, such as a theme, the current account, or locale settings.

---

## Create, provide, and read a context

Using Context has three parts:

1. **Create** a context object with `createContext`.
2. **Provide** a value above the components that need it.
3. **Read** the value inside a descendant with `useContext`.

`createContext` describes what kind of value can be shared. It does not store state or make a value available by itself. The provider sets the value for a section of the UI tree.

In React 19, the context object can be used directly as the provider: `<ThemeContext value={theme}>`. In earlier React versions, write `<ThemeContext.Provider value={theme}>` instead. The rest of the pattern is the same.

---

## Build a theme context

Replace the contents of `src/App.jsx` in your React practice app with this complete example:

**`src/App.jsx`**

```jsx
import { createContext, useContext, useState } from "react";
import "./App.css";

const ThemeContext = createContext("light");

export default function App() {
  const [theme, setTheme] = useState("light");

  function toggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === "light" ? "dark" : "light"
    );
  }

  return (
    <ThemeContext value={theme}>
      <main className={`theme-demo theme-demo--${theme}`}>
        <header className="theme-demo__header">
          <div>
            <p className="theme-demo__eyebrow">OpenBench workspace</p>
            <h1>Workshop overview</h1>
          </div>

          <button className="theme-demo__toggle" onClick={toggleTheme}>
            Switch to {theme === "light" ? "dark" : "light"} theme
          </button>
        </header>

        <Workspace />
      </main>
    </ThemeContext>
  );
}

function Workspace() {
  return (
    <section className="workspace">
      <h2>Today's sessions</h2>
      <Toolbar />
      <NoticeCard />
    </section>
  );
}

function Toolbar() {
  const theme = useContext(ThemeContext);

  return (
    <p className="workspace__status" role="status">
      The active theme is {theme}.
    </p>
  );
}

function NoticeCard() {
  const theme = useContext(ThemeContext);

  return (
    <article className={`notice-card notice-card--${theme}`}>
      <h3>React study group</h3>
      <p>Bring one question and one small example to discuss.</p>
    </article>
  );
}
```

Add the styles so both the page and the nested card visibly respond to the shared value:

**`src/App.css`**

```css
#root {
  max-width: none;
  min-height: 100vh;
  margin: 0;
  padding: 0;
  text-align: left;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

.theme-demo {
  min-height: 100vh;
  padding: 2rem;
  font-family: system-ui, sans-serif;
  transition: background-color 160ms ease, color 160ms ease;
}

.theme-demo--light {
  color: #172033;
  background: #f4f6fb;
}

.theme-demo--dark {
  color: #f3f6ff;
  background: #111827;
}

.theme-demo__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  max-width: 48rem;
  margin: 0 auto 2rem;
}

.theme-demo__eyebrow {
  margin: 0 0 0.4rem;
  color: #65728a;
}

.theme-demo--dark .theme-demo__eyebrow {
  color: #bac7de;
}

.theme-demo h1,
.workspace h2,
.notice-card h3 {
  margin-top: 0;
}

.theme-demo__toggle {
  padding: 0.65rem 0.9rem;
  border: 1px solid #7a8ba8;
  border-radius: 0.5rem;
  color: inherit;
  background: transparent;
  font: inherit;
  cursor: pointer;
}

.theme-demo__toggle:focus-visible {
  outline: 3px solid #4b9bff;
  outline-offset: 3px;
}

.workspace {
  max-width: 48rem;
  margin: 0 auto;
}

.workspace__status {
  padding: 0.75rem 1rem;
  border-left: 4px solid #4b83d1;
  background: rgb(110 145 190 / 12%);
}

.notice-card {
  padding: 1.25rem;
  border: 1px solid #c7d0df;
  border-radius: 0.75rem;
}

.notice-card--light {
  background: #fff;
}

.notice-card--dark {
  border-color: #45536b;
  background: #1c2738;
}

.notice-card p {
  margin-bottom: 0;
}

@media (max-width: 32rem) {
  .theme-demo__header {
    align-items: flex-start;
    flex-direction: column;
  }
}
```

If the development server is not already running, start it from the project folder:

```bash
npm run dev
```

Open the local address printed in the terminal. The page starts in the light theme. Select **Switch to dark theme** and check that the page background changes, the status updates, and the nested notice card gets its dark style. Select the button again to return to light mode.

---

## Trace the value through the tree

`ThemeContext` is created once outside the components. Its default value is `"light"`, and the `App` component also holds the current theme in state. This separation matters: Context defines the channel, while state owns the changing value.

The provider wraps the part of the UI that can read the theme. Its `value` prop receives the current `theme`. When the button calls `setTheme`, React renders `App` again and gives the provider the new string. `Toolbar` and `NoticeCard` read the new value with `useContext` and update their output.

`Workspace` does not receive or forward a `theme` prop. It can arrange the nested components without needing to know how they choose their styles. This is the practical benefit shown by the example.

The `toggleTheme` event handler updates state because a person clicked the button. Context then distributes that state to its consumers. Context itself does not add a setter or update mechanism; if consumers need to request a change, provide a callback or another state update function as part of the context value.

---

## Provider scope and default values

A provider makes its value available only to components rendered beneath it. A component outside that provider cannot read its value. `useContext` searches upward and uses the **closest matching provider**. A nested provider can intentionally override the value for one part of the page.

The value passed to `createContext` is a **fallback default**. React uses it when a component has no matching provider above it. It is not the initial value for a provider, and it does not change when state changes. In this example, `"light"` is the fallback; the actual app value comes from `<ThemeContext value={theme}>`.

For example, a preview can override the surrounding theme for one nested area:

```jsx
<ThemeContext value="dark">
  <Toolbar />

  <ThemeContext value="light">
    <NoticeCard />
  </ThemeContext>
</ThemeContext>
```

`Toolbar` reads `"dark"`, while `NoticeCard` reads `"light"`, because the card is below the closer provider.

---

## When Context helps and when it does not

Context is useful when several components in a subtree need the same value and passing it through every intermediate component makes the code harder to follow. Common examples include a display theme, current signed-in account, language choice, or a shared section setting.

Keep props for values that a component directly receives and uses. Props make dependencies visible at the component boundary and are often simpler for one or two levels. Also consider passing JSX as `children` when a component only needs to position content and should not know its details.

Context does not replace component state. A provider can pass a constant, state value, object, or function, but some component still owns and updates changing data. For a small feature, a state value and a context provider may be enough. A large application with complex coordinated updates may need a reducer or another state design as well.

---

## Common mistakes

### Reading the default instead of the provider value

If a consumer displays `"light"` even after the app changes to dark, it may be outside the provider's subtree. Move the provider above the component that calls `useContext` and confirm both use the exact same context object.

### Expecting a component to read a provider it returns

`useContext` reads providers above the component, not a provider inside the JSX that component returns. Put the consumer in a child component under the provider, as `Toolbar` and `NoticeCard` are in this example.

### Calling `useContext` conditionally

Call `useContext` at the top level of a function component, before conditional returns. Like other Hooks, it must run in the same order on every render.

### Putting changing data only in the default

The default passed to `createContext` is a static fallback. Store changing data in state and pass the current state through a provider value.

### Using Context for every prop

Making every value a context can hide which component depends on what. Use Context for shared values that travel broadly through a subtree, and keep local or direct data as props or state.

---

## Practice

1. Add a second consumer named `PageFooter` that displays the active theme. Place it beneath the provider without passing a `theme` prop through `Workspace`.
2. Add a nested provider around a small preview and set it to `"light"`. Keep the rest of the page in dark mode and check that only the preview uses the fallback theme styles.
3. Change the context default to `"dark"`, temporarily render one consumer outside the provider, and observe the fallback. Restore the original tree afterward.

Check your work by toggling the theme. Every consumer beneath the main provider should update, a nested provider should take precedence for its subtree, and a consumer with no provider should use the context default.

---

## Quick questions

**Does `createContext` hold the current value?**

No. It creates the context object that connects a provider with consumers. The value comes from the closest provider, or from the static default if there is no provider.

**Can a component read Context if several components sit between it and the provider?**

Yes. Any descendant can read the nearest matching provider's value. Intermediate components do not need to forward it.

**What happens when the provider value changes?**

Components that read that context receive the updated value and render with it. In the example, changing the theme state changes the provider value and updates both consumers.

**Should I use Context instead of props?**

Only when a shared value is needed across a subtree and passing it through intermediate components is awkward. Props remain clear for direct relationships and local values.

---

## Summary

- `createContext` defines a channel for a value; a provider supplies the value to a subtree.
- `useContext` reads the closest matching provider above the component that calls it.
- A provider can pass state, and context consumers update when that value changes.
- The `createContext` default is a static fallback used when no provider is above the consumer.
- Use Context for shared values that travel deeply through a subtree. Keep direct and local data as props or state.
- In React 19, render `<ThemeContext value={value}>`. Older versions use `<ThemeContext.Provider value={value}>`.

<hr>

<a href="045-react-use-effect.md"><img align="left" src="nav/previous-react-use-context.svg" alt="&#8592; Previous: Synchronize with external systems using useEffect"></a>
<a href="047-react-use-ref.md"><img align="right" src="nav/next-react-use-ref.svg" alt="Next: Store DOM references and values with useRef &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
