# 050 - Cache Calculated Values with useMemo

**Course section:** State and reusable React logic<br>
**Prerequisites:** Function components, state, arrays, and rendering lists. See [React components](020-react-components.md), [Render lists with map() in React](010-rendering-lists-with-map-in-react.md), [Manage component state with useState](044-react-use-state.md), and [Keep callback props stable with useCallback](049-react-use-callback.md).<br>
**Core idea:** `useMemo` reuses the result of a pure calculation while its dependencies stay the same. Use it when recalculating a value is expensive or when a stable array or object prop helps a memoized child skip unnecessary work.

<hr>

<a href="049-react-use-callback.md"><img align="left" src="nav/previous-react-use-memo.svg" alt="&#8592; Previous: Keep callback props stable with useCallback"></a>
<a href="051-react-custom-hooks.md"><img align="right" src="nav/next-react-custom-hooks.svg" alt="Next: Extract reusable logic with custom Hooks &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A component often calculates values from its props or state, such as a filtered list or a total. Most small calculations are fast and should stay simple. If a calculation is costly, or its new array or object reference makes a memoized child render again without a meaningful data change, `useMemo` can reuse the previous result. This chapter builds a searchable workshop schedule and shows both the benefit and the limits of that cache.

---

## What you will learn

- Explain what value `useMemo` returns and when it recalculates.
- Set dependencies for a calculation that reads state or props.
- Keep an array reference stable for a memoized child.
- Keep calculations pure and avoid mutating source data.
- Decide when a normal calculation is simpler and fast enough.

---

## What `useMemo` returns

`useMemo` takes a calculation function and a dependency list:

```jsx
const result = useMemo(() => calculateValue(input), [input]);
```

React calls the calculation during the first render. On later renders, it compares each dependency with its previous value. If every dependency is unchanged, React returns the saved result. If a dependency changed, React runs the calculation and saves the new result.

The calculation function should be pure: for the same inputs, it should return the same result and should not change data outside itself. `useMemo` does not make a value state. It is a performance cache, and your component must still work if React recalculates the value.

For a small, cheap calculation, write it directly:

```jsx
const itemCount = items.length;
```

Do not add `useMemo` just because a value is calculated during rendering. First identify costly work or a reference that matters to a memoized child.

---

## Build a searchable workshop schedule

Replace `src/App.jsx` in your React practice app with this example. Searching and selecting a track derive a visible list. The guide button changes separate UI state; it should not require recalculating that list.

**`src/App.jsx`**

```jsx
import { memo, useMemo, useState } from "react";
import "./App.css";

const sessions = [
  {
    id: 1,
    title: "Build an accessible sign-up form",
    track: "Web basics",
    startsAt: "09:00",
  },
  {
    id: 2,
    title: "Make a React schedule board",
    track: "React",
    startsAt: "10:30",
  },
  {
    id: 3,
    title: "Style cards for small screens",
    track: "Web basics",
    startsAt: "12:00",
  },
  {
    id: 4,
    title: "Manage form state in React",
    track: "React",
    startsAt: "13:30",
  },
];

const SessionList = memo(function SessionList({ items }) {
  if (items.length === 0) {
    return <p role="status">No sessions match these filters.</p>;
  }

  return (
    <ul className="session-list" aria-label="Matching workshop sessions">
      {items.map((session) => (
        <li className="session-card" key={session.id}>
          <div>
            <h2>{session.title}</h2>
            <p>{session.track}</p>
          </div>
          <time dateTime={session.startsAt}>{session.startsAt}</time>
        </li>
      ))}
    </ul>
  );
});

export default function App() {
  const [query, setQuery] = useState("");
  const [selectedTrack, setSelectedTrack] = useState("All tracks");
  const [showGuide, setShowGuide] = useState(false);

  const visibleSessions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return sessions
      .filter((session) => {
        const matchesQuery = session.title
          .toLowerCase()
          .includes(normalizedQuery);
        const matchesTrack =
          selectedTrack === "All tracks" || session.track === selectedTrack;

        return matchesQuery && matchesTrack;
      })
      .sort((first, second) => first.startsAt.localeCompare(second.startsAt));
  }, [query, selectedTrack]);

  return (
    <main className="schedule">
      <header className="schedule__header">
        <div>
          <p className="schedule__eyebrow">OpenBench workshop</p>
          <h1>Session schedule</h1>
        </div>
        <button
          type="button"
          aria-expanded={showGuide}
          aria-controls="schedule-guide"
          onClick={() => setShowGuide((visible) => !visible)}
        >
          {showGuide ? "Hide guide" : "Show guide"}
        </button>
      </header>

      <p id="schedule-guide" className="schedule__guide" hidden={!showGuide}>
        Search by session name or choose a track to narrow the schedule.
      </p>

      <div className="schedule__filters">
        <label>
          Search sessions
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="For example, form"
          />
        </label>

        <label>
          Track
          <select
            value={selectedTrack}
            onChange={(event) => setSelectedTrack(event.target.value)}
          >
            <option>All tracks</option>
            <option>Web basics</option>
            <option>React</option>
          </select>
        </label>
      </div>

      <SessionList items={visibleSessions} />
    </main>
  );
}
```

