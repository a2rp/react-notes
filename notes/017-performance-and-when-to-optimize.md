# 017 - Performance and When to Optimize

> **Level:** Beginner - **Section:** Everyday development tools - **Prerequisites:** Chapters 002-016 and basic JavaScript
>
> **Goal:** Find the real cause of a slow React experience, make one targeted improvement, and check that it helped.

## What you will learn

- How to distinguish slow loading, slow interactions, expensive rendering, and non-React bottlenecks.
- How to capture a useful baseline with React DevTools and browser performance tools.
- How to improve common problems with simpler state flow, smaller lists, and less repeated work.
- When `memo`, `useMemo`, `useCallback`, `useDeferredValue`, or `useTransition` can help.
- How to compare the result and avoid optimizations that add complexity without improving the experience.

---

## 1. Optimize a user-visible problem

Performance means the app responds quickly enough for people to use it comfortably. A screen can feel slow because the first page takes too long to load, typing pauses, a large list takes time to update, or a click waits for a long task. These problems have different causes and need different fixes.

Do not optimize because a component rendered or because a number of renders looks large. A render can be cheap and may not change the DOM. First identify the user-visible delay, reproduce it, and measure where the time goes. A small amount of straightforward code is usually better than memoizing every value and callback.

Use this cycle:

1. **Describe the slowdown:** Which action feels slow, and what should happen instead?
2. **Reproduce it:** Use the same route, data, device conditions, and interaction each time.
3. **Measure a baseline:** Record a React profile or browser performance trace.
4. **Find the expensive work:** Check whether the delay comes from React rendering, JavaScript, network, images, or the server.
5. **Make one focused change:** Avoid combining several guesses in one edit.
6. **Measure again:** Repeat the same interaction and compare the result.
7. **Keep the change only if it improves the experience without breaking behavior.**

Chapter 016 explains how to inspect React components and use the Profiler. This chapter uses those tools to decide which performance change is worthwhile.

---

## 2. Identify which kind of slowness you have

| What feels slow | Where to investigate first |
| --- | --- |
| The first screen takes a long time to appear | Network panel, server response, JavaScript bundle size, and large images |
| A button or tab responds late | React Profiler and browser Performance panel during that interaction |
| Typing pauses in a search field | Work triggered by each keystroke, large filtering or rendering work, and controlled input updates |
| Scrolling a long page stutters | Number of DOM nodes, expensive row components, layout, and large images |
| A change causes many unrelated parts to update | State placement, props, context, and which component owns the update |
| The UI changes late after a request | Network response time, request ordering, and loading state, not just component rendering |

React is not responsible for every delay. If the Network panel shows a slow request or the browser Performance panel shows image decoding or layout work, adding `memo` will not fix the root cause. Use the tool that can show the work happening during the slow action.

---

## 3. Capture a useful baseline

For a slow interaction, open React DevTools **Profiler** and record the specific action that feels slow. Select the relevant commit and look for the component subtree with the most rendering work. The Profile should help answer a concrete question, such as, "Does typing in this field make the entire product page recalculate the results?"

For loading delays, main-thread work, layout, or browser rendering, record the interaction with the browser's **Performance** panel. Use **Network** to inspect request timing and transfer size. On a real page, the Performance panel can also report local Core Web Vitals such as Largest Contentful Paint, Interaction to Next Paint, and Cumulative Layout Shift. Compare local results on a representative device and connection when possible.

Keep the baseline comparable:

- Repeat the same action with the same amount of data.
- Use the same browser and viewport for before and after captures.
- Close unrelated heavy tabs and wait for the page to settle.
- Avoid comparing a development profile directly with an optimized production build as if they were identical. Development checks and profiling tools add work.
- If a problem only occurs for real users, use production monitoring or field data as well as a local reproduction.

React's `<Profiler>` component can collect timings for a subtree in code, but it adds overhead and is disabled in a standard production build. Start with the interactive Profiler tab unless you specifically need programmatic measurements.

---

## 4. Remember what a render means

React work has a render phase and a commit phase. During rendering, React calls components to calculate what the UI should look like. During commit, React applies the necessary changes to the DOM. A component can render without React changing the DOM, so render count alone is not a measure of user-visible cost.

State updates, parent renders, changed props, context updates, and subscriptions can cause components to render. The useful questions are:

- Is the interaction visibly slow?
- Which part of the work takes time?
- Is expensive work repeated when its inputs have not changed?
- Is the update causing a large component tree to be recalculated?
- Is the slow work actually outside React, such as a request or image decode?

Write components as pure calculations of props, state, and context. Avoid changing external data or triggering side effects during render. Pure rendering makes React's work predictable and supports the optimizations described below.

