# 17 - React Router Workshop Portal

React Router Workshop Portal is a small workshop directory built with React and Vite. It demonstrates client-side navigation, nested route layouts, active links, path parameters, query parameters, and not-found handling.

## What the app demonstrates

- A shared workshop layout that stays visible while nested route content changes.
- React Router `Link` and `NavLink` for in-app navigation and active route styling.
- A workshop list filtered by a `topic` query parameter.
- Session detail pages selected by the `sessionId` path parameter.
- Separate handling for unknown URLs and unknown session IDs.
- Browser back and forward navigation without a full page reload.
- Shared header and footer components with the project logo, source link, profile links, support links, and developer credit.
- An auto-hiding overlay scrollbar and a warm route-map background.

## Pages and routes

| URL | View |
| --- | --- |
| `/` | Overview page with featured workshops |
| `/sessions` | Workshop list with a topic filter |
| `/sessions?topic=design` | Workshop list filtered to design |
| `/sessions/:sessionId` | Workshop detail selected by its URL parameter |
| `/about` | Explanation of the route map and navigation concepts |
| Any unmatched URL | Not found page |

A session URL such as `/sessions/clearer-forms` reads its ID with `useParams`. The sessions filter uses `useSearchParams`, so the selected topic is visible in the address bar and can be bookmarked.

## Visible page content

The portal opens with “Make the next idea tangible.” The overview introduces practical sessions with “Good interfaces start with good questions.” The workshop index is titled “A route for every question.” The about page explains that this is “A small app with a real address bar.” Unknown addresses show “This path is off the map.”

The workshop list contains three beginner sessions:

- Make forms easier to finish
- Test the interface as a user
- Plan a clear page flow

Each session detail page shows its duration, level, practical takeaway, and three focused steps.

## Project structure

- `src/components/general/header/` contains the shared responsive header.
- `src/components/general/footer/` contains the profile and support links.
- `src/components/projectSpecific/` contains the workshop layout and individual route views. Each styled component has its own `index.jsx` and `styles.module.css`.
- `src/App.jsx` composes the header, React Router, main content, and footer.
- `src/App.module.css` contains the app shell, page background, and scrollbar theme.

Profile and support URLs are maintained in [profile-and-support-links.md](../../assets/profile-and-support-links.md). The project follows [chapter 038 - React Router](../../chapters/038-react-router.md).

## Assets and build settings

The public folder contains `favicon.ico`, `logo.png`, `preview.png`, and `profile.png`. Open Graph and Twitter cards use the public `preview.png` file.

Vite targets ES2019 and does not generate production source maps. `vercel.json` rewrites app paths to `/index.html` so direct visits and reloads work. Git-triggered Vercel deployments are disabled in that file.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, preview it with `npm run preview`, and run the configured linter with `npm run lint`.

## Learning focus

This project uses React Router 8 in declarative mode with `BrowserRouter`, `Routes`, `Route`, `Outlet`, `Link`, `NavLink`, `useParams`, and `useSearchParams`. See the [official React Router documentation](https://reactrouter.com/start/declarative/installation) for the current declarative setup.

Use only simple hyphens (`-`) whenever a dash is needed. Do not use em dashes in this project.