**`src/App.css`**

```css
:root {
  font-family: Arial, sans-serif;
  color: #182230;
  background: #f3f6fa;
}

body {
  margin: 0;
  padding: 2rem 1rem;
}

button,
input,
select {
  font: inherit;
}

button,
input,
select {
  border: 1px solid #9aaabd;
  border-radius: 0.5rem;
  padding: 0.65rem 0.8rem;
  background: white;
}

button {
  cursor: pointer;
}

button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 3px solid #1672ce;
  outline-offset: 2px;
}

.schedule {
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.5rem;
  border: 1px solid #d5deea;
  border-radius: 1rem;
  background: white;
}

.schedule__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.schedule__header h1 {
  margin: 0.25rem 0 1.25rem;
}

.schedule__eyebrow {
  margin: 0;
  color: #516174;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.schedule__guide {
  padding: 0.8rem;
  border-radius: 0.5rem;
  background: #edf5ff;
}

.schedule__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin: 0.5rem 0 1.25rem;
}

.schedule__filters label {
  display: grid;
  gap: 0.4rem;
  min-width: 12rem;
  font-weight: 600;
}

.session-list {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.session-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #d5deea;
  border-radius: 0.65rem;
}

.session-card h2,
.session-card p {
  margin: 0;
}

.session-card h2 {
  font-size: 1rem;
}

.session-card p,
.session-card time {
  margin-top: 0.35rem;
  color: #516174;
}

@media (max-width: 32rem) {
  .schedule__header {
    align-items: flex-start;
    flex-direction: column;
  }

  .session-card {
    align-items: flex-start;
    flex-direction: column;
  }
}
```

The filter calculation reads `query` and `selectedTrack`, so both belong in its dependency list. The `sessions` array is declared outside the component and does not change between renders. If the schedule instead came from a prop or state value, include that value in the list too.

The filter produces a new array when either filter changes. When you only open the guide, both dependencies stay the same, so React returns the same array reference. `SessionList` is wrapped in `memo` and receives that stable array, so it can skip a render for the guide update. When a filter changes, the array changes and the list renders with the matching sessions.

This schedule is small, so filtering it is not costly. The example makes the stable-reference behavior visible. For a small real list, a direct filter may be simpler and fast enough. Consider `useMemo` for larger or costly calculations, or when a stable result is useful to a memoized child, and verify the benefit with profiling.

Projects that enable React Compiler can get many values memoized automatically. Follow the project's setup and profile a real feature before adding manual memoization broadly.

---

## Keep the calculation pure

The function passed to `useMemo` runs while React renders. It should only calculate and return a value. Do not update state, make a request, write to the DOM, or change an existing array or object inside it.

Array methods such as `sort()` change the array they are called on. In the example, `filter()` first makes a new array, and then `sort()` orders that new array. If you need to sort an existing state or prop array, make a copy first:

```jsx
const sortedItems = [...items].sort((first, second) =>
  first.title.localeCompare(second.title)
);
```

