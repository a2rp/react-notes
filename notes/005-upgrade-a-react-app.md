# 005 - Upgrade React to Version 19

**Course section:** Working with React projects<br>
**Prerequisites:** A JavaScript React app that uses npm and a basic understanding of its `package.json` and entry file.<br>
**Core idea:** Upgrade `react` and `react-dom` together, move client-rendered apps to `createRoot`, and verify the project before treating the upgrade as complete.<br>

<hr>

<a href="004-render-html-with-react.md"><img align="left" src="nav/previous-render-html.svg" alt="&#8592; Previous: Render HTML with React"></a>
<a href="006-javascript-patterns-for-react.md"><img align="right" src="nav/next-javascript-patterns.svg" alt="Next: JavaScript patterns used in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

An upgrade changes the packages that build and run your app. A major version can also remove old APIs, so installing packages is only one part of the work. This chapter shows a careful React 19 upgrade path, including how to recognize the old rendering API, choose compatible package versions, and check that the app still works.

The examples use npm because the earlier setup chapters use it. If your project has a `yarn.lock` or `pnpm-lock.yaml` instead of `package-lock.json`, keep using that project's package manager and its equivalent commands.

---

## What you will learn

After completing this chapter, you should be able to:

- Check the installed versions of `react` and `react-dom`.
- Explain why the two packages should be upgraded together.
- Upgrade through React 18.3 before moving an older React 18 app to React 19.
- Replace `ReactDOM.render` with the `createRoot` API in a client-rendered app.
- Recognize the JSX transform and dependency compatibility checks required by an upgrade.
- Verify the package tree, development app, and production build.

---

## Know what an upgrade changes

A React app normally has two related packages:

| Package | Job |
| --- | --- |
| `react` | Components, Hooks, and core React behavior. |
| `react-dom` | Connects React to the browser DOM. |

Keep these packages on the same major version. The app can behave unpredictably or produce dependency errors if one is upgraded while the other remains on an incompatible major.

`package.json` records the version ranges your project requests. The lockfile, such as `package-lock.json`, records the resolved package tree used by npm. Installing React updates these files. Keep both changes together so another install can reproduce the same dependency tree.

An upgrade can also affect libraries that work with React, such as a router, component library, or test utilities. Those packages declare which React versions they support. Check compatibility before forcing npm to install a combination that it warns about.

---

## Check the project before changing it

Open a terminal in the folder that contains the app's `package.json`. Check the installed React packages:

~~~bash
npm ls react react-dom
~~~

This shows the versions npm has installed and may reveal duplicate or missing packages. Also look at the dependency entries in `package.json` and identify the lockfile used by the project.

Before upgrading, save or commit your current work. That gives you a clear point to compare against and a way to restore the app if a migration needs more work. If the app has a test command, run it before changing dependencies so you know whether a failure is new.

---

## Upgrade an older React 18 app in stages

If your app is on React 18.2 or an earlier React 18 release, first move both packages to 18.3:

~~~bash
npm install react@18.3 react-dom@18.3
~~~

React 18.3 keeps the 18.2 behavior while adding warnings for changes that matter when moving to React 19. Start the app, run its existing checks, and address the warnings you see before continuing. The intermediate step makes it easier to connect a warning to the old code that caused it.

If the app is older than React 18, plan for the React 18 migration as well. Move through the supported upgrade steps, check the app on 18.3, and fix the changes you encounter before starting the React 19 upgrade.

Once the app works on 18.3, do not install React 19 yet if it still uses `ReactDOM.render`. First replace that API as shown below and verify the app on 18.3. If the entry file already uses `createRoot`, you can go straight to the React 19 package step after this migration section.

---

## Replace the legacy client render API

Older client-rendered apps may start with `ReactDOM.render`:

~~~jsx
import ReactDOM from 'react-dom';
import App from './App.jsx';

ReactDOM.render(<App />, document.getElementById('root'));
~~~

That API was deprecated in React 18 and removed in React 19. In React 18 it also kept an app in the older rendering mode. Use `createRoot` from `react-dom/client` for a client-rendered app:

~~~jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The app container with id="root" was not found in index.html.');
}

const root = createRoot(container);
root.render(<App />);
~~~

The browser container must exist in `index.html`, and its ID must match the value in `getElementById`. Create the root once in the entry file, then render the top-level component into it. Chapter 004 explains this connection in detail.

If your entry file already imports `createRoot` and calls `root.render`, the app already uses the modern client root API. Do not add a second root just because you upgraded the packages.

---

## Install React 19

After the app runs on React 18.3 with a compatible entry API, update both React packages together:

~~~bash
npm install react@19 react-dom@19
~~~

Using the explicit `@19` major selects a React 19 release and avoids an unplanned jump to a future major if you run the command later. The W3Schools page uses `@latest`, which installs whichever release is tagged latest at the time. For a planned major upgrade, name the intended major and keep `react` and `react-dom` together.

If the project already uses React 19, skip this install step. Continue with the transform, dependency, and app checks below.

---

## Check the JSX transform and libraries