---

## 5. Keep state close to the UI that needs it

State placement often matters more than adding a memoization Hook. If a search input's state lives in a high-level page component, every keystroke may cause many unrelated parts of that page to render. Move the state closer to the search and result components when those are its only consumers.

~~~jsx
import { useState } from "react";

function ProductPage({ products }) {
  return (
    <>
      <Header />
      <ProductSearch products={products} />
      <Footer />
    </>
  );
}

function ProductSearch({ products }) {
  const [query, setQuery] = useState("");
  const visibleProducts = products.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section>
      <label>
        Search products
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <ProductList products={visibleProducts} />
    </section>
  );
}
~~~

Here, typing does not need to update state owned by the whole page. Do not move state down if multiple parts genuinely need it. Instead, keep shared state at the nearest common owner that needs to coordinate those parts.

Context is another update path to check. A component that reads a context re-renders when that context's value changes, even if the component is wrapped in `memo`. Keep unrelated, frequently changing values in separate contexts when broad updates become a measured problem. Do not split context preemptively when the current UI is already fast.

Also avoid storing values that can be calculated from current props or state. For example, a filtered list usually does not need its own state plus an Effect to keep it synchronized. Calculate it during render first. This avoids a second state update and an extra render pass. Use `useMemo` only if profiling shows that the calculation is expensive and often repeats with the same inputs.

---

## 6. Use `useMemo` for a measured expensive calculation

`useMemo` caches the result of a calculation between renders while its dependencies stay the same. It is useful when the calculation is measurably expensive or when a stable value is needed by a memoized child or another Hook.

~~~jsx
import { useMemo, useState } from "react";

function ProductSearch({ products }) {
  const [query, setQuery] = useState("");
  const [sortByPrice, setSortByPrice] = useState(false);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matchingProducts = products.filter((product) =>
      product.name.toLowerCase().includes(normalizedQuery)
    );

    if (!sortByPrice) {
      return matchingProducts;
    }

    return matchingProducts.toSorted((first, second) => first.price - second.price);
  }, [products, query, sortByPrice]);

  return (
    <ProductResults
      products={visibleProducts}
      query={query}
      onQueryChange={setQuery}
    />
  );
}
~~~

If the project needs to support JavaScript engines without `toSorted`, copy before sorting with `[...matchingProducts].sort(...)`. Avoid mutating a prop array with `.sort()` directly.

Important rules:

- The calculation must be pure. Do not use it to send requests, update state, or change an input array.
- Include every reactive value used by the calculation in the dependency list.
- A dependency that is a new object or array on every render can make the calculation run again every time.
- The cached value is an optimization, not durable state. The app must still work if React recalculates it.
- For small calculations, calculate directly. The Hook and dependency list can be more work than the calculation.

---

## 7. Use `memo` and `useCallback` only when they work together

`memo` can skip a component render when its props have not changed. It does not prevent the component from rendering when its own state or a context it reads changes. It is a performance optimization, not a guarantee.

~~~jsx
import { memo, useCallback, useState } from "react";

const AddToCartButton = memo(function AddToCartButton({ productId, onAdd }) {
  return <button onClick={() => onAdd(productId)}>Add to cart</button>;
});

function ProductPage({ products }) {
  const [cart, setCart] = useState([]);

  const handleAdd = useCallback((productId) => {
    setCart((currentCart) => [...currentCart, productId]);
  }, []);

  return (
    <>
      <p>Items in cart: {cart.length}</p>
      {products.map((product) => (
        <AddToCartButton
          key={product.id}
          productId={product.id}
          onAdd={handleAdd}
        />
      ))}
    </>
  );
}
~~~

This example can help if the cart count changes often, the buttons are expensive to render, and profiling shows that every button is needlessly rendering again. `useCallback` gives the memoized child a stable function prop while its dependencies stay the same. The functional state update means this callback does not need to capture the current cart.

Use the Hooks linter and include all values the callback reads in its dependency list. `useCallback` caches the function definition; it does not call the function or make the function body itself faster. If there is no memoized consumer or Hook dependency that benefits from a stable function, the extra Hook may do nothing useful.

Do not add a custom deep comparison to `memo` by default. Comparing a large object tree can cost more than rendering the component, and a comparison that ignores a function prop can preserve a callback with stale data.

---

## 8. Keep large lists manageable

Rendering thousands of detailed rows at once can slow initial rendering, updates, scrolling, and memory use. Work through these options in order:

