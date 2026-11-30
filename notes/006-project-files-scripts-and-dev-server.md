# 006 - Project Files, Scripts, and the Development Server

> **Level:** Beginner to intermediate · **Stage:** Foundations · **Prerequisites:** Topics 003-005
>
> **Core idea:** A React project is a set of source files, configuration, dependencies, and commands that work together. Learn to inspect the project you have, run its documented development command, and distinguish local development from a production build.

## Learning objectives

By the end of this chapter, you should be able to:

- Find the project root and identify the files that control a React application's entry, dependencies, scripts, and configuration.
- Explain the roles of `package.json`, a lockfile, `node_modules`, `index.html`, and the React entry module.
- Use the package scripts already defined by a project instead of guessing commands from another starter.
- Start, observe, and stop a local development server, and know where to look when something fails.
- Explain the difference between installing dependencies, running a development server, building an application, and previewing a build.
- Use public assets, imported assets, and environment variables without exposing secrets in browser code.
- Describe why a local development server is not the production deployment environment.

---

## Prerequisites

Read topics 003-005 first. You should know the difference between React, React DOM, a framework, and a build tool, and you should have chosen or received a project setup. Topic 005 explains why many complete applications should start by evaluating a framework. This chapter uses a Vite-based client application as a concrete example, while pointing out where framework projects differ.

You need a terminal, a code editor, Git, and a supported Node.js installation for the selected project's toolchain. Check the framework or tool's current requirements when creating a real project. The files and script names in a starter can change between versions, so the project's own `README.md` and `package.json` are the final guide for that checkout.

---

## Theory notes

### A React app is more than its component files

The application source is only one part of a project. A working development setup usually coordinates:

1. **Source code**, including components, styles, tests, and application entry modules.
2. **A package manifest**, which describes package metadata, dependencies, and runnable scripts.
3. **A package lock**, which records a resolved dependency tree for repeatable installs with a compatible package manager.
4. **Development and build tools**, which transform source files, serve them locally, and prepare output for deployment.
5. **Configuration and environment**, which tune a tool or provide values for a particular environment.
6. **The host or framework runtime**, which ultimately serves or renders the application for users.

React itself does not require a particular folder layout, package manager, bundler, script name, or framework. Those conventions belong to the selected starter or framework. Learn to inspect the project rather than assuming every React app has the same shape.

### Find the project root before running commands

The **project root** is the directory whose project files and scripts you intend to use. In many repositories it contains `package.json` and a lockfile. A repository can also contain several independent apps, in which case each app may have its own package manifest.

Before running an install or script:

- Check the current directory in the terminal.
- Look for the relevant `package.json` and read its scripts.
- Read the project `README.md` for setup instructions, required environment values, and the expected package manager.
- In a monorepo, follow the workspace instructions. The root may define scripts that run one or more packages, and a child app may not be installed independently.

Running `npm run dev` from the wrong directory can produce a missing-script error or start a different app. A successful command is only useful if it belongs to the project you meant to run.

### A representative Vite project tree

This simplified tree shows common responsibilities. It is illustrative, not a required template. Frameworks and starter versions add, rename, or omit files.

~~~text
my-react-app/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── App.css
│   └── index.css
├── .gitignore
└── README.md
~~~

After dependencies are installed, `node_modules/` commonly appears. It is generated from the package manifest and lockfile, so it is normally ignored by Git and recreated on another machine. Some projects also have `tests/`, `e2e/`, `docs/`, `scripts/`, `server/`, or feature folders.

### The files you should recognize

#### `package.json`: project manifest and script menu

`package.json` describes a JavaScript project. Depending on the project, it can contain a name, version, package manager hint, scripts, dependencies, development dependencies, and other configuration.

~~~json
{
  "name": "my-react-app",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "...",
    "react-dom": "..."
  },
  "devDependencies": {
    "vite": "..."
  }
}
~~~

The version strings above are placeholders, not installable version recommendations. Do not copy them into a project. Use the versions and commands documented by the framework or starter you selected.

