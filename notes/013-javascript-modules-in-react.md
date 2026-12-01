# 013 - JavaScript Modules in React

**Course section:** JavaScript for React<br>
**Prerequisites:** Basic JavaScript functions and objects, React components, and the project structure from a Vite app.<br>
**Core idea:** JavaScript modules let each file own its values and deliberately share selected components, data, and functions through exports and imports.

<hr>

<a href="012-spread-syntax-in-react.md"><img align="left" src="nav/previous-modules-spread.svg" alt="&#8592; Previous: Spread syntax in React"></a>
<a href="014-ternary-operator-in-react.md"><img align="right" src="nav/next-ternary-operator.svg" alt="Next: Ternary operator in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A React feature often starts as one component, then grows to include data, smaller components, and helper functions. Keeping everything in one file makes it harder to find a value and understand which part of the interface owns it.

Modules give each file a clear boundary. A file can export the values it wants to share, and another file imports those values by path. You will organize a small workshop directory into separate data, component, and app files, then learn how to avoid the import mistakes that commonly stop a project from compiling.

---

## What you will learn

- Explain what a JavaScript module does in a React app.
- Create named and default exports for data, functions, and components.
- Match each export with the correct import syntax.
- Read relative file paths and package imports.
- Split one small React feature across files without losing its data flow.
- Diagnose common import and export errors.

---

## What a module does

A JavaScript file used as a module has its own scope. A variable declared in one file is not automatically available in another file. To share a value, export it from the file that owns it, then import it in the file that needs it.

For example, a React project might use these boundaries:

```text
src/
  App.jsx
  components/
    WorkshopCard.jsx
  data/
    workshops.js
```

The data file owns the workshop list. The card file owns how one workshop looks. `App.jsx` brings those parts together. This makes the direction of the data easier to follow than a single long file.

Modules are JavaScript features, not React features. React projects use them to share components and other JavaScript values. The same `import` and `export` ideas also work for utilities, constants, and configuration.

---

## Export values from a file

An export makes a value available to other modules. There are two common forms: named exports and a default export.

### Named exports

Use a named export when a file shares one or more values by their declared names:

```js
export const workshopCapacity = 12;

export function formatDuration(minutes) {
  return `${minutes} min`;
}
```

You can also declare values first and export them together:

```js
const workshopCapacity = 12;

function formatDuration(minutes) {
  return `${minutes} min`;
}

export { workshopCapacity, formatDuration };
```

Both forms create named exports. A file can have multiple named exports, and their names are part of the module's interface.

### A default export

A file can have one default export. It is useful when the file's main purpose is one component or value:

```jsx
export default function WorkshopCard({ title }) {
  return <article>{title}</article>;
}
```

Default exports are common for a component file whose main job is to define that component. A module may also contain named exports, but choose a clear convention so readers can tell what the file provides.

---

## Import the value you need

The import form must match the kind of export.

### Import named exports

Wrap named export names in braces. The names must match the exports:

```js
import { workshopCapacity, formatDuration } from "./workshops.js";
```

You can give a named import a local alias with `as`:

```js
import { formatDuration as formatWorkshopDuration } from "./workshops.js";
```

The exported name stays `formatDuration`; only this file uses the local name `formatWorkshopDuration`.

### Import a default export

Do not use braces around a default import. The importing file chooses its local name:

```jsx
import WorkshopCard from "./WorkshopCard.jsx";
```

JavaScript allows another local name, but keeping the same name as the component is easier to read:

```jsx
import Card from "./WorkshopCard.jsx";
```

### Import named and default exports together

If one file provides both, write the default import first, then the named imports in braces:

```js
import workshopTools, { formatDuration } from "./workshopTools.js";
```

Most component files do not need to mix both styles. Prefer the simplest exports that make a file's role clear.

---

## Read import paths

The text after `from` tells the project which module to load:

```js
import WorkshopCard from "./components/WorkshopCard.jsx";
import { workshops } from "./data/workshops.js";
import { useState } from "react";
```

- `./` starts from the current file's folder.
- `../` goes up one folder before continuing into another folder.
- A package name such as `react` refers to a dependency provided by the project.
- The file and folder spelling, including capitalization, must match the real path.

For example, from `src/App.jsx`, `./components/WorkshopCard.jsx` points to `src/components/WorkshopCard.jsx`. From `src/components/WorkshopCard.jsx`, `../data/workshops.js` goes up to `src`, then into `data`.

Use paths that make the relationship easy to see. These notes include file extensions in import examples so you can compare the import directly with the file tree. Vite can resolve common source files in React projects, but the path and file name must still be correct.

---

## Build a workshop directory with three modules

Create these files in a Vite React project's `src` folder:

```text
src/
  App.jsx
  components/
    WorkshopCard.jsx
  data/
    workshops.js
```

The data module exports a list with a named export. Each item has an ID, a title, and a duration.

**File: `src/data/workshops.js`**

