# 052 - Fetch API Data in React

**Course section:** Working with API data<br>
**Prerequisites:** React components, lists, `useState`, and `useEffect`. See [React components](020-react-components.md), [Render lists with map() in React](010-rendering-lists-with-map-in-react.md), [Manage component state with useState](044-react-use-state.md), and [Synchronize with external systems using useEffect](045-react-use-effect.md).<br>
**Core idea:** A browser request is asynchronous. Keep its result in React state and show a clear loading, success, empty, or error interface while the request starts, finishes, or fails.

<hr>

<p align="left"><a href="051-react-custom-hooks.md">Previous: Extract Reusable Logic with Custom Hooks</a></p>
<p align="right"><a href="053-send-data-to-apis-in-react.md">Next: Send data to APIs in React</a></p>

<hr clear="all">

Most real pages show information that comes from a server. In this chapter, you will load a small set of community posts for the fictional OpenBench site. You will check the HTTP response, parse and validate the returned data, show each request state, let the reader retry, and stop an outdated request from changing the screen.

The example uses the browser's built-in `fetch` function and React state. It does not need a request library or a server you have to create.

---

## What you will learn

- Explain the difference between a request, an HTTP response, and JSON data.
- Fetch data when a component appears and check whether the server reported success.
- Render loading, success, empty, and error states deliberately.
- Retry a failed request and cancel work that is no longer needed.
- Recognize when a small Effect-based example needs a more complete data solution.

---

## How a browser request becomes UI

An API is a way for one program to exchange data with another. A browser app sends an HTTP request to a URL. The server sends an HTTP response, usually containing a status code and a body. For a JSON API, the body contains data encoded as JSON.

`fetch(url)` starts a request and returns a Promise. A Promise represents work that will finish later. The first `await` waits for the response headers. Calling `response.json()` reads and parses the response body, and that also returns a Promise.

There are two different kinds of failure to handle:

- A network failure, such as being offline, rejects the `fetch` Promise.
- An HTTP failure, such as a 404 response, still gives you a `Response`. Check `response.ok` because `fetch` does not treat every HTTP error status as a rejected Promise.

The browser request should not directly change the page. Store the result and request status in React state. React then renders the appropriate message or list from that state.

---

## Model the request states

A useful data view has four visible states:

- **Loading:** the request is still in progress.
- **Success:** the response contains one or more usable items.
- **Empty:** the request succeeded, but there is nothing to list.
- **Error:** the request or its response could not be used.

Keep these states distinct. An empty list is not a network error, and a failed request should not leave a spinner on screen forever. In the example, a `status` string selects one of these views. The posts and error message are stored separately because they are data shown by those views.

---

## Build the community posts page

Create or replace `src/App.jsx` with the complete component below. The demo endpoint returns an array of post objects with `id`, `title`, and `body` fields.

### `src/App.jsx`

```jsx
import { useEffect, useState } from 'react';
import './App.css';

const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=5';

function isPostList(value) {
  return (
    Array.isArray(value) &&
    value.every(
      (post) =>
        post !== null &&
        typeof post === 'object' &&
        Number.isInteger(post.id) &&
        typeof post.title === 'string' &&
        typeof post.body === 'string'
    )
  );
}

export default function App() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let ignoreResult = false;

    async function loadPosts() {
      try {
        const response = await fetch(POSTS_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`The server returned HTTP ${response.status}.`);
        }

        const data = await response.json();

        if (!isPostList(data)) {
          throw new Error('The server returned posts in an unexpected format.');
        }

        if (ignoreResult) {
          return;
        }

        setPosts(data);
        setStatus(data.length === 0 ? 'empty' : 'success');
      } catch (error) {
        if (ignoreResult || controller.signal.aborted) {
          return;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'An unexpected problem stopped the request.'
        );
        setStatus('error');
      }
    }

    loadPosts();

    return () => {
      ignoreResult = true;
      controller.abort();
    };
  }, [reloadCount]);

  function handleRetry() {
    setErrorMessage('');
    setStatus('loading');
    setReloadCount((count) => count + 1);
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">OpenBench community</p>
        <h1>Latest posts</h1>
        <p>Updates and notes shared by the workshop community.</p>
      </header>

      <section className="posts-section" aria-labelledby="posts-heading">
        <h2 id="posts-heading">Community posts</h2>

        {status === 'loading' && (
          <p className="notice" role="status" aria-live="polite">
            Loading posts...
          </p>
        )}

        {status === 'error' && (
          <div className="notice error" role="alert">
            <p>Posts could not be loaded. {errorMessage}</p>
            <button type="button" onClick={handleRetry}>
              Try again
            </button>
          </div>
        )}

        {status === 'empty' && (
          <p className="notice">There are no community posts yet.</p>
        )}

        {status === 'success' && (
          <ul className="post-list">
            {posts.map((post) => (
              <li key={post.id}>
                <article className="post-card">
                  <h3>{post.title}</h3>
                  <p>{post.body}</p>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
```

