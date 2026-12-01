# 003 - Replace the Vite Starter Screen

**Course section:** Getting started<br>
**Prerequisites:** Basic JavaScript, terminal, and code editor use.<br>
**Core idea:** The generated starter is only a starting point. You can replace its sample screen with your own component, keep the app entry point connected, and use Vite's development server to see saved edits in the browser.<br>

<hr>

<a href="002-set-up-a-react-development-environment.md"><img align="left" src="nav/previous-environment.svg" alt="← Previous: Set up a React development environment"></a>
<a href="004-render-html-with-react.md"><img align="right" src="nav/next-render-html.svg" alt="Next: Render HTML with React &#8594;"></a>
<p align="center"><strong>│</strong></p>
<hr clear="all">

A new React project often opens with a sample screen that mentions the tools used to create it. That screen proves the project can run, but it is not part of your product. In this chapter, you will replace it with a small, complete reading plan called Daybreak and learn which files control the screen, the page-wide styles, and the development preview.

The example is intentionally static. It gives you a clear starting point for later lessons on components, events, and state. It does not pretend that a task is complete just because it appears on the page.

---

## What you will learn

After working through the chapter, you should be able to:

- Find the screen component in a Vite React project.
- Replace starter content without removing the code that starts React.
- Connect a component stylesheet and a global stylesheet.
- Explain why saved source changes appear in the development browser.
- Recognize common causes of a blank page or unchanged preview.
- Make and verify a small change in your own app.

---

## Know which file you are changing

A generated project includes a small set of files that work together. The names or extra files can differ between template versions, but the main jobs are similar:

| File | Job |
| --- | --- |
| `index.html` | Provides the browser document and the element reserved for the React app. |
| `src/main.jsx` | Starts the app by connecting React to the element in `index.html`. It commonly imports the global CSS and `App`. |
| `src/App.jsx` | Describes the screen shown by the top-level `App` component. This is the file you will replace. |
| `src/App.css` | Holds styles that belong to the app screen, when the template imports this file. |
| `src/index.css` | Holds page-wide defaults such as the font, background, and body margin. |
| `src/assets/` | May contain sample images or logos used by the starter screen. |

For this exercise, leave `index.html` and `src/main.jsx` in place. They are the path that lets the browser load the React app. Replace the sample screen and its styles. If you remove an asset import from `App.jsx`, remove the import line too. An import that still points to a deleted file stops the app from compiling.

A typical entry file imports `App` and renders it. The exact React setup can include `StrictMode` or small template differences, so keep the working entry file that Vite generated. You do not need to rewrite it to change the screen.

---

## Start the project

If you completed the previous chapter, open that project in your editor and use its folder in the terminal. Otherwise, make a JavaScript React project and start the development server:

~~~bash
npm create vite@latest daybreak-reading-plan -- --template react
cd daybreak-reading-plan
npm install
npm run dev
~~~

Open the local address printed by the command. Keep the terminal running while you work. If the generator asks which framework or variant to use, select React and JavaScript. Do not select a TypeScript variant for these notes.

Both routes give you a Vite React project to edit, but the starter contents can differ between template versions. If a CSS filename differs, use the file imported by your project. If Vite reports that your Node.js version is unsupported, install a version it supports and run the command again. The required version can change, so follow the message from the version of Vite that your project installs.

---

## Replace the starter screen

Open `src/App.jsx`. The starter may import a counter hook, logos, sample images, or `App.css`. Those imports are only needed by that sample. Replace the entire file with this component:

**File: `src/App.jsx`**

~~~jsx
import './App.css';

