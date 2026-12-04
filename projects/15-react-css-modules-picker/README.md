# React CSS Modules Picker

An interactive workshop session picker that demonstrates how CSS Modules keep component class names local. Select an available session to see its selected style, and compare it with a full session that cannot be chosen.

## Website

The live website URL will be added after manual deployment. The project source is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/15-react-css-modules-picker).

## Run locally

From the ReactJS repository root, run:

~~~bash
cd projects/15-react-css-modules-picker
npm install
npm run dev
~~~

Open the local address printed by Vite. To build and preview the production version, run:

~~~bash
npm run build
npm run preview
~~~

The project includes `npm run lint` for Oxlint. The production build targets ES2019 and does not generate source maps. Vercel rewrites page requests to `/index.html`, and Git-triggered deployments are disabled in `vercel.json`.

## Page text

- Header: React CSS Modules Picker
- Short header title: RCMP
- Header link: Code
- Page eyebrow: React practice / 15
- Page heading: Choose a session. Keep styles local.
- Introduction: Select an open workshop to see its component-local style. Each card uses mapped classes from its own CSS Module.
- Module mark: .m and CSS Modules
- Session one: Accessible forms, Tuesday, 6 seats remaining, Seats open
- Session two: Testing React interfaces, Thursday, 2 seats remaining, Almost full
- Session three: Planning a page flow, Saturday, no seats remaining, Full
- Session buttons: Selected, Choose session, or Unavailable
- Selection status: Selected session followed by the selected session title
- Footer sections: Find me online and Support my work
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: &copy; [current year] React CSS Modules Picker. All rights reserved.
- Developer credit: Developed by Ashish Ranjan

## React and CSS concepts

- A `.module.css` import provides a mapping from local selectors to generated browser class names.
- `className` uses values from the imported mapping, including combinations of a base class and a selected class.
- React state controls the selected card. Availability data controls badge and disabled button classes.
- Component-local classes stay in the session picker module. Page-wide defaults stay in `src/index.css`.
- CSS Modules reduce accidental class name collisions, but bare element selectors remain global.
