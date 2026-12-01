# 002 - Set Up a React Development Environment

**Level:** Beginner
**Course section:** Getting started
**Prerequisites:** Basic terminal use and familiarity with a web browser
**Core idea:** Node.js runs JavaScript tools on your computer, npm installs and runs project tools, and Vite gives a React project a local development server and a production build command.

<table style="width: 100%; table-layout: fixed;">
  <colgroup>
    <col style="width: 50%;">
    <col style="width: 50%;">
  </colgroup>
  <tbody>
    <tr>
      <td style="width: 50%;"><strong><a href="001-react-introduction-and-first-app.md">← Previous: React introduction</a></strong></td>
      <td style="width: 50%; text-align: right;"><strong><a href="../README.md#start-here">More chapters →</a></strong></td>
    </tr>
  </tbody>
</table>

This chapter walks through a complete local setup. You will check the tools already installed, create a JavaScript React project, start it in a browser, identify the files you will edit, and practice the commands you will use during development.

The steps use JavaScript and the Vite React template. You do not need TypeScript, a global Vite installation, or a separate development server for this learning project.

---

## What you will learn

After completing this chapter, you should be able to:

- Explain what Node.js, npm, and Vite each do.
- Check that Node.js and npm are available in a terminal.
- Create a React project with a JavaScript template.
- Install project packages and start the local development server.
- Find the files that start the app and describe its first screen.
- Stop the server and start it again.
- Build and preview a production version of the project.
- Diagnose common setup problems using the terminal and browser.

---

## The tools in plain language

A React page runs in the browser, but the tools that prepare and serve your project run on your computer. These tools have different jobs.

### Node.js

Node.js is a JavaScript runtime for running JavaScript outside the browser. Project tools such as Vite use it. Installing Node.js also normally installs npm.

### npm

npm is the package manager included with Node.js. It can download the packages listed by a project, record exact package versions, and run named commands from the project.

For example, `npm install` installs the project's packages, while `npm run dev` runs the development command defined by that project.

### Vite

Vite is the build tool used in this chapter. While you work, it runs a local development server and updates the browser when you save many kinds of changes. It also provides a command to prepare optimized files for deployment.

Vite is not React. React provides the user interface library. Vite prepares and serves the project during development and builds its files for production.

### How the pieces work together

1. You edit JavaScript, JSX, and CSS files in your project.
2. Vite serves the project on your own computer.
3. Your browser opens the local address printed in the terminal.
4. React runs in the browser and displays the interface.
5. npm can ask Vite to create a production build when you are ready.

The local development server is for building and checking the app. It is not the same thing as publishing the app on the internet.

---

## Check Node.js and npm

Open a terminal. On Windows, you can use PowerShell, Windows Terminal, or the terminal built into your code editor.

Run:

~~~bash
node --version
npm --version
~~~

Each command should print a version number. The values do not need to match an example in a tutorial. Vite requires a supported Node.js version, and that minimum can change between Vite releases. If your version is too old, install a currently supported Node.js LTS release and open a new terminal before trying again.

If Windows says that `node` or `npm` is not recognized, Node.js may not be installed or the terminal may not have refreshed its environment. Install Node.js, close and reopen the terminal, then run both checks again.

You need a code editor and a modern browser too. Keep the terminal available because it shows startup information and build errors while you work.

---

## Create a JavaScript React project

Choose a folder where you keep practice projects. In the terminal, move to that folder before creating the app. The example creates a new folder named `react-practice`.

~~~bash
npm create vite@latest react-practice -- --template react
~~~

The `create` command downloads and runs the project generator. The extra `--` passes the template option through to that generator. The `react` template creates a JavaScript project. A template ending in `-ts` is for TypeScript and is not used in these notes.

The generator may ask whether it can install the create tool. Confirm the prompt to continue. If it offers to install the project packages and start the server for you, you can accept. To follow each step yourself, decline that shortcut and run the commands below.

Move into the new folder and install its dependencies:

~~~bash
cd react-practice
npm install
~~~

`npm install` reads the project's package files and downloads the required packages into `node_modules`. Run it from the project folder, where `package.json` is located. You normally run it once after creating the project and again when the dependencies have changed or when you clone the project onto a new computer.

Start the development server:

~~~bash
npm run dev
~~~

The terminal prints a local address, commonly `http://localhost:5173/`. Open the exact address printed by your terminal. Leave the terminal running while you use the app. The server is local to your computer, so another person cannot visit it unless you deliberately configure network access.

---

## Make one change and see it in the browser

Open the project folder in your editor. Find `src/App.jsx` and replace its contents with this small screen:

~~~jsx
function App() {
  const learnerName = 'Maya';

  return (
    <main>
      <p>React practice</p>
      <h1>Welcome, {learnerName}</h1>
      <p>Your local development setup is working.</p>
    </main>
  );
}

export default App;
~~~

Save the file and look at the browser. Vite should update the page without asking you to rebuild it manually. Change `Maya` to your name and save again. This quick edit confirms that the browser is showing the project you are working on.

If the browser does not change, first check that the file was saved. Then look at the terminal and browser console for errors. A JSX syntax error can prevent the page from rendering until you correct it.

---

## Understand the starter project

The generated project may contain extra files for styling, linting, or sample images. The important files usually include these:

~~~text
react-practice/
|-- index.html
|-- package.json
|-- package-lock.json
|-- node_modules/
|-- public/
|-- src/
|   |-- App.jsx
|   |-- main.jsx
|   |-- index.css
|   `-- assets/
`-- vite.config.js
~~~

The exact template can change, so treat this as a map of common files rather than a required file list.

### `index.html`

This is the browser page Vite serves. It includes a root element and loads the JavaScript entry file. In a Vite app, `index.html` lives at the project root.

