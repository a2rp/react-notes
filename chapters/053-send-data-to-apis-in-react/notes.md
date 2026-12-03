# 053 - Send Data to APIs in React

**Course section:** Working with API data<br>
**Prerequisites:** React components, controlled forms, state, and browser requests. See [React components](020-react-components.md), [React forms](026-react-forms.md), [Manage component state with useState](044-react-use-state.md), and [Fetch API data in React](052-fetch-api-data-in-react.md).<br>
**Core idea:** A write request is an asynchronous user action. Validate input, send the right HTTP method, keep the interface honest while it is pending, and update React state only when the request succeeds.

<hr>

<p align="left"><a href="052-fetch-api-data-in-react.md">Previous: Fetch API data in React</a></p>
<p align="right"><a href="054-error-boundaries-and-recovery-ui.md">Next: Error boundaries and recovery UI</a></p>

<hr clear="all">

In the previous chapter, the app read posts from a server. This chapter adds the other everyday part of an API feature: sending a change back. You will build a small posts manager where a person can create a post, edit one, or delete one. The screen will show what is happening while each request runs and explain a failure without losing the person's input.

The example uses the browser's `fetch` function and React state. It does not require a request library.

---

## What you will learn

- Choose `POST`, `PATCH`, and `DELETE` for common data changes.
- Send JSON with the correct request headers and body.
- Disable conflicting controls while one change is pending.
- Update the visible list only after a successful response.
- Show useful success and error messages, and preserve a form after failure.
- Understand why a demo API may not persist changes.

---

## Read and write requests

An API usually gives a resource a URL. For example, `/posts` represents a collection and `/posts/12` represents one post. The request method explains the action:

| Method | Common use | Example |
| --- | --- | --- |
| `GET` | Read data | `GET /posts` |
| `POST` | Create a resource in a collection | `POST /posts` |
| `PATCH` | Change selected fields | `PATCH /posts/12` |
| `PUT` | Replace a resource with a complete representation | `PUT /posts/12` |
| `DELETE` | Remove a resource | `DELETE /posts/12` |

Use the API contract for the service you are calling. Some APIs use different routes or method conventions. For a partial edit, `PATCH` is usually a better fit than `PUT` because the request only contains fields being changed.

## A write request has several stages

Treat a submit as a sequence with visible states:

1. Check the form data in the browser so the person can fix obvious mistakes quickly.
2. Mark the relevant action as pending and prevent duplicate submissions.
3. Send the request with the method, headers, and body the API expects.
4. Check `response.ok`. A failed HTTP status still resolves the `fetch` promise.
5. Read a response body only when the endpoint returns one.
6. Update React state after success, or show an error and keep the user's values after failure.

Do not assume that a request succeeded just because `fetch` returned a response. Network failures reject the promise, while statuses such as 400 or 500 need an explicit `response.ok` check.

## Build a posts manager

Create or replace `src/App.jsx` with the component below. It loads a few sample posts, then supports create, edit, and delete actions. Each action sends a real HTTP request to a public practice endpoint.

### `src/App.jsx`