The `scripts` object gives names to project commands. `dev`, `build`, and `preview` are common Vite script names, but they are not universal React commands. A framework may use different names or provide additional scripts for type checking, linting, tests, code generation, or starting a production server. Read the existing values before changing or invoking them.

The package manifest may also distinguish:

- **`dependencies`**: packages the application needs as part of its runtime or framework integration.
- **`devDependencies`**: packages used for development or build tasks, such as a compiler, test runner, or linter. Whether a package belongs in one section can depend on the framework and deployment model.

Avoid editing package metadata by hand when a package manager command can make the intended change and update the lockfile together.

#### Lockfile: the resolved package graph

Common lockfile names include `package-lock.json`, `pnpm-lock.yaml`, and `yarn.lock`. The package manager uses the manifest and lockfile to resolve and install packages. The lockfile records exact resolved versions and related resolution data, helping teammates and automated builds install a consistent dependency graph.

Commit the lockfile for an application when the chosen package manager expects one. Use the same package manager and its documented install command across development and CI. Do not hand-edit the lockfile or casually delete it to "fix" an install; first understand the dependency or merge conflict that needs repair.

For npm projects with a committed `package-lock.json`:

- `npm install` installs or updates dependencies and may update the lockfile when the manifest changes.
- `npm ci` is designed for a clean, lockfile-based install, commonly used in continuous integration. It requires a lockfile, removes an existing `node_modules` directory, and fails instead of silently reconciling a lockfile that conflicts with `package.json`.

Use the command that matches the project's instructions. `npm ci` is not interchangeable with every package manager's install command, and it is not a command to run from an arbitrary parent directory.

#### `node_modules/`: installed packages

The package manager creates `node_modules/` from project dependency declarations. It can be large and machine-specific, so it is normally excluded by `.gitignore`. Do not copy a `node_modules` folder between operating systems or commit it as a substitute for a lockfile. Reinstall dependencies with the project's package manager when needed.

#### `index.html`: the browser document in a Vite app

In a basic Vite web app, the root `index.html` is part of the application entry. It supplies the HTML document and points to the JavaScript module that starts the app. Vite processes this HTML as part of development and build workflows. This is a Vite-specific detail; a framework can generate or serve its document through framework conventions instead.

An illustrative Vite entry document might look like this:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My React app</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
~~~

The root element is an ordinary DOM element that the React entry module will pass to React DOM. Do not create a second root on the same element. Topic 011 explains creating a root and rendering into it.

#### `src/main.jsx`: the client entry module

The entry module imports the application and any global styles, then starts the client-rendered React tree. A basic example is:

~~~jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The root element was not found in index.html.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
~~~

This illustrates the boundary between the browser document and the React application. Your template may use TypeScript, a different component filename, a router, a framework entry, or a generated setup. Do not replace its entry module with this example without understanding what the existing code configures.

#### `src/App.jsx` and the rest of `src/`

`App.jsx` is often the top-level application component in a small client-rendered starter. It can compose other components, but the name `App` has no special meaning to React. Component and folder organization is a project convention. As an application grows, a team may group files by feature, route, or responsibility rather than placing everything directly under `src/`.

Stylesheets can be imported from JavaScript modules or linked according to the toolchain's rules. A global stylesheet often contains resets, fonts, and design tokens. Component styles may live beside their components, use CSS Modules, or follow another chosen styling system. The build tool determines which syntax and asset paths it supports.

#### `public/` and source assets

Many web build tools offer a public directory for files that should be copied or served at a stable public path without being imported into JavaScript. A source asset imported from a module can instead be processed by the build tool, which may fingerprint or optimize it and return a URL.

Use the project's documentation to determine the exact path rules. Avoid assuming that `/logo.svg`, `./logo.svg`, and an imported asset resolve the same way in development, at the domain root, and when deployed below a path prefix. Do not put private files in a public directory: a browser can request publicly served files directly.

#### Configuration files

Tool configuration can be written in files such as `vite.config.js`, `vite.config.ts`, `tsconfig.json`, or framework-specific config files. A config may register plugins, set aliases, define a base path, or adjust build behavior. A starter may not need any custom config at first.

