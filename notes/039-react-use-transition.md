# 039 - Keep React Interfaces Responsive with useTransition

**Course section:** Responsive React interfaces<br>
**Prerequisites:** Function components, state, event handlers, and rendering lists. See [React components](020-react-components.md), [Handling events in React](025-handling-events-in-react.md), and [Render lists with map() in React](010-rendering-lists-with-map-in-react.md).<br>
**Core idea:** `useTransition` lets React treat a state update as non-urgent rendering work. Keep the state that controls typing immediate, and mark a slower, dependent screen update as a transition so React can prioritize the next interaction.

<hr>

<a href="038-react-router.md"><img align="left" src="nav/previous-react-transitions.svg" alt="&#8592; Previous: React Router"></a>
<a href="040-forwarding-refs-in-react.md"><img align="right" src="nav/next-forwarding-refs.svg" alt="Next: Forward refs to React components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

When a screen has a large result list, changing a filter can take longer to render than typing into its search field. The search field should respond to every keystroke right away. The results can update just after that urgent interaction. React's `useTransition` helps express that priority. This chapter builds a local workshop search and explains what a transition does and what it does not do.

---

## What you will learn

- Explain the difference between an urgent update and a transition update.
- Keep a controlled text input immediate while marking dependent results as non-urgent.
- Use the `isPending` value to give feedback while React renders an update.
- Recognize when a transition is the wrong tool and choose a targeted performance fix instead.

---

## A transition is about rendering priority

React sometimes has more rendering work to do than can fit into one moment. For example, a search field may filter and display a large catalog after each keystroke. If the input and the whole catalog update have the same priority, the input can feel slow while React works on the results.

An **urgent update** should be reflected immediately because it is the direct response to an action. Typing into a controlled input is urgent. A **transition update** is a change that can wait briefly, such as showing a new result list after the input value has already changed.

`useTransition` returns two values:

- `isPending` is `true` while React is working on a transition update that has not finished displaying.
- `startTransition` marks state updates called inside its callback as non-urgent.

The callback runs immediately. React then schedules the state update at a lower priority. If the user types again while React is rendering the previous results, React can pause or restart that render and handle the urgent input update first.

This is a rendering priority feature. It does not animate the screen, wait for a network request, make a slow calculation faster, or debounce repeated changes. CSS transitions animate visual properties. React transitions decide how React schedules some state updates. The similar names describe different jobs.

---

## Build a responsive workshop search

The example uses a local catalog so you can study rendering without an API or server. It creates enough sample entries to make the result list a meaningful amount of UI work. The catalog is generated once when the module loads; typing filters that existing data.

Create or replace `src/App.jsx` with this complete component:

### `src/App.jsx`

```jsx
import { memo, useState, useTransition } from "react";
import "./App.css";

const topics = [
  "React forms",
  "Accessible menus",
  "CSS layouts",
  "API testing",
  "State management",
  "React Router",
  "Component testing",
  "JavaScript modules",
];

const levels = ["Beginner", "Intermediate", "All levels"];

const workshops = Array.from({ length: 1800 }, (_, index) => {
  const topic = topics[index % topics.length];

  return {
    id: `workshop-${index + 1}`,
    title: `${topic} - session ${String(index + 1).padStart(4, "0")}`,
    topic,
    level: levels[index % levels.length],
    duration: 30 + (index % 4) * 15,
  };
});

const WorkshopResults = memo(function WorkshopResults({ query }) {
  const normalizedQuery = query.trim().toLowerCase();
  const results = workshops.filter((workshop) => {
    const searchableText = `${workshop.title} ${workshop.topic} ${workshop.level}`;
    return searchableText.toLowerCase().includes(normalizedQuery);
  });

  if (results.length === 0) {
    return <p className="empty-state">No workshops match that search.</p>;
  }

  return (
    <>
      <p className="result-count">
        {results.length} {results.length === 1 ? "workshop" : "workshops"}
      </p>
      <ul className="workshop-list">
        {results.map((workshop) => (
          <li className="workshop-card" key={workshop.id}>
            <h2>{workshop.title}</h2>
            <p>
              {workshop.level} · {workshop.duration} minutes
            </p>
          </li>
        ))}
      </ul>
    </>
  );
});

function App() {
  const [inputValue, setInputValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSearchChange(event) {
    const nextValue = event.target.value;

    // This state controls the input, so update it urgently.
    setInputValue(nextValue);

    // The result list can wait until React has time to render it.
    startTransition(() => {
      setSearchQuery(nextValue);
    });
  }

  function clearSearch() {
    setInputValue("");

    startTransition(() => {
      setSearchQuery("");
    });
  }

  return (
    <main className="catalog-page">
      <header className="page-heading">
        <p className="eyebrow">OpenBench learning</p>
        <h1>Find a workshop</h1>
        <p>Search practical sessions by topic or experience level.</p>
      </header>

      <div className="search-controls">
        <label htmlFor="workshop-search">Search workshops</label>
        <div className="search-row">
          <input
            id="workshop-search"
            type="search"
            value={inputValue}
            onChange={handleSearchChange}
            placeholder="Try forms, router, or beginner"
            autoComplete="off"
          />
          <button type="button" onClick={clearSearch}>
            Clear search
          </button>
        </div>
        <p className="search-help">
          The text field responds immediately. The workshop list is a
          non-urgent update.
        </p>
      </div>

      <section
        className="results-section"
        aria-label="Workshop search results"
        aria-busy={isPending}
      >
        <p className="update-status" role="status" aria-live="polite">
          {isPending ? "Updating workshop results..." : "Workshop results"}
        </p>
        <WorkshopResults query={searchQuery} />
      </section>
    </main>
  );
}

export default App;
```