```jsx
import { useEffect, useState } from 'react';
import './App.css';

const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=5';
const API_ROOT = 'https://jsonplaceholder.typicode.com/posts';

async function readJsonResponse(response) {
  if (!response.ok) {
    throw new Error(`The server returned status ${response.status}.`);
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

function makeClientKey() {
  return globalThis.crypto.randomUUID();
}

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loadState, setLoadState] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [reloadNumber, setReloadNumber] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editingKey, setEditingKey] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [feedback, setFeedback] = useState({ kind: '', message: '' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      setLoadState('loading');
      setLoadError('');

      try {
        const response = await fetch(POSTS_URL, {
          signal: controller.signal,
        });
        const data = await readJsonResponse(response);

        if (!Array.isArray(data)) {
          throw new Error('The server returned an unexpected post list.');
        }

        setPosts(
          data.map((post) => ({
            ...post,
            clientKey: `server-${post.id}`,
          }))
        );
        setLoadState('success');
      } catch (error) {
        if (error.name === 'AbortError') return;
        setLoadError(getErrorMessage(error));
        setLoadState('error');
      }
    }

    loadPosts();
    return () => controller.abort();
  }, [reloadNumber]);

  function resetForm() {
    setTitle('');
    setBody('');
    setEditingKey(null);
  }

  function startEditing(post) {
    setTitle(post.title);
    setBody(post.body);
    setEditingKey(post.clientKey);
    setFeedback({ kind: '', message: '' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pendingAction) return;

    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || !cleanBody) {
      setFeedback({ kind: 'error', message: 'Add a title and message first.' });
      return;
    }

    const existingPost = posts.find((post) => post.clientKey === editingKey);
    const isEditing = Boolean(existingPost);
    const actionName = isEditing ? `update-${existingPost.clientKey}` : 'create';
    const payload = { title: cleanTitle, body: cleanBody, userId: 1 };

    setPendingAction(actionName);
    setFeedback({ kind: '', message: '' });

    try {
      const response = await fetch(
        isEditing ? `${API_ROOT}/${existingPost.id}` : API_ROOT,
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json; charset=UTF-8' },
          body: JSON.stringify(payload),
        }
      );
      const savedPost = await readJsonResponse(response);

      if (!savedPost || typeof savedPost !== 'object') {
        throw new Error('The server did not return the saved post.');
      }

      if (isEditing) {
        setPosts((currentPosts) =>
          currentPosts.map((post) =>
            post.clientKey === existingPost.clientKey
              ? { ...post, ...savedPost, clientKey: existingPost.clientKey }
              : post
          )
        );
        setFeedback({ kind: 'success', message: 'Post updated.' });
      } else {
        setPosts((currentPosts) => [
          { ...savedPost, clientKey: makeClientKey() },
          ...currentPosts,
        ]);
        setFeedback({ kind: 'success', message: 'Post created.' });
      }

      resetForm();
    } catch (error) {
      setFeedback({ kind: 'error', message: getErrorMessage(error) });
    } finally {
      setPendingAction(null);
    }
  }

  async function handleDelete(post) {
    if (pendingAction) return;
    if (!window.confirm(`Delete “${post.title}”?`)) return;

    const actionName = `delete-${post.clientKey}`;
    setPendingAction(actionName);
    setFeedback({ kind: '', message: '' });

    try {
      const response = await fetch(`${API_ROOT}/${post.id}`, {
        method: 'DELETE',
      });
      await readJsonResponse(response);
      setPosts((currentPosts) =>
        currentPosts.filter((item) => item.clientKey !== post.clientKey)
      );
      if (editingKey === post.clientKey) resetForm();
      setFeedback({ kind: 'success', message: 'Post deleted.' });
    } catch (error) {
      setFeedback({ kind: 'error', message: getErrorMessage(error) });
    } finally {
      setPendingAction(null);
    }
  }

  const isBusy = pendingAction !== null;

  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">OpenBench community</p>
        <h1>Post manager</h1>
        <p>Create a note, revise it, or remove it from the list.</p>
      </header>

      <section className="editor" aria-labelledby="editor-title">
        <h2 id="editor-title">{editingKey ? 'Edit a post' : 'Write a post'}</h2>
        <form onSubmit={handleSubmit}>
          <label htmlFor="post-title">Title</label>
          <input
            id="post-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={80}
            required
            disabled={isBusy}
          />

          <label htmlFor="post-body">Message</label>
          <textarea
            id="post-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={4}
            maxLength={500}
            required
            disabled={isBusy}
          />

          <div className="form-actions">
            <button type="submit" disabled={isBusy}>
              {pendingAction === 'create'
                ? 'Creating...'
                : editingKey && pendingAction?.startsWith('update-')
                  ? 'Saving...'
                  : editingKey
                    ? 'Save changes'
                    : 'Create post'}
            </button>
            {editingKey && (
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
                disabled={isBusy}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>

        {feedback.message && (
          <p
            className={`feedback ${feedback.kind}`}
            role={feedback.kind === 'error' ? 'alert' : 'status'}
          >
            {feedback.message}
          </p>
        )}
      </section>

      <section className="posts-section" aria-labelledby="posts-title">
        <div className="section-heading">
          <h2 id="posts-title">Community posts</h2>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setReloadNumber((number) => number + 1)}
            disabled={isBusy || loadState === 'loading'}
          >
            Reload list
          </button>
        </div>

        {loadState === 'loading' && <p role="status">Loading posts...</p>}
        {loadState === 'error' && (
          <div className="feedback error" role="alert">
            <p>Posts could not be loaded: {loadError}</p>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setReloadNumber((number) => number + 1)}
            >
              Try again
            </button>
          </div>
        )}
        {loadState === 'success' && posts.length === 0 && (
          <p>No posts yet. Add the first one above.</p>
        )}
        {loadState === 'success' && posts.length > 0 && (
          <ul className="post-list">
            {posts.map((post) => {
              const deleting = pendingAction === `delete-${post.clientKey}`;

              return (
                <li className="post-card" key={post.clientKey}>
                  <div>
                    <h3>{post.title}</h3>
                    <p>{post.body}</p>
                  </div>
                  <div className="post-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => startEditing(post)}
                      disabled={isBusy}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => handleDelete(post)}
                      disabled={isBusy}
                    >
                      {deleting ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
```

