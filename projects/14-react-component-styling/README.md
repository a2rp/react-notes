# React Component Styling

A small interactive workshop schedule that demonstrates how React class names connect JSX to CSS. Choose a workshop to see the selected card update, and compare each session's filled-seat bar.

## Website

The live website will be added after manual deployment. The source code is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/14-react-component-styling).

## Run locally

From the ReactJS repository root, run:

~~~bash
cd projects/14-react-component-styling
npm install
npm run dev
~~~

Create and preview a production build with:

~~~bash
npm run build
npm run preview
~~~

Run the project lint check with `npm run lint`. The production build targets ES2019 and does not generate source maps.

## React concepts

- Use `className` in JSX to connect rendered elements to CSS rules.
- Choose a visual class from component state to show which workshop is selected.
- Use an inline style for the data-driven seat meter width.
- Keep hover, focus, and responsive rules in stylesheets.