# 038 - React Router in a React App

**Course section:** React routing<br>
**Prerequisites:** React components, arrays, and a JavaScript React project. See [Set up a React development environment](002-set-up-a-react-development-environment.md), [React components](020-react-components.md), and [Render lists with map() in React](010-rendering-lists-with-map-in-react.md).<br>
**Core idea:** React Router matches the current URL to a React view and lets users move between views without reloading the entire app. Routes, links, and URL parameters make navigation part of the interface instead of local component state.

<hr>

<a href="037-css-in-js-with-styled-components.md"><img align="left" src="nav/previous-react-router.svg" alt="&#8592; Previous: CSS-in-JS with styled-components"></a>
<a href="039-react-use-transition.md"><img align="right" src="nav/next-react-use-transition.svg" alt="Next: Keep React interfaces responsive with useTransition &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A React app can show different views at different URLs. A learning portal might have a home page, a list of sessions, and a detail page for each session. React Router connects those URLs to components, keeps navigation in the browser history, and provides a place to read values such as a session ID from the URL. This chapter builds a small workshop portal using React Router's declarative APIs.

---

## What you will learn

- Explain how client-side routing connects a URL to a React view.
- Install React Router and place one `BrowserRouter` around the app.
- Define routes and render shared layout with a nested route and `Outlet`.
- Navigate with `Link` and `NavLink` without making an ordinary document request.
- Read dynamic path segments and query parameters.
- Handle both unknown URLs and IDs that do not match app data.

---

## How client-side routing works

A route is a rule that connects a URL pattern to a component. For example, `/sessions` can show a list, while `/sessions/forms` can show details for one session. A router watches the browser location and renders the view whose route matches it. The URL also changes, so a visitor can bookmark a page or use the browser's back and forward buttons.

With client-side routing, the app usually keeps the current document loaded while React replaces the part of the interface selected by the router. The address bar still shows a meaningful path. This is different from putting every view inside one component and switching screens only with local state.

This chapter uses React Router's declarative mode with `<BrowserRouter>`, `<Routes>`, and `<Route>`. Other modes add data loading, actions, and framework features. Keep one mode in mind while learning its APIs, because examples from different modes do not always have the same setup.

---

## Install React Router

From the folder that contains your React project's `package.json`, install the package:

```bash
npm install react-router
```

This chapter uses the current `react-router` package and imports its browser APIs from that package. Existing projects may use a different package name depending on their React Router version. Keep imports consistent with the package already installed in that project.

Wrap the app once with `BrowserRouter`. The Vite React starter already has a root element in `index.html`. Replace `src/main.jsx` with this entry point:

### `src/main.jsx`

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import "./App.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
```

`BrowserRouter` uses the browser's history and URL. Components such as `Link`, `Route`, and `useParams` need to be rendered underneath it. Do not add a second `BrowserRouter` inside `App`.

---

## Build a workshop portal

Create `src/App.jsx`. It includes a shared header, four views, a nested layout, session details from a path parameter, and a topic filter stored in the query string.

### `src/App.jsx`

```jsx
import {
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useParams,
  useSearchParams,
} from "react-router";

const sessions = [
  {
    id: "forms",
    title: "Designing clearer forms",
    topic: "forms",
    day: "Tuesday",
    description: "Build forms that are easy to complete and understand.",
  },
  {
    id: "testing",
    title: "Testing a React interface",
    topic: "testing",
    day: "Thursday",
    description: "Check user flows and catch common interface regressions.",
  },
  {
    id: "routing",
    title: "Planning a page flow",
    topic: "routing",
    day: "Saturday",
    description: "Organize routes and links for a small client-side app.",
  },
];

const topics = [
  { value: "forms", label: "Forms" },
  { value: "testing", label: "Testing" },
  { value: "routing", label: "Routing" },
];