function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <p className="brand">Daybreak</p>
        <p className="site-label">A small space for steady learning</p>
      </header>

      <main className="page-content">
        <section className="welcome" aria-labelledby="page-title">
          <p className="eyebrow">Your reading plan</p>
          <h1 id="page-title">Make room for one useful idea.</h1>
          <p className="welcome-copy">
            Choose a short lesson, take a note, and leave yourself a clear next
            step.
          </p>
          <a className="primary-link" href="#today">
            See today's plan
          </a>
        </section>

        <section
          className="plan-card"
          id="today"
          aria-labelledby="plan-title"
        >
          <div className="plan-heading">
            <div>
              <p className="eyebrow">A simple session</p>
              <h2 id="plan-title">Today's three steps</h2>
            </div>
            <p className="time-label">About 25 minutes</p>
          </div>

          <ol className="step-list">
            <li className="step-item">
              <span className="step-number" aria-hidden="true">01</span>
              <div>
                <h3>Read one section</h3>
                <p>Stay with one topic until its main idea is clear.</p>
              </div>
            </li>
            <li className="step-item">
              <span className="step-number" aria-hidden="true">02</span>
              <div>
                <h3>Try the example</h3>
                <p>Type it, run it, and change one detail to see what happens.</p>
              </div>
            </li>
            <li className="step-item">
              <span className="step-number" aria-hidden="true">03</span>
              <div>
                <h3>Write a next step</h3>
                <p>Record one question or practice task for your next session.</p>
              </div>
            </li>
          </ol>

          <p className="note">
            This page is a static first screen. The steps do not save progress yet.
          </p>
        </section>
      </main>

      <footer className="site-footer">
        <p>Learn steadily. Build something small.</p>
      </footer>
    </div>
  );
}

export default App;
~~~

The CSS import tells Vite to include that stylesheet; it does not create a JavaScript value. The file then defines one function component. `App` begins with a capital letter so JSX treats `<App />` as a component when the entry file uses it. The function returns one JSX tree. The browser still displays ordinary page elements such as `header`, `main`, `section`, and `ol`.

The call to `href="#today"` links to the section whose `id` is `today`. It is regular page navigation, so an anchor is appropriate. There is no button because this first screen does not perform an action or save data.

The ordered list uses three written-out items. This keeps the example focused on replacing the starter screen. Later, when you learn how to render data from an array, you can shorten repeated markup with a component and a list.

---

## Add styles for the screen

Replace the contents of `src/App.css` with the following styles. If the generated file has a different name, use the filename imported by `App.jsx`, or change the import so the two names match exactly.

**File: `src/App.css`**

~~~css
.app-shell {
  min-height: 100vh;
  color: #172b2a;
}

.site-header,
.page-content,
.site-footer {
  width: min(100% - 2rem, 68rem);
  margin-inline: auto;
}

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 1.5rem;
  border-bottom: 1px solid #d8e3de;
}

.brand,
.site-label,
.site-footer p {
  margin: 0;
}

.brand {
  color: #176b57;
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.site-label,
.site-footer {
  color: #596c67;
  font-size: 0.9rem;
}

.page-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(18rem, 0.85fr);
  align-items: center;
  gap: clamp(2rem, 6vw, 5rem);
  padding-block: clamp(3rem, 9vw, 7rem);
}

.welcome {
  max-width: 38rem;
}

.eyebrow {
  margin: 0 0 0.8rem;
  color: #176b57;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.welcome h1 {
  max-width: 12ch;
  margin: 0;
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  line-height: 1.02;
  letter-spacing: -0.05em;
}

.welcome-copy {
  max-width: 34rem;
  margin: 1.25rem 0 1.5rem;
  color: #52645f;
  font-size: 1.05rem;
  line-height: 1.75;
}

.primary-link {
  display: inline-block;
  padding: 0.8rem 1rem;
  border-radius: 0.6rem;
  background: #176b57;
  color: #fff;
  font-weight: 700;
  text-decoration: none;
}

.primary-link:hover {
  background: #105340;
}

.primary-link:focus-visible {
  outline: 3px solid #e2a63b;
  outline-offset: 3px;
}