## Style the manager

Replace `src/App.css` with the following basic responsive styling. The HTML remains usable even if styles fail to load.

### `src/App.css`

```css
:root {
  font-family: system-ui, sans-serif;
  color: #172033;
  background: #f3f6fb;
  font-synthesis: none;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  margin: 0;
}

button,
input,
textarea {
  font: inherit;
}

button {
  min-height: 2.75rem;
  padding: 0.55rem 0.9rem;
  border: 0;
  border-radius: 0.55rem;
  color: white;
  background: #2459c4;
  cursor: pointer;
}

button:disabled {
  cursor: wait;
  opacity: 0.65;
}

button:focus-visible,
input:focus-visible,
textarea:focus-visible {
  outline: 3px solid #91b7ff;
  outline-offset: 2px;
}

.page-shell {
  width: min(100% - 2rem, 56rem);
  margin: 0 auto;
  padding: 3rem 0;
}

.page-heading {
  margin-bottom: 1.5rem;
}

.page-heading h1,
.page-heading p,
.editor h2,
.posts-section h2,
.post-card h3,
.post-card p {
  margin-top: 0;
}

.eyebrow {
  color: #425f94;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.editor,
.post-card {
  padding: 1.25rem;
  border: 1px solid #d6deec;
  border-radius: 0.9rem;
  background: white;
  box-shadow: 0 0.4rem 1.3rem rgb(21 40 75 / 6%);
}

.editor form {
  display: grid;
  gap: 0.55rem;
}

.editor label {
  margin-top: 0.5rem;
  font-weight: 650;
}

.editor input,
.editor textarea {
  width: 100%;
  padding: 0.7rem;
  border: 1px solid #aebbd0;
  border-radius: 0.5rem;
  color: inherit;
  background: white;
}

.form-actions,
.post-actions,
.section-heading {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.form-actions {
  margin-top: 0.5rem;
}

.section-heading {
  justify-content: space-between;
  margin: 2rem 0 1rem;
}

.section-heading h2 {
  margin-bottom: 0;
}

.secondary-button {
  border: 1px solid #9aabc4;
  color: #173764;
  background: #edf3fc;
}

.danger-button {
  background: #a32c36;
}

.feedback {
  margin: 1rem 0 0;
  padding: 0.75rem 0.9rem;
  border-radius: 0.55rem;
}

.feedback.success {
  color: #16542e;
  background: #e3f5e9;
}

.feedback.error {
  color: #7e2028;
  background: #fff0f0;
}

.post-list {
  display: grid;
  gap: 0.8rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.post-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.post-card h3 {
  margin-bottom: 0.4rem;
}

.post-card p {
  margin-bottom: 0;
  line-height: 1.55;
  white-space: pre-wrap;
}

.post-actions {
  flex: 0 0 auto;
}

@media (max-width: 38rem) {
  .page-shell {
    padding: 1.5rem 0;
  }

  .post-card {
    flex-direction: column;
  }

  .post-actions {
    align-self: flex-end;
  }
}
```

## Follow one create request

The form is controlled: `title` and `body` are React state, and each input updates its value in `onChange`. The browser's `required` and `maxLength` attributes provide basic checks. The handler trims whitespace again because a field containing only spaces should not become a valid post.

When the form is submitted, the code sends a JSON body:

```js
const response = await fetch(API_ROOT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=UTF-8' },
  body: JSON.stringify({ title, body, userId: 1 }),
});
```

`JSON.stringify` turns a JavaScript object into JSON text. The `Content-Type` header tells the server how to interpret that text. After checking the status and reading the response, the code adds the returned post to React state. It does not add the post before the request succeeds.

## Follow an edit and delete

Editing uses `PATCH` and includes only the fields being changed. The component merges the returned resource into the matching item and preserves its `clientKey`, which React uses as the stable list key.