Change configuration to meet a concrete project need. Read the tool's current documentation, then restart the development server if a config change is not picked up automatically. Frameworks often wrap or own parts of the underlying build configuration, so follow their supported extension points.

#### `.gitignore` and environment files

`.gitignore` tells Git which generated or local-only paths to leave untracked. Typical examples include `node_modules/`, build output, local environment files, logs, and editor-specific files. Check the existing rules before adding broad ignore patterns that could hide source files.

Environment files such as `.env`, `.env.local`, or mode-specific variants can provide configuration to a tool. Their naming, loading order, and exposure rules vary. Keep personal values in ignored local files when the project provides that convention, and commit a safe example file such as `.env.example` only when it contains placeholders rather than secrets.

### Read the scripts instead of guessing

For npm, `npm run` lists the scripts defined by the current package. `npm run <name>` runs a script by its configured name. A script's actual command is the value in `package.json`; the script name alone does not tell you what it does.

These commands help confirm the local runtime and available scripts:

~~~sh
node --version
npm --version
npm run
~~~

Use the Node.js version required by the framework or build tool. A version that is too old can fail before the React code is reached; a different global package manager version can also affect installs. Projects may declare their expected Node version in documentation, a version file, or package metadata.

In a simple Vite client app, these scripts are common:

| Command | Typical purpose | What to verify |
| --- | --- | --- |
| `npm run dev` | Starts the development server | Which host and port it uses, and whether this is the correct package in a workspace |
| `npm run build` | Creates a production-oriented output | The output directory, warnings, and whether type checking or tests run separately |
| `npm run preview` | Serves a built Vite output locally for inspection | Build first; this is a local preview utility, not a production hosting service |

Other useful scripts might be named `test`, `lint`, `typecheck`, or `format`. They do nothing unless the project defines them. Read their commands and project documentation before relying on them.

Extra arguments can be passed through npm with `--`, for example `npm run test -- --watch`, but the receiving tool determines what those arguments mean. Do not assume the same extra flags apply to every script.

### Install dependencies once for the checkout

After cloning or checking out an existing project, install its dependencies using the package manager and instructions recorded for that repository. For a simple npm project this is often `npm install` during active dependency changes or `npm ci` when reproducing the committed npm lockfile. For pnpm or Yarn, use that project's corresponding command instead.

Before installing, confirm the project root and package manager. If an install fails:

1. Read the first meaningful error, not only the final summary line.
2. Confirm the installed Node.js and package-manager versions meet the project's requirements.
3. Check whether the manifest and lockfile changed together.
4. Check that the command ran in the intended package or workspace.
5. Use the repository's documented recovery steps instead of deleting files at random.

Dependency installation does not start the app. It prepares the packages required by the scripts.

### Start and use the development server

For a project whose `package.json` defines Vite's `dev` script, a typical workflow is:

~~~sh
npm install
npm run dev
~~~

After startup, the tool prints a local URL, often on `localhost`. Open the URL it prints instead of assuming a particular port. If the default port is occupied, the tool may offer another port, fail, or follow a project-specific setting. Use the displayed URL and read the terminal output.

The terminal process remains active while the server runs. Keep it open during development. Stop it with the terminal's interrupt command, usually `Ctrl+C`, when finished. Closing the browser tab does not stop the server.

The development server serves a fast feedback loop. When you edit source files, the tool can rebuild or reload affected modules. Vite supports Hot Module Replacement, and React integrations can provide React Fast Refresh behavior. The exact update and state preservation behavior depends on the integration and the kind of edit. A change to tool configuration or dependencies may require a server restart.

The development server is not the same thing as a React component. It is a tool process that serves files and coordinates transforms and updates so the browser can run the app.

### Use the terminal and browser together

When the page does not behave as expected, inspect both sides of the development loop:

- **Terminal:** startup errors, missing packages, failed transforms, port conflicts, and build-tool messages.
- **Browser console:** JavaScript exceptions, React warnings, and errors reported by browser APIs.
- **Network panel:** failed document, script, style, image, or data requests and their status codes.
- **Elements panel:** the DOM that the browser currently has, including whether the expected root element exists.

