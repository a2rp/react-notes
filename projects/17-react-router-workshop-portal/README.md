# 17 - React Router Workshop Portal

Use only simple hyphens (`-`) in project text. Do not use em dashes.

React Router Workshop Portal is a small workshop directory built with React and Vite. It demonstrates how client-side routes connect URLs to React views, how a shared layout can render nested routes, and how path and query parameters can make a URL useful to the interface.

## What the app demonstrates

- Home, sessions, and about pages connected with React Router.
- A shared workshop layout with nested routes and an outlet.
- Active navigation links that reflect the current URL.
- Session detail pages selected by a URL path parameter.
- A topic filter stored in the query string so the selected filter can be bookmarked.
- Friendly handling for unknown routes and session IDs.
- Browser back and forward navigation without a full page reload.

## Route map

| URL | View |
| --- | --- |
| `/` | Welcome page |
| `/sessions` | Workshop list and topic filter |
| `/sessions/:sessionId` | Workshop details selected by the path parameter |
| `/about` | About the workshop directory |
| Any unmatched URL | Not found page |

The sessions page accepts a `topic` query parameter, for example `/sessions?topic=design`.

## Run locally

Install dependencies and start Vite:

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, preview it with `npm run preview`, and run the configured linter with `npm run lint`.

## Learning focus

The project uses React Router's declarative APIs: `BrowserRouter`, `Routes`, `Route`, `Outlet`, `Link`, `NavLink`, `useParams`, and `useSearchParams`. The implementation keeps the route setup visible so each URL-to-view relationship is easy to follow.