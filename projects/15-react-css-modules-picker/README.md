# React CSS Modules Picker

An interactive workshop session picker that demonstrates how CSS Modules keep component class names local. Select an available session to see its selected style, and compare it with a full session that cannot be chosen.

## Website

The live website URL will be added after manual deployment. Source code: [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/15-react-css-modules-picker).

## Run locally

From the ReactJS repository root:

~~~bash
cd projects/15-react-css-modules-picker
npm install
npm run dev
~~~

Build and preview the production version with `npm run build` and `npm run preview`. The production build targets ES2019 and does not generate source maps.

## React concepts

- Import local CSS class mappings from `.module.css` files.
- Combine mapped classes to represent selection and availability states.
- Keep shared page defaults in the global stylesheet and component styling in its own module.