In development Strict Mode, React may call a memo calculation more than once to reveal accidental changes. A pure calculation gives the same result each time. Do not rely on it running exactly once.

---

## Dependencies and object references

List every changing value that the calculation reads. React compares each dependency with its previous value using `Object.is`. If a dependency is a new object or array on every render, React treats it as changed each time and recalculates.

For example, avoid making an options object outside the calculation and then depending on it:

```jsx
const options = { track: selectedTrack };

const visibleSessions = useMemo(
  () => filterSessions(sessions, options),
  [sessions, options]
);
```

`options` is a new object whenever the component runs, so the cache is not useful. If it is only needed for the calculation, create it inside the callback and depend on the primitive value it uses:

```jsx
const visibleSessions = useMemo(() => {
  const options = { track: selectedTrack };
  return filterSessions(sessions, options);
}, [sessions, selectedTrack]);
```

Do not remove a real dependency to keep the list short. A missing dependency can produce an outdated result. The Hooks lint rule can help detect missing dependencies.

---

## `useMemo` and `useCallback`

Use `useMemo` to cache the result of a calculation. Use `useCallback` to cache a function reference. They both use dependency lists, but they return different things:

```jsx
const total = useMemo(() => calculateTotal(cart), [cart]);
const handleCheckout = useCallback(() => submitOrder(cart), [cart]);
```

`total` is the calculated value. `handleCheckout` is a function that can be called later. Do not wrap a function in `useMemo` just to keep its reference stable; `useCallback` describes that intent more clearly.

---

## Common mistakes

### Memoizing every value

`useMemo` adds a dependency list and makes a calculation less direct to read. A simple value such as `items.length` usually does not need it. Start with the direct calculation and optimize after you find a meaningful cost or reference problem.

### Treating the cache as state

The calculation must be safe to run again. If a value must persist because it is part of the app's changing data, store it in state. Use `useMemo` only to avoid repeat calculation or preserve a useful reference.

### Mutating data during the calculation

Do not sort a state or prop array directly. Copy it first or create a new filtered array before sorting, as the schedule example does.

### Calling the Hook in a loop or condition

Call `useMemo` at the top level of a component or custom Hook. Hooks must run in the same order on every render. Put the conditional logic inside the calculation instead of conditionally calling the Hook.

---

## Practice

1. Add a third track and at least one matching session. Check that the select and search work together.
2. Add a checkbox to show only sessions that start after noon. Include its state in the memo calculation and its dependency list.
3. Remove `useMemo` and compare the behavior. Then profile a realistically larger list before deciding whether memoization improves the feature.

Check the empty state by searching for a word that is not in any title. Then clear the search, choose each track, and open the guide. Results should stay correct after every change.

---

## Quick questions

**Does `useMemo` run only once?**

No. It calculates on the first render and recalculates when a dependency changes. React can also discard a cached value, so correctness must not depend on it being retained.

**Does it stop the component from rendering?**

No. The component still renders. `useMemo` may skip its calculation, and a memoized child may skip rendering if its props stay the same.

**Can a calculation contain a request or state update?**

No. Keep it pure. Start requests or update state in the appropriate event handler or Effect.

**Should I use it for the workshop schedule?**

The small sample does not need it for speed. It demonstrates stable array identity for a memoized child. Measure a real feature before keeping an optimization.

---

## Summary

- `useMemo` caches a calculation result while its dependencies stay unchanged.
- The calculation must be pure, and its dependency list must include every changing value it reads.
- A stable array or object can help a memoized child skip work when its other props are also unchanged.
- `useMemo` does not stop the component from rendering and is not a replacement for state.
- Keep small calculations simple. Use memoization when measurement or a stable reference gives a clear benefit.

<hr>

<a href="049-react-use-callback.md"><img align="left" src="nav/previous-react-use-memo.svg" alt="&#8592; Previous: Keep callback props stable with useCallback"></a>
<a href="051-react-custom-hooks.md"><img align="right" src="nav/next-react-custom-hooks.svg" alt="Next: Extract reusable logic with custom Hooks &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