1. Render only the fields the screen needs.
2. Filter or sort only when the input changes, and measure the calculation.
3. Use pagination or a "Load more" interaction when the product experience supports it.
4. For a long, scrollable list, consider **virtualization**. A virtualized list mounts only the visible rows and a small buffer instead of creating a DOM element for every item.
5. Keep a stable item key such as `product.id` so React can match list items when the list changes.

Virtualization libraries and APIs differ. Choose one that fits the React version and list behavior in the project, and check keyboard navigation, screen reader access, dynamic row heights, and scrolling before adopting it. Do not add virtualization for a short list that already performs well.

Stable keys help React preserve the identity of list items when items are inserted, removed, or reordered. A key is not itself a speed switch. Use IDs from the data when available; avoid array indexes for lists that can change order or membership.

---

## 9. Keep typing and urgent interactions responsive

A controlled text input should update immediately so it stays in sync with what the person is typing. If rendering a large result area for every keystroke makes typing lag, keep the input update urgent and defer the expensive result update.

~~~jsx
import { memo, useDeferredValue, useState } from "react";

const ProductResults = memo(function ProductResults({ products, query }) {
  const normalizedQuery = query.trim().toLowerCase();
  const matches = products.filter((product) =>
    product.name.toLowerCase().includes(normalizedQuery)
  );

  return <ProductList products={matches} />;
});

function ProductSearch({ products }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const resultsAreUpdating = query !== deferredQuery;

  return (
    <section aria-busy={resultsAreUpdating}>
      <label>
        Search products
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {resultsAreUpdating && <p>Updating results...</p>}
      <ProductResults products={products} query={deferredQuery} />
    </section>
  );
}
~~~

`useDeferredValue` lets React first update the input and then render results with the newer query in interruptible background work. The example memoizes the results component so it can skip the urgent render while its deferred query is still unchanged. If the expensive child still renders on every keystroke, the deferral may not improve responsiveness.

The `products` prop also needs to keep the same array identity between unrelated renders for `memo` to skip work. If a parent creates a fresh array on every render, profile that update and either move the transformation to its real data source or stabilize an expensive calculation where appropriate.

Deferring a value does not add a fixed timer and does not debounce or cancel network requests. Use a debounce when the goal is specifically to wait before sending a request. Use a deferred render when the goal is to keep urgent UI responsive while React works on a slower part of the screen.

For a non-urgent state update such as switching a large tab panel, `useTransition` can mark that update as interruptible work and expose a pending state:

~~~jsx
import { useState, useTransition } from "react";

function ReportTabs() {
  const [activeTab, setActiveTab] = useState("summary");
  const [isPending, startTransition] = useTransition();

  function selectTab(nextTab) {
    startTransition(() => {
      setActiveTab(nextTab);
    });
  }

  return (
    <section aria-busy={isPending}>
      <button onClick={() => selectTab("summary")}>Summary</button>
      <button onClick={() => selectTab("details")}>Details</button>
      {isPending && <p>Loading tab...</p>}
      <ReportContent activeTab={activeTab} />
    </section>
  );
}
~~~

Do not put the state that controls a text input inside a Transition. Transitions help React prioritize interaction; they do not make expensive calculations intrinsically faster or replace fixing avoidable work.

---

## 10. Check loading and bundle costs separately

If the app is slow before a component even renders, inspect the Network panel and built assets. A large JavaScript bundle, a slow API, or uncompressed images will not be fixed by memoizing a component.

Practical checks:

- Find unusually large JavaScript and image downloads in the Network panel.
- Check whether a request is repeated or blocks content that could appear earlier.
- Compress and size images for how they are displayed.
- Consider loading a large route or feature only when it is needed. React's `lazy` and `Suspense` can support component code splitting when the app's bundler and route setup are configured for it.
- Verify the deployed build as well as local development, since bundling and caching affect what users download.

For example, this delays loading a feature until it is rendered. Declare the lazy component at the top level of the module, and show a useful fallback while its code loads:

~~~jsx
import { lazy, Suspense, useState } from "react";

const ReportsPage = lazy(() => import("./ReportsPage.jsx"));

function App() {
  const [showReports, setShowReports] = useState(false);

  return (
    <>
      <button onClick={() => setShowReports(true)}>Open reports</button>
      {showReports && (
        <Suspense fallback={<p>Loading reports...</p>}>
          <ReportsPage />
        </Suspense>
      )}
    </>
  );
}
~~~

Dynamic imports depend on bundler or framework support, and this example assumes `ReportsPage.jsx` has a default export. Lazy loading can reduce the code needed for the initial screen, but it adds a loading boundary and a later network request. Use it for a meaningful feature or route rather than splitting every small component.

Keep detailed build configuration in chapter 021. Here, the key is to determine whether the delay is initial download, server/network waiting, or rendering after the code has loaded.

---

