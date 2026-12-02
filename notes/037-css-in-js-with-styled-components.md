# 037 - CSS-in-JS with styled-components

**Course section:** React styling<br>
**Prerequisites:** React components, props, CSS basics, and a JavaScript React project. See [Set up a React development environment](002-set-up-a-react-development-environment.md), [React components](020-react-components.md), and [Styling React components with CSS](035-styling-react-components-with-css.md).<br>
**Core idea:** A CSS-in-JS library can create React components whose styles are written in JavaScript files. With styled-components, write regular CSS in tagged template literals and use component props for a small set of dynamic style choices.

<hr>

<a href="036-react-css-modules.md"><img align="left" src="nav/previous-css-in-js.svg" alt="&#8592; Previous: CSS Modules"></a>
<a href="038-react-router.md"><img align="right" src="nav/next-react-router.svg" alt="Next: React Router &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

When an interface has a few visual states, such as selected, unavailable, or highlighted, you can keep the style rules near the component that uses them. CSS-in-JS is one way to do this. This chapter uses the `styled-components` library to build a workshop picker with local styles, responsive layout, and styles that change with component props.

---

## What you will learn

- Explain what CSS-in-JS means and how it differs from React's `style` prop.
- Install and use `styled-components` in a JavaScript React app.
- Create styled components with regular CSS syntax.
- Change a small set of styles from props without sending styling-only props to the DOM.
- Add global styles and decide when a separate CSS file is simpler.

---

## CSS-in-JS is a styling approach, not a React API

React does not require one styling system. A component can use a regular CSS file, CSS Modules, an inline `style` object, or a CSS-in-JS library. These choices are not interchangeable in every situation.

CSS-in-JS is a broad name for tools that let you author or describe CSS from JavaScript. Some tools prepare styles before the app runs. This chapter uses `styled-components`, which creates React components from CSS template literals and applies generated class names in the browser.

The `style` prop is different. It takes a JavaScript object for values such as a data-driven width, but it does not give you normal CSS selectors for hover and focus states or media queries. A styled component can use those CSS features while also adapting a rule to its props.

Use a styling library when colocating reusable component styles or expressing a few state-based variants helps your app. A plain stylesheet or CSS Module is often simpler for mostly static styles, and it avoids adding a styling library. You can combine approaches when each has a clear job.

---

## Install the library in a Vite React project

Start with a JavaScript React project from the development environment chapter. From the project folder, install the package:

```bash
npm install styled-components
```

Replace `src/main.jsx` with this small entry point. It intentionally does not import the starter `index.css`, which may include demo layout rules that would affect the new page.

### `src/main.jsx`

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

The Vite starter already provides an element with `id="root"` in `index.html`. The entry point connects that element to React and renders `App` inside it.

---

## Build a workshop picker

Create `src/App.jsx`. The page lists three sessions, lets a visitor choose one that still has space, and shows the current choice. The selected card and button use styles that depend on component state.

### `src/App.jsx`

```jsx
import { useState } from "react";
import styled, { createGlobalStyle } from "styled-components";

const sessions = [
  {
    id: "forms",
    title: "Designing clearer forms",
    day: "Tuesday",
    seatsLeft: 5,
  },
  {
    id: "testing",
    title: "Testing a React interface",
    day: "Thursday",
    seatsLeft: 2,
  },
  {
    id: "routing",
    title: "Planning a page flow",
    day: "Saturday",
    seatsLeft: 0,
  },
];

const GlobalStyle = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: #f3f6fb;
    color: #17243a;
    font-family: system-ui, sans-serif;
  }

  button {
    font: inherit;
  }
`;

const Page = styled.main`
  width: min(100% - 2rem, 56rem);
  margin: 0 auto;
  padding: 3rem 0;
`;

const PageHeader = styled.header`
  margin-bottom: 1.5rem;
`;

const Eyebrow = styled.p`
  margin: 0 0 0.4rem;
  color: #435f99;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: clamp(2rem, 5vw, 3rem);
`;

const Intro = styled.p`
  max-width: 42rem;
  color: #53627a;
  line-height: 1.6;
`;

const SelectionStatus = styled.p`
  min-height: 1.5em;
  margin: 1.5rem 0 0.8rem;
  color: #344968;
  font-weight: 600;
`;

const SessionList = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: 38rem) {
    grid-template-columns: 1fr;
  }
`;

const SessionCard = styled.li`
  padding: 1.2rem;
  border: 2px solid
    ${({ $selected }) => ($selected ? "#4169c1" : "#d5deeb")};
  border-radius: 1rem;
  background: ${({ $selected }) => ($selected ? "#edf3ff" : "#fff")};
  box-shadow: ${({ $selected }) =>
    $selected ? "0 0 0 3px rgb(65 105 193 / 12%)" : "none"};
  transition: border-color 150ms ease, background 150ms ease;