Fix the earliest error first. Later errors can be consequences of the first failed import or failed request. Refresh only after reading the messages; repeated refreshes do not repair a missing dependency or incorrect path.

### Build output and local preview

The development server runs source through development tooling. A production build runs the project's build script and creates output intended for deployment. A basic Vite project commonly writes that output to `dist/`, though configuration can change the directory and frameworks may create different artifacts.

~~~sh
npm run build
npm run preview
~~~

The preview command lets you inspect the built output locally when the starter defines it. It can expose differences hidden by the development server, such as missing files, incorrect asset paths, or build-time errors. Vite documents `vite preview` as a local preview tool, not a production server. Deploy the generated output or use the framework's documented production deployment process.

A successful build does not automatically deploy anything. Deployment also needs a hosting environment, correct base path and routing behavior, environment configuration, and any required server runtime. A static client build can be hosted on static infrastructure if the app and routes are configured for it. A server-rendered or full-stack framework may require a server or adapter instead.

### Environment variables are configuration, not a secret vault

Build tools can make selected environment values available to application code. In Vite, variables with the `VITE_` prefix are exposed to client-side code and become part of the browser-delivered application. Treat every such value as public. Do not put passwords, private API keys, database credentials, or signing secrets in a client environment variable.

Server-only secrets belong in a server environment that is never bundled to the browser. If the architecture has no server boundary, do not pretend a client-side variable can be kept secret. Use a backend or a provider's safe public-key design when a browser integration needs a public identifier.

Environment behavior is tool-specific. For Vite, `.env` files are loaded according to mode, and changing them requires restarting the dev server. Consult the selected framework's rules before relying on a prefix, mode, or file name. Keep local secret-bearing files out of Git and verify `.gitignore` covers them.

### Asset paths depend on how the asset enters the project

There are two common patterns:

1. **Import a source asset** from a component or module. The build tool can include it in the dependency graph, process it, and provide a deployment-aware URL.
2. **Place a public asset** in the tool's public directory and refer to it using that tool's public URL rules. It is generally copied or served as a file at a predictable path.

Use imports for assets that are part of the source module graph when the tool supports that approach. Use the public directory for files that need a stable path or are intentionally referenced directly. Check behavior with the actual production build, especially when deploying to a subdirectory. Case-sensitive production hosts can also reveal import casing mistakes that a local filesystem does not.

### Framework projects have different entry and runtime shapes

Do not force the Vite example onto a framework. A framework can own the document shell, route entry points, server/client boundaries, build output, and start command. It might not expose `index.html` or a hand-written `createRoot` call in application source. Its development command might start a server that performs both browser and server work.

The reliable method is the same across setups:

1. Read the framework's project README and official setup guide.
2. Inspect the package scripts and package manager lockfile.
3. Identify where the framework expects routes, components, styles, and assets.
4. Follow the documented development, build, test, and deployment workflows.
5. Learn framework-specific configuration before replacing or bypassing it.

---

## Example walkthrough: inspect and run a starter

Use this sequence when opening an unfamiliar React repository:

1. **Locate the app.** Find its `README.md` and `package.json`. In a monorepo, find the package that owns the app and read workspace instructions.
2. **Identify the toolchain.** Look at the scripts and dependencies. Names such as `vite`, `next`, or `react-router` are clues, but the script values and project docs are authoritative.
3. **Check the package manager.** Inspect the lockfile and any `packageManager` field. Use the matching tool and version expected by the project.
4. **Install packages.** Run the documented install command from the correct directory. Wait for completion and read warnings or errors.
5. **Start development.** Run the script the project documents. Open the exact local URL printed in the terminal.
6. **Trace the initial UI.** For a simple Vite app, follow `index.html` to its module script, then inspect `src/main.jsx`, `App.jsx`, and imported styles. For a framework app, trace the framework's route and layout entry points instead.
7. **Make one small edit.** Change visible text in a component, save, and observe the browser update. Check the terminal and console if it does not.
8. **Build the app.** Run the documented build script. Resolve errors rather than ignoring them because the development server happened to work.
9. **Preview when supported.** Use the project's preview script or framework deployment check to inspect the built output locally.
10. **Review Git status.** Ensure generated output, local environment files, and installed dependencies are ignored as intended. Commit source and lockfile changes when they are part of the project change.