## 11. Understand React Compiler and manual memoization

React Compiler can automatically memoize components, values, and functions when the project has installed and enabled a compatible compiler setup. If it is enabled, it reduces the need to add `memo`, `useMemo`, and `useCallback` manually.

Do not assume a project uses the compiler just because it uses React. Check the project's build configuration and documentation. Continue to write pure components, correct dependencies, and clear state flow. The compiler does not fix a slow server request, an unbounded list, a non-pure render, or a confusing state model.

If you manually memoize code, make the reason visible in a short comment when it is not obvious, and preserve the measurement or reproduction that justified it. Remove memoization that no longer has a useful effect when it makes the code harder to maintain.

---

## 12. Common performance mistakes

| Mistake | Better approach |
| --- | --- |
| Adding `memo` to every component | Profile first and memoize a costly component whose props stay stable |
| Using `useMemo` for every variable | Calculate simple values directly; cache only a measured calculation or useful stable value |
| Wrapping every callback in `useCallback` | Use it when a stable callback helps a memoized child or Hook dependency |
| Putting derived values in state and syncing with an Effect | Calculate them from current props and state during rendering |
| Moving all state to the app root | Keep local state near its consumers; share it only where coordination is needed |
| Disabling Strict Mode because development looks slower | Understand its development checks and measure a production build for real user performance |
| Treating `useDeferredValue` as a network debounce | Use a debounce for request timing and a deferred value for render priority |
| Treating `useTransition` as a general speed-up | Use it to mark non-urgent state work so urgent interaction can be prioritized |
| Optimizing a component while the API is slow | Measure the network and server path as well as React rendering |
| Keeping an optimization without checking behavior | Repeat the same profile and user flow, and compare before and after |

---

## 13. Practice a small optimization safely

Create or use a searchable product list with enough items to reproduce a typing delay on the device you care about. Do not start by adding memoization.

1. Record the slow typing interaction with React Profiler and the browser Performance panel.
2. Check whether the delay is filtering, rendering many rows, a request, or browser layout.
3. If filtering is repeated for unrelated state updates, test `useMemo` around that calculation.
4. If many rows render on every keystroke, try deferring the query and isolating the results component.
5. If the DOM contains too many rows, test pagination or virtualization.
6. Repeat the same interaction and compare typing responsiveness and render work.
7. Test the empty search, no results, one result, and a long result set.
8. Keep the simplest change that addresses the measured bottleneck.

If the result did not improve, remove the extra code and investigate the next likely cause. A useful optimization is one you can explain, measure, and verify.

---

## Quick check

1. Why is component render count alone not enough to diagnose a slowdown?
2. When should you use `useMemo`?
3. What does `useCallback` cache, and why might a memoized child need it?
4. How does `useDeferredValue` differ from debouncing a request?
5. Can `useTransition` control the value of a text input?
6. What should you investigate if React rendering is fast but the page still loads slowly?

**Answers:** Rendering does not always commit a DOM change, and a render may be cheap. Use `useMemo` when a calculation is measurably expensive or a stable calculated value is useful. `useCallback` caches a function definition; a memoized child can use the stable function prop to avoid an unnecessary render. A deferred value prioritizes UI work and does not set a fixed delay or cancel requests; debouncing delays a callback such as a search request. No, transition updates cannot control text inputs. Inspect server and network time, JavaScript and image downloads, and browser work.

---

## Key points

- Start with the user's slowdown, reproduce it, and capture a baseline.
- Determine whether the bottleneck is React rendering, JavaScript, network, server, images, or browser layout.
- Keep state local and avoid redundant state and Effects before reaching for memoization.
- `memo`, `useMemo`, and `useCallback` are targeted performance tools, not defaults for every component.
- `useDeferredValue` and `useTransition` help React prioritize non-urgent rendering; they do not replace efficient work.
- Measure the same interaction after the change and keep it only when it helps.

---

## Official references

- [React render and commit](https://react.dev/learn/render-and-commit)
- [You might not need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React memo](https://react.dev/reference/react/memo)
- [React useMemo](https://react.dev/reference/react/useMemo)
- [React useCallback](https://react.dev/reference/react/useCallback)
- [React useDeferredValue](https://react.dev/reference/react/useDeferredValue)
- [React useTransition](https://react.dev/reference/react/useTransition)
- [React lazy](https://react.dev/reference/react/lazy)
- [React useContext](https://react.dev/reference/react/useContext)
- [React Profiler](https://react.dev/reference/react/Profiler)
- [React Compiler](https://react.dev/learn/react-compiler)
- [Chrome DevTools Performance panel](https://developer.chrome.com/docs/devtools/performance/overview)
