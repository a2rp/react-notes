# React Introduction and First App

A small React learning project for the first chapter of the ReactJS notes. It uses the Vite starter interface to practice how a React application starts, renders a component, responds to an event, and updates the screen.

## What the app currently does

- Displays the React and Vite logos with the supplied hero artwork.
- Shows a counter button that updates its value with React state.
- Links to the React and Vite documentation and community pages.
- Uses responsive CSS so the starter interface adapts to narrower screens.

This is the chapter's learning scaffold, not a finished product website.

## Concepts in this project

- JSX and function components
- React state with `useState`
- Click event handling
- Importing images, SVGs, and styles into a component
- Vite development server and hot module replacement
- ESLint checks and production builds

## Technology

- React 19
- Vite 8
- JavaScript with ES modules
- CSS

## Run locally

Install a current Node.js release with npm, then run these commands from this project directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal. Vite refreshes the page as you edit and save the source files.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run lint` | Check the project with ESLint. |
| `npm run build` | Create an optimized production build in `dist/`. |
| `npm run preview` | Serve the production build locally for review. |

## Project structure

```text
openbench-react-intro/
├── public/                 Static files served as-is
├── src/
│   ├── assets/             Images and SVG assets used by the app
│   ├── App.jsx             Main React interface and counter state
│   ├── App.css             Interface styles
│   ├── index.css            Global styles and responsive rules
│   └── main.jsx             React application entry point
├── index.html               Browser document entry point
├── eslint.config.js         ESLint configuration
├── vite.config.js            Vite and production build settings
└── package.json              Scripts and dependencies
```

## Production build

Run `npm run build` to create the deployable files in `dist/`. The Vite configuration targets ES2019 and disables production source maps.

## Learning resources

- [React documentation](https://react.dev/learn)
- [Vite guide](https://vite.dev/guide/)