.plan-card {
  padding: clamp(1.25rem, 3vw, 2rem);
  border: 1px solid #d8e3de;
  border-radius: 1.25rem;
  background: #fff;
  box-shadow: 0 1rem 3rem rgb(26 55 47 / 8%);
  scroll-margin-top: 1rem;
}

.plan-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid #e6ece9;
}

.plan-heading .eyebrow {
  margin-bottom: 0.4rem;
}

.plan-heading h2 {
  margin: 0;
  font-size: 1.4rem;
  line-height: 1.25;
}

.time-label {
  flex: 0 0 auto;
  margin: 0.1rem 0 0;
  color: #596c67;
  font-size: 0.8rem;
}

.step-list {
  display: grid;
  gap: 1.25rem;
  margin: 0;
  padding: 1.5rem 0;
  list-style: none;
}

.step-item {
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr);
  align-items: start;
  gap: 0.9rem;
}

.step-number {
  display: grid;
  width: 2.5rem;
  aspect-ratio: 1;
  place-items: center;
  border-radius: 0.75rem;
  background: #e8f3ee;
  color: #176b57;
  font-size: 0.8rem;
  font-weight: 800;
}

.step-item h3 {
  margin: 0.1rem 0 0.25rem;
  font-size: 1rem;
}

.step-item p {
  margin: 0;
  color: #596c67;
  font-size: 0.9rem;
  line-height: 1.6;
}

.note {
  margin: 0;
  padding-top: 1rem;
  border-top: 1px solid #e6ece9;
  color: #596c67;
  font-size: 0.8rem;
  line-height: 1.6;
}

.site-footer {
  padding-block: 1.25rem 2rem;
  border-top: 1px solid #d8e3de;
}

@media (max-width: 760px) {
  .page-content {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
  }

  .welcome h1 {
    max-width: 15ch;
  }
}

@media (max-width: 480px) {
  .site-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 0.35rem;
  }

  .plan-heading {
    flex-direction: column;
    gap: 0.5rem;
  }
}
~~~

The stylesheet uses a two-column layout while there is room for it, then stacks the introduction and plan on a narrow screen. The `:focus-visible` rule makes the link's keyboard focus visible. The HTML elements provide meaning and order; CSS changes their appearance and layout.

---

## Set the page-wide defaults

The generated `src/main.jsx` usually imports `src/index.css`. That file may still contain starter styles for a centered demo, which can constrain or recolor your new page. Replace those global styles with a small reset and page defaults:

**File: `src/index.css`**