The input and results use separate state values for a reason. `inputValue` controls the field, so `setInputValue` runs directly in the change handler. `searchQuery` controls the result list, so its update is wrapped in `startTransition`.

`WorkshopResults` is wrapped in `memo`. When only `inputValue` changes, its `query` prop has not changed, so React can skip rendering the large list during that urgent input update. When `searchQuery` changes, React renders the new result list as transition work. The stable `id` on each item is its React key.

While React is preparing a result update, `isPending` can show the status message and `aria-busy` communicates that the results region is being updated. The previous results can remain visible until the new render is ready. A fast update may finish before the pending message is noticeable, which is normal.

Add the styles in `src/App.css`:

### `src/App.css`

```css
:root {
  font-family: Arial, sans-serif;
  color: #182230;
  background: #f4f7fb;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  margin: 0;
}

button,
input {
  font: inherit;
}

.catalog-page {
  width: min(100% - 2rem, 70rem);
  margin: 0 auto;
  padding: 3rem 0;
}

.page-heading {
  max-width: 42rem;
  margin-bottom: 2rem;
}

.page-heading h1 {
  margin: 0.25rem 0 0.5rem;
  font-size: clamp(2rem, 5vw, 3rem);
}

.page-heading p,
.search-help,
.workshop-card p {
  color: #526173;
  line-height: 1.6;
}

.eyebrow {
  margin: 0;
  color: #155eef;
  font-weight: 700;
}

.search-controls {
  max-width: 42rem;
}

.search-controls label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.search-row {
  display: flex;
  gap: 0.75rem;
}

.search-row input {
  flex: 1;
  min-width: 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid #a9b7c8;
  border-radius: 0.5rem;
  background: white;
  color: inherit;
}

.search-row input:focus-visible,
.search-row button:focus-visible {
  outline: 3px solid #84adff;
  outline-offset: 2px;
}

.search-row button {
  padding: 0.7rem 1rem;
  border: 1px solid #a9b7c8;
  border-radius: 0.5rem;
  background: white;
  color: inherit;
  cursor: pointer;
}

.search-help {
  margin: 0.5rem 0 1.5rem;
  font-size: 0.9rem;
}

.update-status,
.result-count {
  color: #526173;
  font-size: 0.95rem;
}

.results-section[aria-busy="true"] .update-status {
  color: #155eef;
  font-weight: 700;
}

.workshop-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 1rem;
  max-height: 36rem;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
}

.workshop-card {
  min-height: 7rem;
  padding: 1rem;
  border: 1px solid #d5deea;
  border-radius: 0.75rem;
  background: white;
}

.workshop-card h2 {
  margin: 0;
  font-size: 1.05rem;
}

.workshop-card p {
  margin: 0.5rem 0 0;
  font-size: 0.9rem;
}

.empty-state {
  padding: 1rem;
  border: 1px dashed #a9b7c8;
  border-radius: 0.5rem;
}

@media (max-width: 32rem) {
  .catalog-page {
    padding: 2rem 0;
  }

  .search-row {
    align-items: stretch;
    flex-direction: column;
  }
}
```

The styles provide a responsive grid and a visible keyboard focus ring. The only status behavior comes from React state; no animation package or CSS transition is needed for this feature.

---

## Run and test the example

Use the JavaScript React project from the development environment chapter. From its project folder, start the local server:

```bash
npm run dev
```

Open the local address printed by the command. Try these checks:

1. Type `forms`. The input should show every keystroke immediately, and the list should narrow to form sessions.
2. Replace the text quickly with `router`. The field should remain responsive while the results update.
3. Search for `no-such-topic`. The list should show the empty-state message.
4. Select **Clear search**. The input clears immediately and the full result list returns.
5. Use the keyboard to focus the search field and button. Both should have a visible focus outline.

The browser or computer may render the sample list quickly. `isPending` is feedback for actual pending React work, not a delay that the example forces. React transitions should not be judged by whether a spinner is visible on every device.

---

## When to use a transition

Use `useTransition` when a user action causes a React render that can wait behind a more immediate interaction. Common examples include switching a heavy tab panel, showing a large local result list, or changing a complex visualization after a control changes.

Do not mark every state update as non-urgent. Keep state that must respond immediately, especially a controlled text input, outside the transition. State updates inside the callback are the ones React can prioritize as transition work:

```jsx
startTransition(() => {
  setSelectedReport(nextReport);
});
```

If you need to call the API outside a component or do not need `isPending`, React also exports a standalone `startTransition` function. In a component, `useTransition` is useful when the UI should show a pending state.

---

## What a transition does not solve

A transition does not make the underlying work faster. React can pause its rendering work to handle a more urgent update, but it cannot interrupt an ordinary JavaScript calculation in the middle of that calculation. If building the filtered data itself is expensive, optimize the algorithm, avoid repeated work, or move genuinely CPU-heavy work to a Web Worker.

A transition is also not a debounce. Debouncing waits until input has stopped changing for a chosen period before running work. A transition allows React to prioritize rendering when an update is requested. They solve different problems and can be used together when a feature needs both.

For a very long result list, rendering thousands of DOM nodes can still be expensive. List virtualization renders only the rows near the viewport. Measure the actual bottleneck before adding a worker, virtualization library, or another optimization.

`isPending` is not a generic network loading flag. It describes React transition work. For a network request, model request status separately and handle loading, success, and error states according to that request's behavior.

---

## Common mistakes

### Putting the input value inside the transition

If `setInputValue(nextValue)` is wrapped in `startTransition`, React treats the state controlling the field as non-urgent. Controlled text inputs cannot be controlled by a transition update. Keep the input setter in the event handler and transition only the dependent view state.

### Expecting the callback to run later

`startTransition` calls its callback immediately. It marks synchronous state updates in that callback as non-urgent; it is not a timer and it does not wait for a later event.

### Using a transition to fix a slow calculation or request

Transition scheduling can keep React rendering responsive, but it does not speed up a long synchronous function or make a server reply arrive sooner. Profile the calculation, choose an appropriate data strategy, and represent request status separately.

### Calling the Hook conditionally

Call `useTransition` at the top level of a component, alongside other Hooks. Do not call it inside an event handler, loop, or condition. Call the returned `startTransition` function from the event handler instead.

---

## Practice

1. Add a topic `<select>` and keep its selected value responsive. Put only the update that changes the results into `startTransition`. Confirm the selected option changes immediately.
2. Add a result count for the current query. Make sure the count and list are based on the same `searchQuery`, so they update together.
3. Try the same feature with a small catalog. Notice that the pending message may appear too briefly to see. Explain why that does not mean the Hook is broken.

You are done when the control responds immediately, the results follow its value, and the page clearly distinguishes an empty result from a pending update.

---

## Quick self-check

**Should a controlled search input be updated inside `startTransition`?**

No. Update the input state urgently. Transition a separate state value that controls the slower results view.

**Does `useTransition` animate the old and new content?**

No. It changes the priority React gives to rendering state updates. Use CSS or an animation tool when you need a visual motion effect.

**Does `isPending` mean the server request is still running?**

Not by itself. It reports pending React transition work. Track network request status separately when the feature loads data from a server.

**Why can the previous results remain on screen while typing?**

React can keep the current committed view visible while it prepares the lower-priority result update. That lets the input respond first.

---

## Summary

- Use a transition for a state update whose rendered result can wait behind an urgent interaction.
- Keep controlled input state urgent and put a separate results or view update inside `startTransition`.
- Use `isPending` to report pending React rendering work, not as a network loading indicator.
- Transitions improve scheduling, not raw calculation speed, network speed, or DOM size.
- Measure a real bottleneck before adding debouncing, a Web Worker, or list virtualization.

<hr>

<a href="038-react-router.md"><img align="left" src="nav/previous-react-transitions.svg" alt="&#8592; Previous: React Router"></a>
<a href="040-forwarding-refs-in-react.md"><img align="right" src="nav/next-forwarding-refs.svg" alt="Next: Forward refs to React components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
