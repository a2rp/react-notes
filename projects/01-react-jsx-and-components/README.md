# React JSX and Components

A beginner-friendly, static React page for practicing JSX and function components. The page introduces a workshop and shows how a page can be composed from a general header, a project-specific `WelcomePanel`, and a general footer.

The project follows the first React chapter's OpenBench workshop example. It uses JavaScript, React, Vite, CSS Modules, and React Icons. It does not add state, forms, or client-side routing.

## Website

The project has not been manually deployed yet. Its source is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/01-react-jsx-and-components).

## Run locally

From the ReactJS repository root, run:

```bash
cd projects/01-react-jsx-and-components
npm install
npm run dev
```

Open the local address printed by Vite. To create and preview a production build, run:

```bash
npm run build
npm run preview
```

The project also includes `npm run lint` for Oxlint.

## Page text

The page displays the following text:

- Header: React JSX and Components
- Header link: Code
- Page heading: Build your first React screen
- Introduction: Explore JSX and components through a simple workshop page.
- Welcome panel label: Featured workshop
- Welcome panel heading: Build your first useful interface
- Welcome panel description: A beginner workshop for turning a simple idea into a clear web page.
- Welcome panel link: See what comes next
- Next section heading: Your first step
- Next section text: Read the page as a component tree: the page contains a heading and a workshop panel.
- Footer section: Find me online
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Footer section: Support my work
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: © [current year] Ashish Ranjan. All rights reserved.
- Developer credit: Developed by Ashish Ranjan

## Project configuration

- Vite builds the app for ES2019 and does not emit source maps.
- `vercel.json` supports page reloads and disables automatic Git-triggered deployments.
- `public/` contains the logo, favicon, profile image, and social sharing preview used by the page.