~~~css
:root {
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;
  color: #172b2a;
  background: #f3f7f4;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

html {
  scroll-behavior: smooth;
}

button,
a {
  font: inherit;
}
~~~

---

## Keep the app entry connected

Before moving on, check how your two CSS files enter the page:

- `src/App.jsx` imports `./App.css`. The path must match the actual file name, including uppercase and lowercase letters.
- `src/main.jsx` should continue importing `App` and usually imports `./index.css` once. The exact order may vary by template.
- The `index.html` file should still contain the root element expected by `src/main.jsx`.

Do not delete `src/main.jsx` or the root element while replacing the sample screen. `App.jsx` describes what the page contains. The entry file connects that component to the browser. They have different jobs.

You can open `src/main.jsx` to confirm that it imports `App`, but keep its generated React startup code unchanged for this exercise. If your template uses a different global stylesheet filename, keep that name and put the page-wide defaults in the file it already imports.

---

## Save and observe the update

Keep `npm run dev` running and save each file after replacing it. Vite's development server watches project files and can send changed modules to the browser through Hot Module Replacement, often shortened to HMR. This lets you see many code and style edits without manually running a production build or refreshing the page yourself.

After saving the three files, the browser should show:

- A Daybreak header and a large introductory heading.
- A link that moves down to the plan section.
- One reading plan with three numbered steps.
- A note explaining that this page is static and does not save progress.
- A stacked layout on a narrow screen.

Try these changes one at a time and predict the result before you save:

1. Change the brand text in `App.jsx` from `Daybreak` to a name you choose.
2. Change the heading and the first step description.
3. Change the `background` value in `src/index.css` to another light color.
4. Reduce the browser width and observe when the plan moves below the introduction.
5. Use the Tab key to move to the link and check that its focus outline is visible.

A saved change in the development preview is not the same as a production build. Vite serves your working source while you develop. Later, `npm run build` creates files prepared for deployment.

---

## Common problems and fixes

### The browser still shows the Vite starter

Confirm that you edited `src/App.jsx` inside the same project folder whose server is running. It is easy to open one project in the editor and a different project in the browser. Check the terminal command and the local address it printed.

### The page is blank or shows an error overlay

Read the first useful error in the terminal or browser console. Check that every opening JSX tag is closed, every parenthesis and brace has a match, and the component is exported as the default. Fix the first reported error, save, and inspect the browser again.

### The terminal reports a missing image or module

The starter may have had imports such as `reactLogo`, `viteLogo`, or a sample image. When replacing the file, remove imports that the new screen no longer uses. Keep the `import './App.css';` line only when that stylesheet exists at that path.

### The layout still looks centered or has unexpected colors

The old `src/index.css` or `src/App.css` may still contain starter rules. Replace the contents as shown and check that `src/main.jsx` imports the global stylesheet. Also check that `App.jsx` imports `App.css`.

### The browser does not change after saving

Make sure the editor saved the correct file. Check for an error in the terminal or browser. If there is no error and the page still looks stale, refresh once and verify that you are viewing the address printed by the active Vite server.

---

## Practice

Keep the same Daybreak screen and make these changes yourself:

1. Replace the three task descriptions with a short plan for a skill you are learning.
2. Change the background, brand color, and card border color in the CSS. Keep body text readable against its background.
3. Add one more static list item with a matching number and a useful heading. Keep the heading level consistent with the other step titles.
4. Change the call-to-action text but keep its `href` and the target section's `id` connected.

Check your work by saving, seeing the new content in the browser, clicking the link, narrowing the window, and reaching the link with the keyboard. The screen should remain understandable at each width and the anchor should still move to the plan.

---

## Quick self-check

Answer these in your own words:

1. Which file describes the screen, and which file connects the app to the browser root?
2. Why should you remove an old logo import when its file is no longer used?
3. What is HMR useful for during local development?
4. Why is the Daybreak page not an interactive task tracker?
5. Which two things must match for the link to jump to the plan section?
6. What should you check first when the browser still shows the starter page?

**Answers:** `App.jsx` describes the screen and `main.jsx` starts it in the browser. Remove unused imports so the bundler does not try to load an asset the app no longer needs. HMR helps show many saved source edits quickly during development. The example has no state or save behavior, so its steps are only content. The link's fragment and the target element's `id` must match. First confirm that you edited the project folder served by the running Vite process.

---

## Summary

- A generated starter screen is example content that you can replace.
- Keep the generated entry file and browser root connected while changing `App.jsx`.
- Remove imports and styles that only belonged to the old screen.
- Use `App.css` for this screen's layout and `index.css` for page-wide defaults.
- Vite's development server can show many saved changes through HMR.
- A visual plan is not interactive unless code gives it behavior and stores or updates data.
- Check the active project, file paths, imports, terminal, and browser console when the screen does not appear.

---

A good next step is to trace how the browser HTML container, the entry file, and the React root connect to put that screen on the page.

<hr>

<a href="002-set-up-a-react-development-environment.md"><img align="left" src="nav/previous-environment.svg" alt="← Previous: Set up a React development environment"></a>
<a href="004-render-html-with-react.md"><img align="right" src="nav/next-render-html.svg" alt="Next: Render HTML with React &#8594;"></a>
<p align="center"><strong>│</strong></p>
<hr clear="all">
