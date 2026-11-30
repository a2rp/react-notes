# 011 - Routing and URL State

> **Level:** Beginner - **Section:** Common application features - **Prerequisites:** Chapters 002, 003, 005, and 006
>
> **Goal:** Map URLs to pages, navigate without full-page reloads, and keep shareable page state in the URL.

## What you will learn

- How a client-side router maps URL paths to React components.
- How to use links, route parameters, nested routes, and a not-found route.
- How to read and update query-string state with search parameters.
- When to use programmatic navigation and when to use a normal link.
- Which state belongs in the URL and which state should stay local.
- What a production host must do for direct links to client-side routes.

---

## 1. What routing does

A route connects a URL pattern to the UI for that location. For example:

| URL part | Example | Typical use |
| --- | --- | --- |
| Path | /products | A page or resource collection |
| Dynamic path segment | /products/42 | A particular product |
| Query string | /products?sort=price&page=2 | Search, filters, sorting, or pagination |
| Hash fragment | /guide#installation | A location within a page |

Routing lets people open, bookmark, share, refresh, and use browser Back and Forward for pages in a single-page app. The URL should describe durable navigation state. A tooltip being open, an unsaved draft, or a temporary hover state usually belongs in local React state.

This chapter uses React Router v7 in Declarative Mode. In an existing project, use the package version and import conventions already installed. Do not mix snippets from different major versions.

Declarative Mode covers path matching, links, and basic navigation. React Router's Data Mode adds route loaders, actions, and pending navigation state. Framework Mode adds full application conventions and server-rendering options. Start with declarative routing for a client-side app; use the router or framework data APIs when route loading, mutations, or server rendering need a larger structure.

---

## 2. Install and configure one browser router

For a Vite React application using the current React Router declarative setup, install the router:

~~~bash
npm install react-router
~~~

Wrap the application once with BrowserRouter, usually in main.jsx:

~~~jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
~~~

Define which component matches each path in App.jsx:

~~~jsx
import { Route, Routes } from "react-router";
import HomePage from "./pages/HomePage.jsx";
import ProductListPage from "./pages/ProductListPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductListPage />} />
      <Route path="/products/:productId" element={<ProductPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
~~~

The router reads the current browser URL and renders the matching route element. The wildcard path handles URLs that do not match another route. Keep BrowserRouter outside Routes and around components that use router APIs. Do not create a second BrowserRouter inside a page.

---

## 3. Navigate with links

Use Link for navigation inside the application. It updates the URL through the router without asking the browser to reload the whole document:

~~~jsx
import { Link, NavLink } from "react-router";

function SiteNavigation() {
  return (
    <nav aria-label="Main navigation">
      <NavLink to="/" end>
        Home
      </NavLink>
      <NavLink
        to="/products"
        className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
      >
        Products
      </NavLink>
      <Link to="/about">About</Link>
      <a href="https://react.dev">React documentation</a>
    </nav>
  );
}
~~~

NavLink is useful when the current destination needs an active style. It also exposes the active state accessibly. The end prop on the Home link prevents it from appearing active for every URL that begins at the site root.

Use a normal anchor for an external website or a document download. Avoid using a button with a click handler for ordinary navigation; links provide keyboard behavior, open-in-new-tab support, and a destination that users can inspect.

---

## 4. Read dynamic route parameters

A colon in a route path marks a dynamic segment. In the products example, productId is taken from the URL:

~~~jsx
import { useParams } from "react-router";

export default function ProductPage() {
  const { productId } = useParams();
  const id = Number(productId);

  if (!Number.isInteger(id) || id <= 0) {
    return <p>Product not found.</p>;
  }

  return <ProductDetails productId={id} />;
}
~~~

Route parameters arrive as strings. Validate and convert them before using them as numbers or identifiers. A route parameter is user-controlled input: it is not proof that the item exists or that the visitor may access it. Load the resource and show a not-found or access-denied state when appropriate. The server must enforce authorization.

Route parameters identify a resource, such as a product ID or username. Query parameters are better for optional view state, such as a selected category or sort order. Do not put secrets or private data in either kind of URL; URLs can appear in browser history, logs, bookmarks, and shared links.

---

## 5. Use nested routes for shared page layouts

When several pages share a layout, nest their routes. The parent renders the shared navigation or sidebar and an Outlet where the selected child route appears:

~~~jsx
import { Outlet, Route, Routes } from "react-router";

function AccountLayout() {
  return (
    <div className="account-layout">
      <aside>
        <h1>Account</h1>
        <AccountNavigation />
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/account" element={<AccountLayout />}>
        <Route index element={<AccountOverview />} />
        <Route path="settings" element={<AccountSettings />} />
        <Route path="orders" element={<OrderHistory />} />
      </Route>
    </Routes>
  );
}
~~~

These routes match /account, /account/settings, and /account/orders. The index route renders at the parent URL itself. Without Outlet in AccountLayout, the child route has nowhere to appear.

Nested routes can also make layouts and navigation easier to organize. Prefer shared layout routes when their pages really share UI or behavior; a route tree does not need to mirror every folder in the project.

---

## 6. Keep filters and other shareable state in the URL

Use search parameters for state people should be able to bookmark, share, or restore with browser Back and Forward. Common examples are search text, filters, sorting, pagination, and a selected tab that represents a page view.

useSearchParams reads the current query string and updates it through router navigation:

~~~jsx
import { useSearchParams } from "react-router";

function ProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = searchParams.get("sort") ?? "popular";
  const category = searchParams.get("category") ?? "all";

  function handleSortChange(event) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("sort", event.currentTarget.value);
    setSearchParams(nextParams);
  }

  function handleCategoryChange(event) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("category", event.currentTarget.value);
    nextParams.delete("page");
    setSearchParams(nextParams);
  }

  return (
    <section>
      <label>
        Sort products
        <select value={sort} onChange={handleSortChange}>
          <option value="popular">Most popular</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </label>

      <label>
        Category
        <select value={category} onChange={handleCategoryChange}>
          <option value="all">All products</option>
          <option value="books">Books</option>
          <option value="hardware">Hardware</option>
        </select>
      </label>
    </section>
  );
}
~~~

Choosing a filter updates the URL, for example /products?sort=price-asc&category=books. The filters then initialize from that URL on direct visits and reloads. Resetting page when category changes prevents the user from landing on a page number that does not exist for the new result set.

URLSearchParams values are strings. Use get for a single value and getAll when a key can appear more than once. Convert and validate page numbers before using them:

~~~jsx
const rawPage = searchParams.get("page");
const parsedPage = Number(rawPage);
const page =
  Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
~~~

Clone searchParams before changing it and pass the new object to setSearchParams. The object returned by the hook is stable but mutable; changing it directly does not navigate or update the URL. Group related query changes into one setSearchParams call. Its callback form does not queue multiple updates like a React state setter.

Each setSearchParams call normally creates a history entry. For a text box that writes on every keystroke, consider submitting the search explicitly, debouncing updates, or using the replace option so Back does not visit every character. Keep the URL as the source of truth for shareable filters instead of copying the same values into separate React state.

Use local state for values that are temporary or should not affect the shareable page location, such as whether a dropdown is open or the current unsaved form draft.

Use a normal fragment link for a location within the current page:

~~~jsx
<a href="#installation">Installation</a>

<section id="installation">
  <h2>Installation</h2>
</section>
~~~

The fragment is useful for table-of-contents links and does not need a separate route.

---

## 7. Navigate programmatically only when an action requires it

Use Link when the user chooses a destination. Use useNavigate for an imperative transition that follows application logic, such as sending the user to a newly created record after a successful save:

~~~jsx
import { useNavigate } from "react-router";

function CreateProjectButton() {
  const navigate = useNavigate();

  async function handleCreate() {
    const project = await createProject();
    navigate("/projects/" + project.id);
  }

  return (
    <button type="button" onClick={handleCreate}>
      Create project
    </button>
  );
}
~~~

