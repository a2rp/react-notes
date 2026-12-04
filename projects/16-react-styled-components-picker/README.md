# React Styled Components Picker

An interactive workspace mood picker that demonstrates CSS-in-JS with `styled-components`. Choosing a mood updates the selected option and its live preview through transient component props.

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
- Short header title: SCP
- Header link: Code
- Page eyebrow: OpenBench / Workspace modes
- Page heading: Choose the tone for your next session.
- Introduction: Pick a workspace mood. The cards and preview are styled components whose appearance follows the selected mode.
- Mood one: Deep Focus - A calm space for one important task.
- Mood two: Studio Time - A lively space for making and experimenting.
- Mood three: Team Flow - A balanced space for sharing and planning.
- Preview heading: Workspace preview
- Preview description: Your selected mood changes this preview.
- Selection status: Selected mood followed by the chosen mood name
- Footer sections: Find me online and Support my work
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: &copy; [current year] React Styled Components Picker. All rights reserved.
- Developer credit: Developed by Ashish Ranjan

## React and CSS-in-JS concepts

- `styled-components` creates React components from tagged CSS template literals.
- Transient props such as `$selected` control a visual state without being forwarded as HTML attributes.
- Styled component declarations stay outside the rendering component so their identities remain stable.
- A reusable preview updates its appearance from the currently selected mood.
- Global reset and page background styles remain in regular CSS because they apply outside the picker component.

