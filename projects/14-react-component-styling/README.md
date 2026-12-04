# React Component Styling

A workshop schedule for practicing how JSX class names connect React components to CSS. Select a session to change its card styling, and compare seat meters whose widths come from session data.

## Website

The live website URL will be added after manual deployment. The project source is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/14-react-component-styling).

## Run locally

From the ReactJS repository root, run:

~~~bash
cd projects/14-react-component-styling
npm install
npm run dev
~~~

Open the local address printed by Vite. To create and preview a production build, run:

~~~bash
npm run build
npm run preview
~~~

The project includes `npm run lint` for Oxlint. The production build targets ES2019 and does not generate source maps. Vercel rewrites page requests to `/index.html`, and Git-triggered deployments are disabled in `vercel.json`.

## Page text

- Header: React Component Styling
- Short header title: RCS
- Header link: Code
- Page eyebrow: React practice / 14
- Page heading: Style is part of the component.
- Introduction: Pick a workshop and watch its selected style change. Each seat meter reads its width from the session data.
- First session: Interface design, Visual hierarchy, Tuesday at 10:00 AM, Open, 14 of 20 seats filled
- Second session: Layout studio, Responsive layouts, Thursday at 2:30 PM, Filling soon, 18 of 20 seats filled
- Session buttons: Selected or Choose session
- Selection status: Selected workshop followed by the selected session title
- Footer sections: Find me online and Support my work
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: &copy; [current year] React Component Styling. All rights reserved.
- Developer credit: Developed by Ashish Ranjan

## React and CSS concepts

- `className` connects JSX elements to CSS classes.
- React state selects the active workshop and conditionally applies its card class.
- CSS Module classes style the cards, status labels, progress meter, responsive layout, hover state, and keyboard focus.
- An inline style sets each meter width from the session's seat count.
- The shared header, footer, page shell, and workshop schedule live in separate component folders.