This workflow teaches how the project actually works. It does not require memorizing a universal React folder tree.

---

## Common mistakes and useful corrections

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Running a command from the repository parent | The parent may have no script or may run a different package | `cd` to the app package described by the README, then inspect its scripts |
| Assuming every app has `npm run dev` | Script names are chosen by the starter or framework | Read `package.json` and use the documented name |
| Treating `npm install` as starting the app | It installs dependencies but does not run a server | Install first, then run the development script |
| Editing `package.json` but not the lockfile | Teammates and CI can resolve a different package tree | Use the package manager and include its lockfile update |
| Deleting a lockfile to silence an install error | It discards the resolved dependency graph and can introduce unrelated upgrades | Diagnose the mismatch or merge conflict and regenerate only with a deliberate package-manager operation |
| Committing `node_modules/` | It is generated, large, and platform-sensitive | Ignore it and commit the manifest and lockfile instead |
| Closing the terminal and expecting the dev server to keep running | The server process stops with its terminal session | Keep the process running or use the documented process manager for a separate need |
| Assuming the port is always 5173 | Ports can be configured or occupied | Open the URL printed by the running process |
| Treating `vite preview` as production hosting | It is intended for local inspection of a build | Deploy with the target host or framework's documented production setup |
| Putting a secret in a `VITE_` variable | Client-prefixed values are available to browser code | Keep secrets on a trusted server and expose only values that are safe to publish |
| Using a root-relative asset path on every host | A nested deployment can change the required base path | Follow the tool's base-path and asset guidance, then test the built site |
| Copying Vite files into a framework app | The framework may manage document, routes, rendering, and builds | Extend the framework through its documented conventions |
| Ignoring the first terminal or console error | Follow-on errors can obscure the actual cause | Fix the earliest actionable failure, then reload and reassess |
| Assuming a successful development run proves production readiness | Development and production builds can differ | Run the production build and test its output before deployment |

---

## Q&A review

### 1. Does React require a specific project folder structure?

No. React components can be arranged in many ways. The starter or framework establishes conventions for entry points, routes, assets, and configuration. Follow those conventions unless you have a reason to change them.

### 2. What is the difference between `package.json` and a lockfile?

The manifest declares package information, scripts, and dependency requirements. The lockfile records a resolved package tree for repeatable installation with the intended package manager.

### 3. Why should a project commit its lockfile?

It helps other contributors and automated builds install the same resolved dependency versions. Follow the chosen package manager's instructions for whether and how to commit its lockfile.

### 4. When should I use `npm install` and when `npm ci`?

Use the project's documented command. In npm projects, `npm install` is commonly used while changing dependencies and can update the lockfile. `npm ci` is useful for clean reproducible installs from a compatible committed lockfile, often in CI; it removes existing `node_modules` and fails if the lockfile and manifest disagree.

### 5. Does `npm run dev` always start a React development server?

No. It runs whatever command the current package defines under the `dev` script. Check `package.json`, particularly in a workspace or framework repository.

### 6. What does the development server do?

It runs the tool's local development workflow, which may serve files, transform modules, show errors, and coordinate browser updates. It is not the React component tree itself.

### 7. What is HMR?

Hot Module Replacement is a development-tool capability for updating changed modules in a running page without a full page reload in supported cases. The exact behavior depends on the tool, plugin, and type of change.

### 8. Why does the terminal need to stay open?

The development server is a running process. Its terminal session hosts that process. Stop it with the interrupt command when you are finished.

### 9. What if the port shown in a tutorial is different from mine?

Use the URL printed by your server. Tool versions, configuration, and port conflicts can change which port is used.

### 10. Is `node_modules` source code I should commit?

Usually no. It is generated by installing dependencies and can be recreated from the manifest and lockfile. The project may have unusual repository rules, so check its `.gitignore` and instructions.

### 11. Why does a browser page stay blank when the server says it started?

The server can start even if the app has a runtime error or failed asset request. Check the browser console, network requests, DOM root, and terminal output.