`;

const CardHeading = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;

  h2 {
    margin: 0;
    font-size: 1.15rem;
  }

  @media (max-width: 24rem) {
    flex-direction: column;
  }
`;

const SessionDay = styled.p`
  margin: 0.55rem 0 0;
  color: #53627a;
`;

const AvailabilityBadge = styled.span`
  flex: none;
  padding: 0.3rem 0.55rem;
  border-radius: 999px;
  color: ${({ $available }) => ($available ? "#17633c" : "#8a3935")};
  background: ${({ $available }) => ($available ? "#e5f6ec" : "#fde9e7")};
  font-size: 0.75rem;
  font-weight: 700;
`;

const Seats = styled.p`
  margin: 1rem 0 0;
  color: #53627a;
  font-size: 0.9rem;
`;

const SelectButton = styled.button`
  margin-top: 1rem;
  padding: 0.65rem 0.85rem;
  border: 1px solid #315aa5;
  border-radius: 0.55rem;
  color: ${({ $selected }) => ($selected ? "#fff" : "#244b92")};
  background: ${({ $selected }) => ($selected ? "#315aa5" : "#fff")};
  cursor: pointer;

  &:hover:not(:disabled) {
    filter: brightness(0.94);
  }

  &:focus-visible {
    outline: 3px solid #91afe9;
    outline-offset: 3px;
  }

  &:disabled {
    border-color: #d5dce6;
    color: #697586;
    background: #f3f5f8;
    cursor: not-allowed;
  }
`;

