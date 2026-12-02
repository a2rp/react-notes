# 01 - Personal Profile Card

Build a simple, responsive profile page with React. The page introduces one person through an avatar, name, role, short bio, skills, and useful links.

This project gives you a small first feature to build while you learn how a React app starts, how a component returns JSX, and how JSX values become visible in the browser.

## Project goal

Replace the starter screen with one clear profile card. Keep the first version focused on presenting information. It does not need an API, routing, or interactive state.

The finished page should include:

- A person's name and role.
- A short introduction and location.
- An avatar with meaningful alternative text.
- A small list of skills or interests.
- Working links to relevant profiles or contact details.
- A layout that remains readable on a phone and a desktop.

Use sample details or your own details. Do not publish private contact information unless you intend to share it.

## What you will practice

- Trace how `index.html`, `src/main.jsx`, and `src/App.jsx` connect.
- Write a function component and return its UI.
- Use JSX to combine headings, text, images, and links.
- Insert JavaScript values into JSX with braces.
- Set common JSX attributes such as `className`, `src`, `alt`, and `href`.
- Group sibling elements with a React Fragment when needed.
- Use semantic HTML and CSS to create a responsive layout.

## Requirements

- Node.js and npm installed on your computer.
- Basic familiarity with JavaScript, HTML, and CSS.
- A terminal and a code editor.

## Run the project

Open a terminal in this folder and install the dependencies:

```powershell
npm.cmd install
```

Start the development server:

```powershell
npm.cmd run dev
```

Open the local address printed in the terminal. Keep the server running while you work. When you save a file, Vite refreshes the page so you can check your changes. Press `Ctrl+C` in the terminal to stop the server.

If your terminal accepts `npm` directly, you can use `npm` instead of `npm.cmd` in these commands.

## Project files

```text
index.html              Browser page and mount element
src/
  main.jsx              Connects React to the browser page
  App.jsx               Main profile page component
  App.css               Styles for the profile page
  index.css             Page-wide styles and defaults
  assets/               Images and other imported assets
vite.config.js          Vite development and build settings
```

Start with `src/main.jsx` to see where React renders the app. Build the profile in `src/App.jsx`, add component-specific styling in `src/App.css`, and use `src/index.css` for page-wide defaults.

## Build it step by step

1. Run the starter app and identify the browser mount element in `index.html`.
2. Follow the imports in `src/main.jsx` to find the `App` component.
3. Remove the starter screen and create a meaningful page heading.
4. Add the avatar, name, role, bio, location, skills, and links.
5. Give the image useful `alt` text. Use link text that explains where each link goes.
6. Style the content as a profile card. Start with a narrow screen, then add wider-screen layout rules if they improve the page.
7. Resize the browser and use the keyboard to check the finished page.

Keep each step small. Save the file and confirm the result before adding the next part.

## Check your work

- The browser shows the profile instead of the Vite starter content.
- The page has one clear main heading and a sensible reading order.
- The avatar loads and has appropriate alternative text.
- Each link opens the intended destination.
- You can reach links by keyboard and see which one has focus.
- Text and controls remain readable at a narrow screen width.
- The browser console has no errors.

Run the project checks from this folder:

```powershell
npm.cmd run lint
npm.cmd run build
```

The build command should finish successfully and create production files in `dist/`.

## Practice ideas

- Change the profile details and avatar without changing the layout.
- Add one more skill or interest using another list item.
- Try a different card alignment or color palette.
- Make the links look like buttons while keeping them as links.
- Temporarily remove the image or a link and decide what fallback would keep the page understandable.

## Completion checklist

- [ ] The starter screen has been replaced with the profile page.
- [ ] The page includes all of the required profile details.
- [ ] JSX attributes and JavaScript expressions are used correctly.
- [ ] The layout works on a phone and a desktop.
- [ ] Images and links have been checked for accessibility and usability.
- [ ] Lint and production build both pass.

## Next project

After this page works, continue with **02 - Recipe Card Gallery**. That project builds on this start by creating reusable components and passing data through props.