```js
export const workshops = [
  {
    id: "react-state",
    title: "Build a useful state update",
    durationMinutes: 75,
  },
  {
    id: "accessible-forms",
    title: "Create an accessible sign-up form",
    durationMinutes: 50,
  },
];

export function formatDuration(minutes) {
  return `${minutes} minutes`;
}
```

The component module imports the named helper and default-exports the component. It receives one workshop through props.

**File: `src/components/WorkshopCard.jsx`**

```jsx
import { formatDuration } from "../data/workshops.js";

export default function WorkshopCard({ workshop }) {
  return (
    <li>
      <article>
        <h2>{workshop.title}</h2>
        <p>{formatDuration(workshop.durationMinutes)}</p>
      </article>
    </li>
  );
}
```

The app module imports the default component and named data. It maps the data into a list and supplies a stable key to each rendered component.

**File: `src/App.jsx`**

```jsx
import WorkshopCard from "./components/WorkshopCard.jsx";
import { workshops } from "./data/workshops.js";

export default function App() {
  return (
    <main>
      <h1>Upcoming workshops</h1>
      <ul>
        {workshops.map((workshop) => (
          <WorkshopCard key={workshop.id} workshop={workshop} />
        ))}
      </ul>
    </main>
  );
}
```

Run the app using the development command already provided by your Vite project. The browser should show two workshop titles and their durations. The information travels from `workshops.js` to `App.jsx`, then each item is passed to `WorkshopCard` through props.

Notice the two import styles in `App.jsx`: `WorkshopCard` is a default import, while `workshops` is a named import. In `WorkshopCard.jsx`, `formatDuration` is also a named import. Each import path is relative to the file containing that import.

---

## Import a stylesheet for its effect

Some imports are used for their effect rather than for a JavaScript value. In a Vite app, a component or app entry can import a stylesheet like this:

```jsx
import "./styles.css";
```

There is no variable after `import` because the stylesheet is not being used as a JavaScript value. The development server and build tool process the CSS import and apply the styles. Keep the path relative to the importing file.

---

## Common module mistakes

| Mistake | Why it fails | Fix |
| --- | --- | --- |
| Using `import { WorkshopCard }` for a default export | The braces ask for a named export called `WorkshopCard` | Use `import WorkshopCard` for the default export |
| Using `import workshops` for a named export | The import form does not match the export form | Use `import { workshops }` |
| Misspelling a named export | Named imports must match an exported name unless renamed with `as` | Compare the spelling and capitalization in both files |
| Writing a path from the project root instead of the current file | Relative paths start from the importing module | Count the folders from the importing file and use `./` or `../` |
| Using the wrong file capitalization | Some development and deployment environments distinguish uppercase and lowercase paths | Match the path to the exact file name |
| Forgetting to export a value | Other files cannot import a local value that was never exported | Add `export` to its declaration or export it by name |
| Adding a second default export | A module can have only one default export | Keep one default export or convert additional values to named exports |

When an import fails, check the exact error text, then verify the export form, symbol name, file path, and capitalization. Development tools often report the importing file and the missing name.

---

## Practice

1. Add a third workshop object to `workshops.js`. Confirm it appears in the directory without changing `App.jsx`.
2. Export a named `formatSeatCount` function and import it into `WorkshopCard.jsx` to show the number of seats.
3. Temporarily change the `workshops` import to a default import. Read the error, then restore the named import.
4. Move `WorkshopCard.jsx` into a new subfolder. Update its import path and the path it uses to reach `workshops.js`.
5. Add a `styles.css` file next to `App.jsx`, import it, and give the page a simple background and spacing.

You are ready to continue when you can explain which file owns the data, how another file receives it, and how to correct a named/default or path mismatch.

---

## Quick self-check

1. What does `export` make possible?
2. Why does a named import use braces?
3. Can the local name of a default import differ from the exported function name?
4. From which folder does `./data/workshops.js` resolve inside `src/App.jsx`?
5. What should you check first when the bundler reports that it cannot find an imported module?

**Answers:** An export makes a module value available to other modules. Braces select named exports, whose names must match or be renamed with `as`. Yes, but matching the component name usually improves readability. The path starts from the folder containing `App.jsx`, so it points to `src/data/workshops.js`. Check the relative path, exact file name, capitalization, and whether the file exists.

---

## Summary

- A module is a JavaScript file with its own scope and an explicit interface for sharing values.
- Named exports use their declared names and are imported inside braces.
- A module can have one default export, imported without braces.
- Relative paths are resolved from the file that contains the import.
- React apps commonly separate data, components, and app composition into focused files.
- Props carry values between components; exports and imports connect the files that define and use them.
- When an import fails, check its syntax, name, path, and capitalization.

You can now divide a small React feature into modules and follow how its values move from one file to another.

<hr>

<a href="012-spread-syntax-in-react.md"><img align="left" src="nav/previous-modules-spread.svg" alt="&#8592; Previous: Spread syntax in React"></a>
<a href="014-ternary-operator-in-react.md"><img align="right" src="nav/next-ternary-operator.svg" alt="Next: Ternary operator in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
