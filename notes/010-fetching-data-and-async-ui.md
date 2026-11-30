# 010 - Fetching Data and Handling Async UI States

> **Level:** Beginner - **Section:** Common application features - **Prerequisites:** Chapters 005, 006, and 009
>
> **Goal:** Load server data safely, show useful UI while a request is pending, and handle success, empty results, failure, cancellation, and retry.

## What you will learn

- How to fetch JSON and check whether an HTTP request succeeded.
- How to represent idle, loading, success, empty, and error states.
- How to cancel an outdated request when its inputs change or the component is removed.
- How to prevent an older response from replacing newer data.
- When a request belongs in an Effect and when it belongs in an event handler.
- How to show accessible progress and error messages.

---

## 1. Treat an API request as an asynchronous state transition

A network request takes time and can succeed, return no results, or fail. Give the interface a clear state for each outcome instead of rendering a blank page while waiting.

A practical request state machine is:

| State | What the UI can show |
| --- | --- |
| Idle | Ask the user to choose or search for something |
| Loading | Show progress and avoid presenting old results as current |
| Success with data | Render the returned data |
| Success with no data | Show a useful empty state |
| Error | Explain that the request failed and offer an appropriate next step |

For a collection endpoint, an empty array is a successful response with no matching items. It is different from a failed request. Keep these cases distinct so the user does not mistake an empty result for a server error.

---

## 2. Fetch when a displayed resource changes

When a page should load a resource for the current user ID, route, or selected item, an Effect can synchronize the displayed data with that changing input. This example uses a result object with an explicit status and user ID:

~~~jsx
import { useEffect, useState } from "react";

export default function UserProfile({ userId }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({
    userId: null,
    status: "idle",
    data: null,
    error: null,
  });

  useEffect(() => {
    if (userId === null || userId === undefined) {
      return;
    }

    const controller = new AbortController();

    setResult({
      userId,
      status: "loading",
      data: null,
      error: null,
    });

    async function loadUser() {
      try {
        const response = await fetch(
          "/api/users/" + encodeURIComponent(userId),
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Request failed with status " + response.status);
        }

        const user = await response.json();

        if (
          !user ||
          typeof user.name !== "string" ||
          typeof user.email !== "string"
        ) {
          throw new Error("The server returned an invalid user.");
        }

        if (controller.signal.aborted) {
          return;
        }

        setResult({
          userId,
          status: "success",
          data: user,
          error: null,
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setResult({
          userId,
          status: "error",
          data: null,
          error:
            error instanceof Error
              ? error.message
              : "Could not load the user.",
        });
      }
    }

    loadUser();
    return () => controller.abort();
  }, [userId, attempt]);

  if (userId === null || userId === undefined) {
    return <p>Select a user to see the profile.</p>;
  }

  if (result.userId !== userId || result.status === "loading") {
    return <p role="status">Loading profile...</p>;
  }

  if (result.status === "error") {
    return (
      <section>
        <p role="alert">Could not load this profile: {result.error}</p>
        <button type="button" onClick={() => setAttempt((count) => count + 1)}>
          Try again
        </button>
      </section>
    );
  }

  if (result.status === "success") {
    return (
      <article>
        <h1>{result.data.name}</h1>
        <p>{result.data.email}</p>
      </article>
    );
  }

  return null;
}
~~~

The request starts on the first render with a userId and whenever userId or attempt changes. The cleanup aborts the previous request before the Effect synchronizes with a new ID, and it also aborts if the component is removed. Checking the signal before storing a result guards against work that has already completed while the old request was being cancelled. The result also records which user it belongs to, so a render for a new user does not briefly display the previous user's data.

The attempt value provides a simple retry trigger. Increasing it starts the Effect again for the same user ID. In a larger application, retry behavior, caching, and request deduplication are usually better handled by the router, framework, or a data-fetching library.

The code checks response.ok because fetch does not reject just because the server returned an HTTP error such as 404 or 500. It rejects for failures such as a network problem or an aborted request. It also checks that the response data has the expected basic shape; adapt that check to the API contract your application uses.

---

## 3. Render every request state clearly

The example distinguishes its states before rendering the profile. For a collection, handle the empty array inside the success case:

~~~jsx
function ProductResults({ status, products, error }) {
  if (status === "loading") {
    return <p role="status">Loading products...</p>;
  }

  if (status === "error") {
    return <p role="alert">Could not load products: {error}</p>;
  }

  if (status === "success" && products.length === 0) {
    return <p>No products matched your search.</p>;
  }

  if (status === "success") {
    return (
      <ul>
        {products.map((product) => (
          <li key={product.id}>{product.name}</li>
        ))}
      </ul>
    );
  }

  return <p>Enter a search to find products.</p>;
}
~~~

Use role="status" for a non-urgent progress message that assistive technology can announce. Use role="alert" for an important error that needs the user's attention. Keep the message in the page rather than relying only on a spinner or a color change.

Decide what should happen to old data while a new request is loading. For a small search, clearing old results prevents them from being mistaken for the current query. Some interfaces deliberately keep previous results visible and label them as stale while refreshing. Make that choice explicit in the result state and UI.

---

## 4. Abort outdated requests and protect against race conditions

Requests may finish in a different order from the order they started. For example, the user selects profile 12 and then profile 18. If request 12 finishes last and updates state, the page could show profile 12 under profile 18's heading.

Use an AbortController for fetch requests that should stop when their input changes or their component goes away:

1. Create a new controller for the request.
2. Pass controller.signal to fetch.
3. Return cleanup that calls controller.abort().
4. Ignore the expected cancellation in the catch block.

Aborting cancels the browser request when possible. Some asynchronous libraries do not support AbortSignal; for those, use a cleanup flag and check it before applying the result:

~~~jsx
useEffect(() => {
  let ignore = false;

  loadFromLibrary(userId).then((user) => {
    if (!ignore) {
      setUser(user);
    }
  });

  return () => {
    ignore = true;
  };
}, [userId]);
~~~

Use one cancellation strategy that matches the API. Do not show an aborted request as a user-facing failure. Cancellation prevents stale results from changing the UI; it does not guarantee the server never received or processed the request.

In development Strict Mode, React may start an Effect, clean it up, then start it again to check cleanup behavior. A cancelled duplicate read during this check is expected. Do not use this Effect pattern for a purchase or other one-time write; put user-triggered writes in the event handler.

---

## 5. Put each request in the right place

Use an Effect for a read that should stay synchronized with a displayed resource, such as the profile for the current userId. When a user presses Save, submits a form, or buys an item, perform that mutation in the event handler because the request is caused by that action.

A mutation handler should represent its own pending and error states. For example:

~~~jsx
async function handleSave(event) {
  event.preventDefault();
  setSaveStatus({ status: "saving", error: null });

  try {
    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });

    if (!response.ok) {
      throw new Error("Save failed with status " + response.status);
    }

    setSaveStatus({ status: "saved", error: null });
  } catch (error) {
    setSaveStatus({
      status: "error",
      error: error instanceof Error ? error.message : "Could not save.",
    });
  }
}
~~~

