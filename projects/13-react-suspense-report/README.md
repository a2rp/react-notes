# React Suspense Report

A beginner-friendly React dashboard that loads its workshop report only when opened. React Suspense shows a focused loading message while the report module loads, and the page heading and control remain visible.

## Website

The live website URL will be added after manual deployment. The project source is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/13-react-suspense-report).

## Run locally

From the ReactJS repository root, run:

~~~bash
cd projects/13-react-suspense-report
npm install
npm run dev
~~~

Open the local address printed by Vite. To create and preview a production build, run:

~~~bash
npm run build
npm run preview
~~~

The project also includes npm run lint for Oxlint. The production build targets ES2019 and does not generate source maps.

## Page text

- Header: React Suspense Report
- Short header title: RSR
- Header link: Code
- Page eyebrow: React practice / 13
- Page heading: Load details only when you need them.
- Introduction: The page remains ready while React loads the workshop report on demand.
- Report toggle button: Open report or Hide report
- Loading fallback: Loading the workshop report...
- Report eyebrow: Workshop data
- Report heading: Workshop report
- Report summary: 3 sessions are available.
- Details toggle: Show sessions or Hide sessions
- Session list: React foundations, 18 attendees; Forms in practice, 12 attendees; Testing components, 9 attendees
- Footer section: Find me online
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Footer section: Support my work
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: © [current year] React Suspense Report. All rights reserved.
- Developer credit: Developed by Ashish Ranjan

## React concepts

- The lazy API loads the report module only after the report is opened.
- Suspense provides a loading fallback around the report while its code is being loaded.
- The page heading and report button stay outside the Suspense boundary.
- The report's session details use component state to show or hide the list.
- No artificial delay is added to keep the loading fallback visible.