### `src/main.jsx`

This is the JavaScript entry point. It finds the root element in `index.html`, asks React to render the app there, and may import global CSS.

### `src/App.jsx`

This contains the top-level `App` component. It describes the page content. As the project grows, you can split reusable interface pieces into additional components.

### CSS files

The template may include `src/index.css`, `src/App.css`, or both. These files hold the styles imported by the app. Keep the imports and file names consistent if you rename or remove a CSS file.

### `package.json`

This file records project metadata, installed dependencies, and commands. A Vite project commonly has scripts similar to these:

~~~json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
~~~

`npm run dev` works because `package.json` defines a `dev` script. You can see the commands available in your own project by running `npm run` without a script name.

### `package-lock.json`

npm creates this file to record the package versions used by the project. Keep it with your project so installations are more consistent across computers. Do not edit it by hand.

### `node_modules/`

This folder contains downloaded packages. It can be large and is recreated with `npm install`, so it normally stays out of version control. The generated project includes ignore rules for it.

---

## Everyday project commands

Run commands from the project folder, the folder containing `package.json`.

| Command | What it does | When to use it |
| --- | --- | --- |
| `npm install` | Installs the dependencies recorded for the project. | After creating or cloning a project, or after dependencies change. |
| `npm run dev` | Starts the local development server. | While editing and testing the app. |
| `npm run build` | Creates a production build, often in `dist/`. | To check that the app can be prepared for deployment. |
| `npm run preview` | Serves the production build locally. | After building, to inspect the built result. |
| `npm run` | Lists the scripts available in `package.json`. | When you need to see which commands the project supports. |

To stop a running development server, select its terminal and press `Ctrl+C`. Close the browser tab whenever you like. Start the server again with `npm run dev` when you return to the project.

To check a production build locally, run these commands in order:

~~~bash
npm run build
npm run preview
~~~

The preview command expects a recent build. If you edit the app after building, run the build command again before previewing the new result.

---

## A simple development routine

Use the same routine for small practice changes:

1. Open a terminal in the project folder.
2. Run `npm run dev`.
3. Open the local address printed by Vite.
4. Edit one file and save it.
5. Check the browser and terminal for the result.
6. Fix any error before adding another change.
7. Run `npm run build` when you want to check the production build.
8. Press `Ctrl+C` in the terminal when you are done.

Keep the terminal where the server is running open. If you need to enter another command, open a second terminal instead of stopping the server by accident.

---

## Common setup problems

### The terminal cannot find `node` or `npm`

Install Node.js, then close and reopen the terminal. If the command still cannot be found, restart the code editor so it picks up the updated system path.

### Vite reports that the Node.js version is unsupported

Run `node --version` and compare it with the minimum required by the installed Vite version. Install a supported Node.js release, reopen the terminal, and retry the command.

### The browser says the site cannot be reached

Check that `npm run dev` is still running. Use the address printed in that terminal. If the port is already in use, Vite may offer another port. Open the new address it prints.

You can also choose a different port with:

~~~bash
npm run dev -- --port 5174
~~~

### npm says it cannot find `package.json`

The terminal is probably in the wrong folder. Use `cd react-practice` or change to the folder that contains the project's `package.json`, then retry.

### npm says a script is missing

Run `npm run` to list available scripts. Check that you are in the correct project and that its `package.json` contains the script name you tried to run.

### A package or module cannot be found

Run `npm install` in the project folder. If the error remains, read the first error line in the terminal and check the import path in the file named by the error.

### The page is blank after editing JSX

Look for a missing bracket, quote, closing tag, or parenthesis. The terminal and browser console usually identify the file and line where parsing failed. Fix the first reported error, save the file, and check again.

---

## Practice

Use the app you created in this chapter:

1. Change the heading and supporting text to describe a project you would like to build.
2. Add a second paragraph inside `main` and confirm it appears in the browser.
3. Stop the server with `Ctrl+C`, then start it again.
4. Run `npm run build` and confirm the build completes.
5. Run `npm run preview` and open the address it prints.
6. Stop the preview server with `Ctrl+C`.

Try to explain which command installs packages, which command starts the development server, and which command creates the production files. If you can explain those differences and run the app again without help, your local setup is ready for future React lessons.

---

## Quick self-check

Answer these in your own words:

1. What job does Node.js do in this project?
2. What does npm install do, and which file tells npm what the project needs?
3. What is Vite responsible for while you are developing?
4. Which file contains the first screen component?
5. What should remain running while you test the app in the browser?
6. How do you stop the local server?
7. What is the difference between `npm run dev` and `npm run build`?
8. Why is `node_modules/` normally not committed?

---

## Summary

- Node.js runs JavaScript tools on your computer.
- npm installs packages and runs project scripts.
- Vite serves the app during development and builds it for production.
- The React JavaScript template creates a project that uses JavaScript, not TypeScript.
- `npm install` installs packages, `npm run dev` starts local development, and `npm run build` prepares production files.
- The terminal runs the server and reports errors, while the browser displays the app.
- The project folder and its `package.json` determine which scripts and dependencies belong to the app.

With the environment ready, the next lessons can focus on building and connecting React components instead of setting up tools.

<table style="width: 100%; table-layout: fixed;">
  <colgroup>
    <col style="width: 50%;">
    <col style="width: 50%;">
  </colgroup>
  <tbody>
    <tr>
      <td style="width: 50%;"><strong><a href="001-react-introduction-and-first-app.md">← Previous: React introduction</a></strong></td>
      <td style="width: 50%; text-align: right;"><strong><a href="../README.md#start-here">More chapters →</a></strong></td>
    </tr>
  </tbody>
</table>
