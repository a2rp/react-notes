# Component Composition and Children

A beginner-friendly React page for learning how a component can wrap content supplied between its opening and closing tags. The `WelcomePanel` component renders that nested JSX through its `children` prop.

## Website

The live website URL will be added after manual deployment. The project source is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/03-component-composition-and-children).

## Run locally

From the ReactJS repository root, run:

```bash
cd projects/03-component-composition-and-children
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

- Header: Component Composition and Children
- Short header title: CC
- Header link: Code
- Page heading: Build pages with nested content
- Introduction: React components can wrap and display the JSX placed between their opening and closing tags.
- Panel label: Composed panel
- Panel heading: React building blocks
- Panel text: Nest JSX between WelcomePanel tags to pass it through the children prop.
- Panel list: A reusable page section, the content it wraps, a clear component boundary
- Next section heading: What to notice
- Next section text: The words between WelcomePanel's opening and closing tags become its children prop.
- Footer section: Find me online
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Footer section: Support my work
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: © [current year] Ashish Ranjan. All rights reserved.
- Developer credit: Developed by Ashish Ranjan