### 12. Is `index.html` always at the project root?

No. A basic Vite app uses a root `index.html` as part of its entry, but frameworks may generate or manage the document differently.

### 13. Does every React app need a `vite.config.js` file?

No. A project may use Vite without a custom config file, and a framework may own its build configuration. Add or edit config only when needed and use supported extension points.

### 14. Can I put an API key in `.env`?

Only if it is intended to be public and the tool exposes it safely for client use. Vite variables prefixed with `VITE_` are bundled for the client and must not contain secrets. Server credentials belong in a protected server environment.

### 15. Why must I restart after changing an environment file?

Many tools read environment files when the process starts. Vite requires a restart after changing `.env` values. Other tools may differ, so check their documentation.

### 16. What does `npm run build` do?

It executes the project's configured `build` script. In Vite that generally creates deployable static output; in another framework it can generate different artifacts or prepare a server application.

### 17. Does building the project deploy it?

No. A build creates output. Deployment publishes or runs that output in a hosting environment and may require route fallback, environment configuration, a server, or an adapter.

### 18. Why run a preview after a build?

A local preview can reveal issues that the development server does not show, including missing build assets and path mistakes. It is a check of the built output, not production hosting.

### 19. Should I use the Vite entry example in a Next.js or React Router framework project?

No. Use the framework's entry, route, and rendering conventions. The example is for understanding a simple client-rendered Vite app.

### 20. What should I do when a package script is missing?

Confirm the current directory and package, inspect `package.json`, and read the project instructions. Do not invent a script command from another starter.

### 21. Why might a build fail while development appears fine?

The production build can expose missing imports, invalid asset paths, type or lint errors if included, unsupported syntax, or configuration differences. Treat the build as a separate verification step.

### 22. What should I check before pushing project changes?

Review `git status`, confirm the intended source and lockfile changes are included, and ensure secrets, `node_modules`, and generated output are not accidentally staged.

---

## Practice task

Inspect a React project that you have permission to work in. Do not change its architecture for this exercise.

1. Write down its project root, package manager, lockfile, framework or build tool, and available scripts.
2. Trace how the browser or framework reaches the first rendered React component.
3. Install dependencies with the documented command and start the development workflow.
4. Change a visible label in a component and confirm the expected browser update.
5. Use the console or terminal to identify one intentional error, then undo it and confirm the app works again.
6. Run the documented production build and, if provided, preview the build.
7. List which files are source, which are generated, and which local configuration files must not be committed.

You have completed the exercise when you can explain the command-to-browser path without assuming that every React project uses the same files.

---

## Related topics

- [003 - React, React DOM, and the framework ecosystem](003-react-react-dom-and-frameworks.md)
- [004 - JavaScript and browser prerequisites](004-javascript-and-browser-prerequisites.md)
- [005 - Choose a React project setup](005-choose-a-react-project-setup.md)
- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [011 - Create a root and render a React application](011-create-a-root-and-render-an-application.md)
- [012 - Strict Mode and development checks](012-strict-mode-and-development-checks.md)
- [088 - Organizing components, features, and application code](088-organizing-react-applications.md)
- [114 - Production builds, configuration, and deployment](114-production-builds-and-deployment.md)

---

## Official references

- [React: Build a React app from scratch](https://react.dev/learn/build-a-react-app-from-scratch)
- [Vite: Getting Started](https://vite.dev/guide/)
- [Vite: Build for Production](https://vite.dev/guide/build)
- [Vite: Deploying a Static Site](https://vite.dev/guide/static-deploy.html)
- [Vite: Env Variables and Modes](https://vite.dev/guide/env-and-mode)
- [Vite: Asset Handling](https://vite.dev/guide/assets)
- [npm: `package.json` and dependencies](https://docs.npmjs.com/specifying-dependencies-and-devdependencies-in-a-package-json-file/)
- [npm: Using package scripts](https://docs.npmjs.com/using-npm/scripts.html)
- [npm CLI: `npm install`](https://docs.npmjs.com/cli/install/)
- [npm CLI: `npm ci`](https://docs.npmjs.com/cli/commands/npm-ci/)

---