function AppLayout() {
  return (
    <>
      <header className="site-header">
        <Link className="site-brand" to="/">
          OpenBench
        </Link>

        <nav aria-label="Main navigation" className="site-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "nav-link nav-link-active" : "nav-link"
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/sessions"
            className={({ isActive }) =>
              isActive ? "nav-link nav-link-active" : "nav-link"
            }
          >
            Sessions
          </NavLink>
          <NavLink
            to="/about"
            end
            className={({ isActive }) =>
              isActive ? "nav-link nav-link-active" : "nav-link"
            }
          >
            About
          </NavLink>
        </nav>
      </header>

      <main className="page-content">
        <Outlet />
      </main>
    </>
  );
}

function HomePage() {
  return (
    <section className="content-panel">
      <p className="eyebrow">OpenBench workshops</p>
      <h1>Learn by building</h1>
      <p>
        Browse practical sessions for designing, testing, and organizing React
        interfaces.
      </p>
      <Link className="primary-link" to="/sessions">
        Browse sessions
      </Link>
    </section>
  );
}

function SessionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTopic = searchParams.get("topic");
  const hasTopic = topics.some((topic) => topic.value === requestedTopic);
  const selectedTopic = hasTopic ? requestedTopic : "all";
  const visibleSessions = sessions.filter(
    (session) => selectedTopic === "all" || session.topic === selectedTopic,
  );

  function handleTopicChange(event) {
    const nextParams = new URLSearchParams(searchParams);
    const nextTopic = event.target.value;

    if (nextTopic === "all") {
      nextParams.delete("topic");
    } else {
      nextParams.set("topic", nextTopic);
    }

    setSearchParams(nextParams);
  }

  return (
    <section>
      <p className="eyebrow">Explore</p>
      <h1>Workshop sessions</h1>

      <div className="filter-row">
        <label htmlFor="topic-filter">Filter by topic</label>
        <select
          id="topic-filter"
          value={selectedTopic}
          onChange={handleTopicChange}
        >
          <option value="all">All topics</option>
          {topics.map((topic) => (
            <option key={topic.value} value={topic.value}>
              {topic.label}
            </option>
          ))}
        </select>
      </div>

      {visibleSessions.length === 0 ? (
        <p>No sessions match this topic.</p>
      ) : (
        <ul className="session-grid">
          {visibleSessions.map((session) => (
            <li className="session-card" key={session.id}>
              <p className="session-day">{session.day}</p>
              <h2>{session.title}</h2>
              <p>{session.description}</p>
              <Link to={`/sessions/${session.id}`}>View session details</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SessionDetailsPage() {
  const { sessionId } = useParams();
  const session = sessions.find((item) => item.id === sessionId);

  if (!session) {
    return (
      <section className="content-panel">
        <h1>Session not found</h1>
        <p>There is no workshop with that address.</p>
        <Link to="/sessions">Return to all sessions</Link>
      </section>
    );
  }

  return (
    <article className="content-panel">
      <p className="eyebrow">{session.day}</p>
      <h1>{session.title}</h1>
      <p>{session.description}</p>
      <Link to="/sessions">Return to all sessions</Link>
    </article>
  );
}

function AboutPage() {
  return (
    <section className="content-panel">
      <p className="eyebrow">About</p>
      <h1>Practice with a plan</h1>
      <p>
        OpenBench is a fictional workshop program for practicing useful
        interface skills in small steps.
      </p>
    </section>
  );
}

function NotFoundPage() {
  return (
    <section className="content-panel">
      <p className="eyebrow">Page not found</p>
      <h1>We could not find that page</h1>
      <p>Check the address or go back to the workshop list.</p>
      <Link to="/sessions">Browse sessions</Link>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="sessions" element={<SessionsPage />} />
        <Route path="sessions/:sessionId" element={<SessionDetailsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
```

### `src/App.css`

```css
:root {
  color: #17243a;
  background: #f3f6fb;
  font-family: system-ui, sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

a {
  color: #244b92;
}

a:focus-visible,
select:focus-visible {
  outline: 3px solid #91afe9;
  outline-offset: 3px;
}

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem max(1rem, calc((100% - 68rem) / 2));
  background: #fff;
  border-bottom: 1px solid #d5deeb;
}

.site-brand {
  color: #17243a;
  font-size: 1.15rem;
  font-weight: 800;
  text-decoration: none;
}

.site-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.nav-link {
  padding: 0.55rem 0.75rem;
  border-radius: 0.5rem;
  text-decoration: none;
}

.nav-link-active {
  color: #173b7a;
  background: #e8efff;
  font-weight: 700;
}

.page-content {
  width: min(100% - 2rem, 68rem);
  margin: 0 auto;
  padding: 2.5rem 0;
}

.content-panel,
.session-card {
  padding: 1.25rem;
  border: 1px solid #d5deeb;
  border-radius: 0.9rem;
  background: #fff;
}

.content-panel {
  max-width: 48rem;
}

.eyebrow,
.session-day {
  color: #53627a;
  font-size: 0.9rem;
  font-weight: 700;
}

.eyebrow {
  margin: 0 0 0.5rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

h1 {
  margin-top: 0;
}

.primary-link {
  display: inline-block;
  margin-top: 0.75rem;
  padding: 0.65rem 0.9rem;
  border-radius: 0.55rem;
  color: #fff;
  background: #315aa5;
  text-decoration: none;
}

.filter-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin: 1.25rem 0;
}

.filter-row select {
  min-width: 12rem;
  padding: 0.55rem;
  border: 1px solid #aab7ca;
  border-radius: 0.45rem;
  background: #fff;
  font: inherit;
}

.session-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.session-day {
  margin: 0;
}

.session-card h2 {
  margin-bottom: 0.5rem;
}

.session-card p:not(.session-day) {
  color: #53627a;
  line-height: 1.55;
}

@media (max-width: 34rem) {
  .site-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
```

The home page links to the session list. Each session detail link includes its ID in the path. The topic selector writes its choice into the query string, so a filtered list can be refreshed, bookmarked, or shared. The shared `AppLayout` keeps the site header in place while `<Outlet />` displays the matched child route.

---

## Understand route paths and URL values

The route tree in `App` has a pathless parent route for the shared layout. Its index route matches the parent URL `/`. Its other child paths are relative to that parent, so `sessions` matches `/sessions` and `sessions/:sessionId` matches a path such as `/sessions/forms`.

The colon marks a dynamic path segment. In `/sessions/:sessionId`, React Router places the part after `/sessions/` in the `sessionId` field returned by `useParams()`. Path values are strings. The detail component looks that value up in the local data. A route can match even if the data lookup fails, so the component also handles an unknown ID.

The query string starts after `?` and is separate from the route path. In `/sessions?topic=forms`, the route still matches `/sessions`; `useSearchParams()` reads `topic=forms`. Updating search params with `setSearchParams` updates the URL and performs a router navigation. The filter copies the current parameters first, so it can change `topic` without discarding unrelated query values.

Use a path segment for a resource identity, such as a session ID. Use query parameters for view choices such as filtering, sorting, or pagination. Do not store private information or authorization data in a URL because URLs can be shared and appear in browser history.

---

## Use links for navigation

Use `<Link to="...">` for a regular in-app link. It renders an anchor with an `href`, so it supports keyboard use and browser link behavior. React Router handles an ordinary click as client-side navigation and updates browser history. Use a normal `<a href="...">` for external websites or for an intentional full document navigation.

Use `<NavLink>` when navigation should show which section is active. It exposes `isActive` so the example can add a CSS class, and it marks the active link with `aria-current="page"`. The `end` prop on the Home link ensures it is active only at `/`, not on every path below it.

For programmatic navigation, use the `useNavigate` hook inside an event handler when an app action completes and should then move to a route. Prefer `<Link>` or `<NavLink>` for links a user can choose directly. Do not change routes by assigning to `window.location` for ordinary in-app navigation because that reloads the document.

---

## Shared layouts and unmatched paths

Nested routes let pages share a layout without repeating its markup. A parent route renders its matching child where `<Outlet />` appears. An index route is the default child for the parent's URL. In this example, the header and navigation stay visible on every page, while each child route supplies the page content.

The `path="*"` route handles addresses that do not match the listed routes. This is different from `/sessions/not-a-real-id`: that path matches the dynamic detail route, then the data lookup shows its own missing-session message. Keep both cases understandable to visitors.

With `BrowserRouter`, a client-side link can open `/sessions/forms` while the app is already running. When someone enters that URL directly or refreshes it, the web server must serve the app's `index.html` for app routes. Configure the hosting platform's single-page-app fallback when deploying. Otherwise the server may return its own 404 before React Router starts.

---

## Common routing mistakes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `useParams` or `Link` reports that it needs a router | The component is rendered outside `BrowserRouter`. | Wrap the app once at its entry point. |
| Clicking a local link reloads the whole page | The app uses `<a href>` for an internal destination. | Use `<Link>` or `<NavLink>` for in-app navigation. |
| A detail page shows `undefined` | The route's dynamic segment name and the value read by `useParams` do not match. | Use the same name after `:` in the route and when reading the parameter. |
| The session route loads but says the session is missing | The URL pattern matched, but the ID is not in the app's data. | Check the data lookup and show a useful not-found message. |
| A child page replaces the shared header | The parent component has no `<Outlet />`, or the child route is not nested under it. | Nest the child routes under the layout and place `<Outlet />` where their content belongs. |
| Refreshing a nested URL returns a server 404 | Static hosting is not configured to serve the app entry point for client routes. | Add the hosting provider's SPA fallback or rewrite rule. |

Route matching is not access control. Hiding a link or rendering a different component does not protect private data. The server must check permissions before returning protected information.

---

## Practice

1. Add a `resources` page and a navigation link. Confirm the shared header remains visible.
2. Add an `instructors/:instructorId` route and render a matching instructor record with `useParams()`.
3. Add a second filter query parameter, such as `day`, while keeping the current `topic` choice in the URL.
4. Try a made-up route and a made-up session ID. Confirm each shows the correct not-found message.
5. Refresh `/sessions/forms` in the development server, then try the built app on a static host with and without its SPA fallback configured.

You are done when each route has the expected view, internal links change the URL without reloading the app, filters survive a refresh, and unknown addresses show a useful response.

---

## Self-check

1. What does `<BrowserRouter>` provide to its descendants?
2. When should a link use `Link` instead of a plain internal `<a>`?
3. What value does `useParams()` read for `/sessions/forms` when the route path is `sessions/:sessionId`?
4. What is the difference between a path parameter and a query parameter?
5. Where does a nested child route render inside its parent layout?
6. Does a matching dynamic route guarantee that the requested record exists?

**Answers:** It provides routing context and connects navigation to the browser URL and history. Use `Link` for normal in-app navigation so the router can change views without a full document reload. The `sessionId` value is the string `forms`. A path parameter identifies a route segment, while a query parameter stores a value after `?` for choices such as filters. The child renders where the parent places `<Outlet />`. No, the component must still look up the ID and handle missing data.

---

## Summary

- `BrowserRouter` connects the app to the browser URL and history. Place it once above route-aware components.
- `Routes` and `Route` map URL patterns to React elements.
- Use `Link` for regular in-app navigation and `NavLink` when the active page should be shown.
- Use `useParams()` for dynamic path segments and `useSearchParams()` for query-string values.
- A nested route renders inside its parent's `<Outlet />`, which keeps shared layout in place.
- Handle unknown route paths, missing records, and server fallbacks as separate cases.
- Routing controls views and navigation. It does not authorize access to server data.

You can now give a React app shareable page URLs, keep common layout across pages, and use route values to choose the view or filter its data.

<hr>

<a href="037-css-in-js-with-styled-components.md"><img align="left" src="nav/previous-react-router.svg" alt="&#8592; Previous: CSS-in-JS with styled-components"></a>
<a href="039-react-use-transition.md"><img align="right" src="nav/next-react-use-transition.svg" alt="Next: Keep React interfaces responsive with useTransition &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