export default function App() {
  const [selectedId, setSelectedId] = useState(sessions[0].id);
  const selectedSession =
    sessions.find((session) => session.id === selectedId) ?? sessions[0];

  return (
    <>
      <GlobalStyle />
      <Page>
        <PageHeader>
          <Eyebrow>OpenBench workshops</Eyebrow>
          <PageTitle>Choose a session</PageTitle>
          <Intro>
            Pick an available workshop. The selected option stays visible while
            you compare the choices.
          </Intro>
        </PageHeader>

        <SelectionStatus role="status" aria-live="polite">
          Current choice: {selectedSession.title}
        </SelectionStatus>

        <SessionList aria-label="Workshop sessions">
          {sessions.map((session) => {
            const isSelected = selectedId === session.id;
            const isAvailable = session.seatsLeft > 0;

            return (
              <SessionCard key={session.id} $selected={isSelected}>
                <CardHeading>
                  <div>
                    <h2>{session.title}</h2>
                    <SessionDay>{session.day}</SessionDay>
                  </div>
                  <AvailabilityBadge $available={isAvailable}>
                    {isAvailable ? "Seats open" : "Full"}
                  </AvailabilityBadge>
                </CardHeading>

                <Seats>
                  {session.seatsLeft === 0
                    ? "No seats remaining"
                    : `${session.seatsLeft} ${session.seatsLeft === 1 ? "seat" : "seats"} remaining`}
                </Seats>

                <SelectButton
                  type="button"
                  $selected={isSelected}
                  disabled={!isAvailable}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(session.id)}
                >
                  Choose {session.title}
                </SelectButton>
              </SessionCard>
            );
          })}
        </SessionList>
      </Page>
    </>
  );
}
```

Run the app from its project folder with `npm run dev`. You should see two available sessions and one full session. Choosing either available session moves the selected border and button color, and the status message announces the new choice. The full session has a real `disabled` button, so it cannot be selected with a mouse or keyboard.

---

## How the styles connect to the component

`styled.main`, `styled.li`, and `styled.button` each create a React component with CSS attached. Use these components in JSX just like other capitalized React components. The text between backticks is a JavaScript tagged template literal. Inside it, write normal CSS, including selectors, pseudo-classes, and media queries.

An interpolation is a JavaScript function inside the template literal. `SessionCard` reads `$selected` to choose its border and background. `AvailabilityBadge` reads `$available` to choose its colors. The values come from React state or the session data, so the style follows the current UI state.

Props that begin with `$` are transient props. styled-components uses them while calculating a style and does not pass them as HTML attributes. This keeps styling details such as `$selected` and `$available` out of the rendered markup. Use ordinary props for real HTML behavior, such as `disabled`, `type`, and `aria-pressed`.

Define styled components outside `App`. That keeps their component identities stable when React renders `App` again after a state change. Create them inside a component only when there is a specific reason and you understand the remount behavior it can cause.

---

## Reuse a styled component

When two controls share most of their appearance, you can build one styled component from another and change only the differences:

```jsx
const CompactSelectButton = styled(SelectButton)`
  margin-top: 0.5rem;
  padding: 0.45rem 0.7rem;
  font-size: 0.9rem;
`;
```

`CompactSelectButton` keeps the base button styles, including its focus and disabled behavior, and adds these rules. Render it where a smaller version is needed. Use this for a genuine visual variant, not just to avoid giving two unrelated elements separate names.

You can also write nested selectors inside a styled component. In `CardHeading`, the `h2` rule applies to heading elements inside that component. The `&` in rules such as `&:hover` stands for the styled element itself. Responsive rules use regular CSS media queries.

---

## Add global styles intentionally

`createGlobalStyle` defines rules for the whole document. In the example, `GlobalStyle` sets the box-sizing rule, page background, base font, and default button font. It is rendered once near the top of `App` so those defaults are available to the page.

Global rules are not component-scoped. A global `button` rule affects every button in the document, including buttons from other components. Keep global styles limited to shared defaults or resets. Use the styled component for styles that belong to one control or section.

---

## Choose the styling tool for the job

| Need | Practical choice |
| --- | --- |
| Most rules are static CSS that several components share | A regular stylesheet or CSS Modules keeps the rules in CSS files. |
| A value comes from data and has no hover, focus, or responsive behavior | A React `style` object can be a small direct option. |
| Components have a few meaningful visual states and colocated styles help maintain them | A CSS-in-JS library such as styled-components can connect those states to CSS. |

CSS-in-JS adds a package and its styling model to the project. Avoid sending unrestricted user input into style interpolations. Prefer a small set of known variants such as selected, available, and disabled. For highly variable values, a CSS custom property or a `style` value may be simpler than creating a new styled variant for every value.

---

## Common mistakes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `styled` is undefined | The default import is missing or the package was not installed in this project. | Install `styled-components` and use `import styled from "styled-components"`. |
| A styled component looks like an ordinary lowercase tag | The component variable starts with a lowercase letter. | Use a capitalized name such as `Panel` and render it as `<Panel />`. |
| React reports an unknown attribute such as `selected` | A styling-only prop reached a native DOM element. | Use a transient prop such as `$selected`. |
| Starter page styles still constrain the layout | The Vite starter stylesheet is still imported. | Remove the `index.css` import from `main.jsx` or remove the conflicting starter rules. |
| A hover or focus rule has no effect | The selector is malformed or the styled element is not the element receiving interaction. | Use a selector such as `&:hover` or `&:focus-visible` and inspect the rendered element. |
| A style change recreates a component or resets its state | The styled component was declared inside a component function. | Move the styled component definition to module scope. |

---

## Practice

1. Add a fourth session with one seat and confirm the singular label reads "1 seat remaining".
2. Add a `$featured` prop to `SessionCard` and give one session a more visible border. Keep the prop transient.
3. Add a small-screen layout change for the cards. Resize the browser and confirm the list becomes one column.
4. Move one genuinely shared rule into `GlobalStyle`, then move a card-only rule back into `SessionCard`. Compare which elements each rule affects.

You are done when all available sessions can be selected, the full session remains disabled, the selection is announced, and the styles respond to the intended state without extra styling attributes in the DOM.

---

## Self-check

1. Is CSS-in-JS a built-in React styling API?
2. What does `styled.button` create?
3. Why does the example use `$selected` instead of `selected` for a style choice?
4. Which part of the example defines document-wide styles?
5. Can a `style` prop object define a normal `:hover` selector or media query?
6. Where should a styled component usually be declared when it is reused by a component?

**Answers:** No, it is a styling approach provided by tools and libraries. `styled.button` creates a React component that renders a button with attached CSS. The `$` marks a transient prop that styled-components consumes rather than forwarding to the DOM. `GlobalStyle`, created with `createGlobalStyle`, contains the document-wide rules. No, use CSS rules or a styling library for pseudo-classes and media queries. Declare the styled component outside the React component function so its identity remains stable between renders.

---

## Summary

- CSS-in-JS lets a tool or library connect styles written in JavaScript to components. It is not a React core API.
- styled-components creates React components from CSS template literals, and the resulting components work in JSX.
- Interpolations can read props and state to express a limited set of visual variants.
- Use transient props such as `$selected` for styling-only values, and normal HTML props for behavior and accessibility.
- `createGlobalStyle` is for intentional document-wide defaults. Keep component-specific rules with their styled component.
- A stylesheet or CSS Module can be simpler for static styles. Choose based on the needs of the app and team.

You can now build a small interface with styled-components and decide whether component-local dynamic styles are useful for the project.

<hr>

<a href="036-react-css-modules.md"><img align="left" src="nav/previous-css-in-js.svg" alt="&#8592; Previous: CSS Modules"></a>
<a href="038-react-router.md"><img align="right" src="nav/next-react-router.svg" alt="Next: React Router &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