The endpoint is a public demo service, so use it for learning and examples rather than relying on it for a real product. A production app should use an API that you control or trust.

### `src/index.css`

Replace the Vite starter rules in `src/index.css`. The starter stylesheet may center the page or constrain the root, which would fight the layout in this example.

```css
:root {
  color: #17202a;
  background: #f3f6f8;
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

button {
  font: inherit;
}
```

### `src/App.css`

Create or replace `src/App.css` so the page is readable while the request is loading and after the posts arrive:

```css
.page {
  width: min(100% - 2rem, 760px);
  margin: 0 auto;
  padding: 3rem 0;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  margin: 0.25rem 0;
  font-size: clamp(2rem, 6vw, 3rem);
}

.page-header p:last-child {
  color: #4b5b68;
  line-height: 1.6;
}

.eyebrow {
  color: #176b55;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.posts-section h2 {
  margin-bottom: 1rem;
}

.notice,
.post-card {
  padding: 1rem 1.25rem;
  border: 1px solid #d5dee5;
  border-radius: 0.75rem;
  background: #fff;
}

.notice {
  line-height: 1.6;
}

.error {
  border-color: #d89595;
  background: #fff8f7;
}

.error button {
  padding: 0.55rem 0.85rem;
  border: 0;
  border-radius: 0.4rem;
  color: #fff;
  background: #8b2f2f;
  cursor: pointer;
}

.error button:focus-visible {
  outline: 3px solid #17202a;
  outline-offset: 3px;
}

.post-list {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.post-card h3 {
  margin: 0 0 0.6rem;
  text-transform: capitalize;
}

.post-card p {
  margin: 0;
  color: #394956;
  line-height: 1.65;
}
```

Keep the Vite entry file from the development environment chapter. It should render `<App />` and import both `index.css` and `App.css`.

---

## Follow one request from start to finish

When `App` first renders, `status` is `loading`, so the page shows a short status message. After React commits that screen, the Effect starts the request. The component does not wait synchronously for the network before rendering.

The request code has four important steps:

1. `fetch(POSTS_URL, { signal })` starts a GET request and attaches a cancellation signal.
2. `response.ok` distinguishes a successful HTTP status from a response such as 404 or 500.
3. `response.json()` parses the body, and `isPostList` checks the shape the UI expects.
4. State updates select the empty or success view. If anything fails, the catch block selects the error view.

An API response is data from outside the app. The shape check prevents the component from assuming that every successful response contains the exact fields it needs. A larger app may use a schema validation tool, but this small check is enough to make the example's expectations visible.

---

## Render each state for the user

The JSX checks `status` and renders one relevant message or result. It does not show a blank page while waiting, and it does not display an empty list as though the request failed.

`role="status"` announces the loading message to assistive technology without interrupting the reader. `role="alert"` announces the error and retry action promptly. The posts use headings and paragraphs, and each list item has a stable key from the API's `id` field.

Avoid rendering raw API data with `dangerouslySetInnerHTML`. React escapes strings used as text, which is the right default for titles and post bodies.

---

## Retry after a failure

The Try again button is an interaction, so its handler changes React state. It clears the old message, shows the loading state, and increments `reloadCount`. Because `reloadCount` is in the Effect dependency list, React runs the Effect again and starts a fresh GET request.