Attach the function to the form's onSubmit and disable or label the submit button while saving. Do not start a purchase or form mutation from an Effect that watches a boolean such as shouldSave. An Effect may run again as part of development checks or when dependencies change.

---

## 6. Handle common API and UI problems

- **Assuming every response is successful:** check response.ok before reading a success body. A 404 response still fulfills fetch.
- **Showing a blank screen while waiting:** render a loading state, and keep it accessible with a status message.
- **Confusing no matches with an error:** an empty array is a successful result. Render a specific empty state.
- **Letting an older request win:** cancel obsolete requests or ignore their results during cleanup.
- **Showing cancellation as an error:** check whether the request was aborted before updating error state.
- **Rendering the previous resource under a new selection:** associate result data with its request key, as the profile example does.
- **Assuming JSON always has the expected shape:** handle invalid JSON and validate important fields before rendering.
- **Fetching on every keystroke without planning for it:** use an explicit submit or a deliberate debounce for type-ahead search. Do not send unnecessary requests because the UI happens to rerender.
- **Putting POST, PUT, or DELETE actions in an Effect:** handle them in the user event that initiated the action.
- **Ignoring CORS or authentication errors:** the browser may block a cross-origin request unless the server allows it. Authentication and authorization must be enforced by the server; hiding a button in React is not security.
- **Hand-building data infrastructure for a large app:** Effects do not provide caching, request deduplication, preloading, retries, or server rendering by themselves. Prefer the framework or data layer already used by the application when those features matter.

---

## 7. Practice and quick answers

### Practice

Build a page that loads a list of books for a selected category.

1. Store the selected category in state or receive it as a prop.
2. Fetch the category's books and include the category in the Effect dependencies.
3. Check response.ok and handle an invalid response body.
4. Show idle, loading, success, empty, and error states.
5. Abort the previous request when the category changes or the component is removed.
6. Add a retry action that causes the request to run again.
7. Add a form that creates a book, and send its POST request from the submit handler.
8. Verify that changing categories quickly never displays the wrong category's books.

### Quick answers

**Does fetch throw for a 404 response?**

No. It normally resolves with a Response. Check response.ok or response.status and handle unsuccessful HTTP responses explicitly.

**Why is loading different from empty?**

Loading means the request has not finished. Empty means it succeeded and returned no items.

**Why abort in cleanup?**

It stops work that is no longer relevant when the requested resource changes or the component is removed.

**Should all fetching use an Effect?**

No. Fetch a displayed resource in response to its current inputs. Put a request caused by a specific click or form submission in that event handler. For larger apps, use the data-loading tools provided by the framework or router.

**Can an aborted request still reach the server?**

Cancellation tells the browser to stop waiting or transferring when possible. It cannot guarantee that a server has not already received or processed the request. Do not treat abort as undoing a write.

## Key points

- Model async UI explicitly: idle, loading, success, empty, and error.
- Check response.ok; a completed HTTP error is not the same as a network failure.
- Abort obsolete reads and prevent stale results from replacing current data.
- Use Effects to synchronize reads with displayed resource inputs and event handlers for user-triggered writes.
- Show accessible progress and failure messages.
- Prefer a framework or data library when an app needs caching, retries, request deduplication, or server rendering.

## Official references

- [React: You might not need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React: useEffect reference](https://react.dev/reference/react/useEffect)
- [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN: AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