React 19 requires the modern JSX transform. Current Vite React projects use it through their build tooling, so a standard project created in the earlier setup chapter should already be configured. If the browser or terminal reports an outdated JSX transform, inspect the project's build setup and update its React plugin or compiler configuration. Installing React alone does not change an old custom transform configuration.

Then inspect package manager output for peer dependency warnings. A component library may not yet support the React major you selected. Find the package named in the warning and check for a compatible release. Avoid `--force` or `--legacy-peer-deps` as a way to hide the warning; those flags can install a combination the library does not support.

Server-rendered apps are a separate case. If the server already generated HTML for React, do not replace `hydrateRoot` with `createRoot`, since that would discard the server markup. Older apps using `ReactDOM.hydrate` need a separate migration to `hydrateRoot` from `react-dom/client`. Follow the instructions for the framework or server setup that produced the HTML.

---

## Verify the upgrade

After installing and updating the entry file, check that npm resolved compatible packages:

~~~bash
npm ls react react-dom
~~~

Start the local app and open it in a browser:

~~~bash
npm run dev
~~~

Check the important screens and actions, not only whether the home page appears. Look for runtime errors in the browser console and warnings in the terminal. Then run the project's production build:

~~~bash
npm run build
~~~

The Vite starter provides this build script. Other projects may use a different script name. Run `npm run` to list the scripts configured in a project's `package.json`, and run its existing tests or checks if it has them. Review the changed `package.json` and lockfile before committing the upgrade.

---

## Fix common upgrade problems

### npm reports an incompatible peer dependency

One of the app's libraries may not support the selected React major. Check the package named in the error and install a compatible release of that library, or wait to upgrade React until the dependency supports it. Do not suppress the warning without understanding the mismatch.

### `ReactDOM.render` is missing

The app still imports or calls the removed API. Search the project for `ReactDOM.render` or `from 'react-dom'` and move the client entry point to `createRoot` from `react-dom/client`. A server-rendered app needs `hydrateRoot` instead.

### The app reports an outdated JSX transform

The build tool is using an old JSX compiler setting. Update the project's React build plugin or transform configuration, then rebuild. Changing the React package versions does not automatically rewrite every custom build configuration.

### npm shows more than one React version

Run `npm ls react react-dom` and identify which dependency brings in the extra version. Check whether that dependency has a newer compatible release. Do not assume the app is correct just because npm finished installing.

### The app builds but a feature behaves differently

A successful build only confirms that the project compiled. Recheck the affected user flows in the browser, inspect console warnings, and read the migration notes for the exact API used by that feature. Upgrade one issue at a time and rerun the same check after fixing it.

---

## Practice

Use a separate React practice project, not this notes repository:

1. Run `npm ls react react-dom` and write down both installed versions.
2. If the app is on React 18.2 or earlier, move it to React 18.3 and resolve the warnings there. If it is older than React 18, complete the intermediate React 18 migration too.
3. While the app is still on React 18.3, replace any `ReactDOM.render` call with `createRoot` and verify the app.
4. Install `react@19` and `react-dom@19` together. Review the package and lockfile changes.
5. Run the app, test one main interaction, inspect the browser console, and create a production build.

The upgrade is ready when the React packages are on a compatible version, the correct root API is used for the app's rendering mode, the main screen and its interactions work, and the build completes without unresolved upgrade warnings.

---

## Quick self-check

1. Why should `react` and `react-dom` be upgraded together?
2. What release can help find React 19 migration warnings before upgrading from React 18.2?
3. Which browser API replaces `ReactDOM.render` for a client-rendered React 19 app?
4. Should an app with server-generated React HTML use `createRoot`?
5. Why is `npm run build` not a complete substitute for checking the app in a browser?

**Answers:** They are paired packages with related version compatibility. React 18.3 adds warnings that help prepare for React 19. `createRoot` from `react-dom/client` replaces `ReactDOM.render` for client rendering. No. Server-generated React HTML should be attached with `hydrateRoot` using the server or framework setup. A build checks compilation but not whether user interactions and runtime behavior still work.

---

## Summary

- Check your installed package versions and save your existing work before an upgrade.
- Keep `react` and `react-dom` on the same major version.
- For React 18 apps, use 18.3 to surface migration warnings before moving to 19.
- Use `createRoot` for client-rendered apps; `ReactDOM.render` was removed in React 19.
- React 19 requires the modern JSX transform, and dependent libraries must support the chosen React version.
- Test the browser behavior and production build, then review the package and lockfile changes.
- Use `hydrateRoot` for server-generated React markup instead of replacing it with a client root.

---

You can now update a React project with a staged process and verify each change. Next, review the JavaScript patterns used throughout modern React code.

<hr>

<a href="004-render-html-with-react.md"><img align="left" src="nav/previous-render-html.svg" alt="&#8592; Previous: Render HTML with React"></a>
<a href="006-javascript-patterns-for-react.md"><img align="right" src="nav/next-javascript-patterns.svg" alt="Next: JavaScript patterns used in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