Handle loading and errors for the creation request as described in chapter 010. Do not use navigate as a substitute for a visible link or button. Be careful with navigate(-1): a user can open a page directly, so there may not be an in-app page to return to.

---

## 8. Direct links, refreshes, and deployment

BrowserRouter uses the browser History API, so a route can have a clean path such as /products/42. On a client-side navigation, the router handles that path. If a user opens /products/42 directly or refreshes it, the web server also receives that path.

Configure static hosting or the web server to serve the app's index.html for valid client-side routes. Without that fallback, a route can work after clicking through the app but return a server 404 when opened directly. Keep API paths routed to the API rather than rewriting them to the React page.

If a hosting environment cannot provide this fallback, a hash-based router is an alternative because the fragment after # is not sent as part of the HTTP request. Use it when the hosting constraint calls for it; BrowserRouter usually gives cleaner URLs.

---

## 9. Common mistakes

- **Using an anchor for every internal link:** it triggers a full document request. Use Link or NavLink for routes inside the app.
- **Forgetting to wrap the app in BrowserRouter:** route components and hooks need router context.
- **Rendering nested routes without Outlet:** the parent layout must provide the child route's render position.
- **Treating route parameters as trusted numbers:** they are strings from the URL. Validate and check the actual resource.
- **Putting every UI value in the URL:** use it for shareable or restorable state, and keep temporary drafts and open menus local.
- **Mutating searchParams directly:** clone it, update the clone, and call setSearchParams.
- **Dropping other query values accidentally:** clone the current URLSearchParams before changing one filter.
- **Creating a history entry for every typed character:** submit or debounce text searches, or use replace when intermediate values should not be revisited.
- **Using navigate(-1) without a safe fallback:** the visitor may have arrived from outside the app.
- **Assuming a client-side not-found page secures data:** API and server authorization must protect restricted resources.
- **Forgetting the host fallback:** direct links and reloads need the server to serve the SPA entry page.

---

## 10. Practice and quick answers

### Practice

Build a small catalog with product list, product detail, and filters.

1. Add routes for /products and /products/:productId.
2. Add a shared navigation component and use NavLink to show the active page.
3. Nest product detail tabs under a product layout and render them through Outlet.
4. Read productId with useParams, validate it, and show a not-found state for invalid IDs.
5. Store category, sort order, and page in search parameters. Preserve unrelated parameters when one filter changes.
6. Verify a filtered URL can be copied into a new tab and restores the same view.
7. Test browser Back and Forward, direct links, refresh, unknown paths, and a missing product.
8. Configure a hosting fallback before deploying and test a direct detail-page URL.

### Quick answers

**Should I use Link or navigate?**

Use Link or NavLink when the user is choosing a destination. Use navigate in an event handler or application flow when a successful action should move to another route.

**What belongs in a query string?**

Search, filters, sort order, pagination, and other view state that should survive refreshes or be shareable. Temporary UI details can stay in local state.

**Are route parameters numbers?**

No. They are strings. Validate and convert them before using them as numeric IDs.

**Why does a route work from a link but not after refresh?**

The web server needs a fallback to the SPA entry page for client-side routes. Configure that fallback on the host.

**Does hiding a route protect its data?**

No. The server must authenticate and authorize every protected request.

## Key points

- Routes map paths to page components; nested routes use Outlet for shared layouts.
- Use Link and NavLink for in-app navigation.
- Read dynamic path values with useParams and validate them.
- Use search parameters for shareable view state and local state for temporary UI.
- Use navigate for action-driven transitions, not normal links.
- Configure hosting so deep links and refreshes reach the app.

## Official references

- [React Router installation](https://reactrouter.com/start/declarative/installation)
- [React Router declarative routing](https://reactrouter.com/start/declarative/routing)
- [React Router modes](https://reactrouter.com/start/modes)
- [useParams](https://reactrouter.com/api/hooks/useParams)
- [useSearchParams](https://reactrouter.com/api/hooks/useSearchParams)
- [useNavigate](https://reactrouter.com/api/hooks/useNavigate)
- [BrowserRouter](https://reactrouter.com/api/declarative-routers/BrowserRouter)
