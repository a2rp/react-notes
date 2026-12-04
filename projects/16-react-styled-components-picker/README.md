# React Styled Components Picker

A responsive workspace mood picker that demonstrates CSS-in-JS with `styled-components`. Choosing a mood updates the selected option and its live preview through transient component props.

## Website

The live website URL will be added after manual deployment. The project source is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/16-react-styled-components-picker).

## Run locally

From the ReactJS repository root, run:

~~~bash
cd projects/16-react-styled-components-picker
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

- Header: React Styled Components Picker
- Short header title on small screens: RSCP
- Header link: GitHub icon with Code
- Page eyebrow: OpenBench / Workspace modes
- Lesson badge: Styled in JavaScript
- Page heading: Set the mood. Shape the workspace.
- Introduction: Choose a workspace mood and see its styles update with the selected option. Each card is a styled component reading transient props.
- Options heading: 01 / Choose a mood
- Options count: 03 PALETTES
- Mood one: Deep Focus - A quiet palette for one important task.
- Mood one note: One thing at a time.
- Mood two: Studio Time - Warm energy for making and exploring.
- Mood two note: Make room for good ideas.
- Mood three: Team Flow - Clear contrast for planning together.
- Mood three note: Progress, shared clearly.
- Mood card action: Selected or Choose mood
- Selection status: Selected mood followed by its name and note
- Preview label: Live preview
- Preview workspace label: OPENBENCH / TODAY
- Preview heading: A little more room to think.
- Preview description by mood: Find a steady rhythm for the work that matters; Let ideas take shape in a bright, open space; Keep shared plans visible and easy to follow.
- Example tasks for Deep Focus: Plan one important task, Silence the extra noise, Take a short reset.
- Example tasks for Studio Time: Collect a few references, Sketch a first direction, Save a new possibility.
- Example tasks for Team Flow: Review the project goals, Share the next step, Leave a clear handoff.
- Task markers: DONE, NEXT, LATER
- Footer sections: Find me online and Support my work
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: © [current year] React Styled Components Picker. All rights reserved.
- Developer credit: Developed by Ashish Ranjan, linked to the portfolio website

## React and CSS-in-JS concepts

- `styled-components` creates React components from tagged CSS template literals.
- Transient props such as `$selected`, `$accent`, and `$surface` control styling without being forwarded to HTML elements.
- The styled components are declared outside the rendering component so their identities remain stable.
- React state selects a mood, and the same selection updates the active card and preview.
- CSS selectors, focus styles, hover states, and media queries work inside the component's CSS.
- The app shell and page background stay in regular stylesheets because they are global layout concerns.

## Related lesson

[CSS-in-JS with styled-components](../../chapters/037-css-in-js-with-styled-components.md)
