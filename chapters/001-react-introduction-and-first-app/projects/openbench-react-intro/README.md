# React Introduction and First App

A beginner-friendly React page for learning how a small interface is assembled from a page component and one welcome panel. The page uses a static layout with a general header and footer.

**Live website:** [OpenBench React Intro](https://openbench-react-intro.vercel.app)

## Page content

The page displays this text:

> OpenBench
>
> Learn React by building a real screen
>
> Start with one page, understand its pieces, and make it more useful as you learn.
>
> Featured workshop
>
> Build your first useful interface
>
> A beginner workshop for turning a simple idea into a clear web page.
>
> See what comes next
>
> Your first step
>
> Read the page as a component tree: the page contains a heading and a workshop panel.

The header shows the project name, its logo, and a `Code` link to this project's repository folder. On narrow screens it uses a short title.

The footer shows the current year, copyright, and `All rights reserved`. It credits Ashish Ranjan with a link to [ashishranjan.net](https://www.ashishranjan.net/). It also groups the profile links under `Find me online` and the support links under `Support my work`.

### Find me online

- Portfolio
- GitHub
- Public repositories
- LinkedIn
- Facebook
- YouTube
- CodePen
- Email

### Support my work

- Support page
- Buy Me a Coffee
- Patreon

## Project structure

```text
src/
├── components/
│   ├── general/
│   │   ├── header/
│   │   └── footer/
│   └── projectSpecific/
│       └── welcomePanel/
├── App.jsx
├── App.module.css
├── index.css
└── main.jsx
```

## Run locally

Install Node.js and npm. From this project directory, run:

```bash
npm install
npm run dev
```

Open the local address printed by Vite.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create the production files in `dist/`. |
| `npm run preview` | Preview the production build locally. |

## Build and deployment

Vite targets ES2019 and does not generate production source maps. `vercel.json` rewrites page requests to `/index.html` and disables automatic Git-triggered deployments.