Do not put a request caused by a button click in an Effect just to make the Effect run. The click handler is the right place for work that should happen because the user clicked. Here the user asks to refresh data, and the state change intentionally triggers the Effect that synchronizes the screen with the server.

---

## Clean up requests that are no longer current

The Effect creates an `AbortController` for each request. Its cleanup sets `ignoreResult` and calls `abort()`.

Cleanup runs when the component is removed and before React starts this Effect again with changed dependencies. If a request is still active, aborting it stops unnecessary work. The `ignoreResult` check also prevents a response that has already completed from changing the screen after it is no longer relevant.

The catch block ignores a cancellation. Showing "Posts could not be loaded" after the user has left the page would be misleading. Other errors, including network failures, invalid JSON, and unsuccessful HTTP responses, reach the error state.

In development, Strict Mode may start a request, clean it up, and start another request to check that the Effect has correct cleanup. This is expected. Keep the cleanup instead of disabling Strict Mode to hide the extra request.

---

## Choose this approach for the right-sized problem

Fetching in an Effect is useful for learning how a client component synchronizes with a network service. It also works for a small client-only feature when you understand the tradeoffs.

Manual Effect-based fetching does not automatically cache results, deduplicate requests shared by different screens, or load data before the browser runs the app. A larger app can use a framework's data loading support or a client-side data library for caching, retries, and request coordination. Those tools build on the same request and UI-state ideas in this chapter.

Keep read requests and user actions separate. Loading a page's data can be caused by the component becoming visible. Creating, updating, or deleting server data should usually happen in a deliberate event handler or form action, not because a component rendered. The next data chapter will cover sending changes to an API.

---

## Common mistakes

- **Treating every HTTP status as a thrown error:** check `response.ok` and create a useful error for non-success statuses.
- **Calling `response.json()` without `await`:** wait for the body to parse before checking its fields or updating state.
- **Showing the same message for loading and empty data:** model those states separately so the page explains what is happening.
- **Making the Effect function `async`:** React expects the Effect itself to return a cleanup function, not a Promise. Put an async function inside the Effect and call it.
- **Updating state after an old request finishes:** cancel the request and ignore a result after cleanup.
- **Using an array index as the list key:** prefer the stable ID supplied by the API.
- **Assuming a successful status guarantees usable data:** check the response shape before rendering it.

---

## Practice

1. Change the URL limit from five posts to eight. Confirm the page renders the additional list items without changing the JSX structure.
2. Temporarily change the URL to a path that does not exist. Confirm that the page shows an error and the Try again button. Restore the working URL afterward.
3. Add a small text input that filters the loaded titles. Give it a visible label, keep the input value in state, and derive the filtered list during render instead of copying it into another state variable.
4. Inspect the page with the browser offline, then reconnect and use Try again. Confirm that a failed request does not leave the loading message on screen.

You are ready to move on when you can explain why the request checks both `response.ok` and the JSON shape, and you can make the error state appear and recover from it.

---

## Quick questions

**Does `fetch()` reject when the server responds with 404?**

No. The Promise usually resolves with a `Response`, so check `response.ok` or `response.status` yourself.

**Why is the loading message separate from the empty message?**

Loading means the result is not ready. Empty means the request completed successfully and returned no items.

**Why is the Effect cleanup needed?**

The component may unmount or the request may become outdated. Cleanup cancels the in-progress request and prevents its result from changing current UI.

**Does Suspense automatically show its fallback for this request?**

No. A normal `fetch()` started inside an Effect does not suspend. This example uses explicit request state for loading and errors.

---

## Summary

- Use `fetch` to start a request and `await response.json()` to parse its body.
- Check `response.ok`; HTTP error statuses do not automatically reject the fetch Promise.
- Store request data and status in React state, then render loading, success, empty, or error UI.
- Validate the response shape before relying on its fields.
- Add retry behavior for recoverable failures and an Effect cleanup for outdated requests.
- Use Effect-based fetching as a small learning pattern. Larger apps often need caching, deduplication, or framework data loading.

<hr>

<p align="left"><a href="051-react-custom-hooks.md">Previous: Extract Reusable Logic with Custom Hooks</a></p>
<p align="right"><a href="053-send-data-to-apis-in-react.md">Next: Send data to APIs in React</a></p>

<hr clear="all">