Deleting uses `DELETE` and updates the list only after the server reports success. The confirmation gives the person a chance to cancel before an irreversible action. A production app may use a designed confirmation dialog that supports keyboard focus and accessible naming.

The `pendingAction` state identifies the current write. While it is set, the form and other edit/delete buttons are disabled. This prevents accidental duplicate submits and avoids overlapping writes in this small example. A larger app may track pending state per item so unrelated rows can still be edited.

## Keep errors and feedback useful

The example handles common cases in a predictable way:

- A network error becomes an error message from the `catch` block.
- An HTTP error becomes an exception after `response.ok` is checked.
- The form is reset only after a successful create or update. If the request fails, the typed values remain available to correct or retry.
- A success message confirms the action. The `role="status"` message is announced politely by assistive technology; errors use `role="alert"` so they are announced promptly.
- Delete has its own pending label, so the person can see which operation is in progress.

Avoid displaying raw server stack traces or private details. Convert technical errors into a helpful message, and log diagnostic information through the application's appropriate development or monitoring tools.

## The demo API does not save your changes

The example endpoint is a practice service. It returns realistic responses for `POST`, `PATCH`, and `DELETE`, but it does not permanently store those changes. The component updates its local React state after a successful response, so the change appears until the page reloads. Reloading asks the service for its original sample posts again.

The practice service may also return the same sample identifier for multiple created items. The example therefore gives every rendered item a separate `clientKey` for React's list rendering. In a real application, use the stable unique identifier returned by your own API, and follow its rules for authorization, validation, and persistence.

## Updating the screen: wait or update optimistically

This chapter waits for a successful response before showing a create, edit, or delete as complete. This is often the clearest pattern for a beginner and is appropriate when correctness matters more than an instant appearance.

An **optimistic update** changes the UI before the server confirms the operation. It can make an interface feel faster, but the app must restore the previous state if the request fails. Use it when the operation is likely to succeed and the rollback behavior is clear. Do not confuse a temporary optimistic display with proof that a server saved the data.

## Common mistakes

- **Forgetting to check `response.ok`:** a 404 or 500 response does not automatically enter `catch`.
- **Sending a plain object as `body`:** convert it with `JSON.stringify` and set the JSON content type.
- **Resetting the form before the request succeeds:** this discards the person's input if the network fails.
- **Removing a row before delete succeeds:** the server may reject the operation, leaving the interface misleading.
- **Using an array index as a key:** inserted or removed rows can then be matched to the wrong component. Use a stable resource key.
- **Allowing multiple writes to race:** overlapping changes may finish in an unexpected order. Disable related controls or track pending state carefully.
- **Assuming browser validation protects the server:** a user can bypass it. Validate all important rules on the server too.
- **Putting an API secret in frontend code:** browser code is visible to its users. Keep private credentials on a server.

## Practice

1. Change the form to enforce a minimum title length and show a helpful message before sending a request.
2. Add a character count below the message field.
3. Make the delete confirmation show the post title, then test cancel and confirm.
4. Disable only the row being edited instead of every action, and explain how you prevent two writes to the same post from racing.
5. Replace the practice endpoint with a server you control. Confirm that created data is still present after a page reload.

## Check your understanding

1. Why does the create request use both `JSON.stringify` and a `Content-Type` header?
2. Why should the code inspect `response.ok` after `fetch`?
3. What should remain in the form if an update fails?
4. Why does the example use `PATCH` for editing a few fields?
5. What is the difference between a React state update and data saved by the server?

You are ready to continue when you can create, edit, and delete an item, explain what the UI shows while a request is pending, and describe what happens when the server rejects a change.

---

## Summary

- Use the method and route specified by the API. Common choices are `POST` to create, `PATCH` to change selected fields, and `DELETE` to remove a resource.
- Send JSON with `JSON.stringify` and an appropriate `Content-Type` header.
- Check `response.ok` because HTTP error statuses do not automatically reject a Fetch promise.
- Show pending, success, and error feedback. Keep the user's form values when a write fails.
- Change the rendered list only when the operation succeeds, unless you deliberately implement an optimistic update and rollback.
- Browser validation helps the user, but the server must enforce important rules.
- A practice API can fake writes. Confirm persistence against the real service your application uses.

<hr>

<p align="left"><a href="052-fetch-api-data-in-react.md">Previous: Fetch API data in React</a></p>
<p align="right"><a href="054-error-boundaries-and-recovery-ui.md">Next: Error boundaries and recovery UI</a></p>

<hr clear="all">
