# 055 - Test React Components and User Interactions

**Course section:** Making interfaces dependable<br>
**Prerequisites:** Components, state, events, and accessible HTML. See [React components](020-react-components.md), [Handling events in React](025-handling-events-in-react.md), and [Manage component state with useState](044-react-use-state.md).<br>
**Core idea:** A component test should check what a person can see and do. Render the UI, find controls by their accessible names, perform realistic actions, and verify the visible result.

<hr>

<p align="left"><a href="054-error-boundaries-and-recovery-ui.md">Previous: Error boundaries and recovery UI</a></p>
<p align="right"><a href="056-accessibility-essentials-for-react.md">Next: Accessibility essentials for React</a></p>

<hr clear="all">

Tests help you catch a broken behavior before someone using the app has to report it. For a React feature, an effective test can render the component, use its buttons and fields like a person would, and check the updated page.

This chapter sets up Vitest, a test runner that works with Vite, and React Testing Library, which renders components into a browser-like DOM. The examples use JavaScript and React function components.

---

## What you will learn

- Explain what a component test checks and what it can miss.
- Add a DOM environment and a test command to a Vite project.
- Render a component and query it through accessible roles and names.
- Simulate clicks and typing with `user-event`.
- Check the visible result instead of inspecting React's internal state.
- Choose synchronous and asynchronous DOM queries.

---

## Test behavior a person can observe

A test can answer a useful question such as: “When a person presses **Add one**, does the displayed count increase?” It does not need to know whether the component uses `useState`, a reducer, or a custom Hook internally.

A test that reads a component's private state may pass even when the page is wrong. It can also break when you reorganize the component without changing what users experience. Prefer assertions about text, accessible controls, validation messages, enabled or disabled controls, and the result of an action.

Component tests run in a simulated browser environment. They are useful for UI behavior, but they do not prove that every real browser, screen reader, server, or deployed API behaves identically. Combine them with manual checks and other appropriate test types as your app grows.

## Install the test tools

From the root of a Vite React project, install the test runner, a simulated DOM, and the UI testing packages:

```sh
npm install --save-dev vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom
```

These packages are development dependencies. They are used to run tests and are not needed by the deployed browser app.

## Configure Vitest for React and the DOM

Open the Vite configuration, usually `vite.config.js`. Keep its existing plugins and add the `test` option. Import `defineConfig` from `vitest/config` so the configuration accepts the test options:

### `vite.config.js`

```js
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    restoreMocks: true,
  },
});
```

If your config already has other Vite settings, preserve them and add the `test` section. `jsdom` provides browser-like DOM APIs for tests. It does not open a real browser window.

Create `src/test/setup.js` to register useful DOM assertions and clean up rendered elements after each test:

### `src/test/setup.js`

```js
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
```

Add test commands to the existing `scripts` object in `package.json`. Keep the existing `dev`, `build`, and other scripts:

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

The snippet shows only the part to add. Do not replace an entire `package.json` with this fragment. The `test` command starts watch mode, while `test:run` runs once and exits.

## Create a small counter component

Create `src/Counter.jsx`. The reset button is disabled at zero. After an increment, it becomes available and returns the count to zero when clicked.

### `src/Counter.jsx`

```jsx
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <section aria-labelledby="counter-title">
      <h1 id="counter-title">Workshop counter</h1>
      <p role="status">Count: {count}</p>

      <button type="button" onClick={() => setCount((current) => current + 1)}>
        Add one
      </button>
      <button
        type="button"
        onClick={() => setCount(0)}
        disabled={count === 0}
      >
        Reset count
      </button>
    </section>
  );
}
```

The count is application state, but the test will not read that state. It will look for the status message and buttons in the rendered DOM.

## Write tests for the visible behavior

Create `src/Counter.test.jsx`. A test file commonly has `.test.jsx` or `.spec.jsx` at the end of its name so the runner can find it.

### `src/Counter.test.jsx`

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import Counter from './Counter.jsx';

describe('Workshop counter', () => {
  it('starts at zero and disables reset', () => {
    render(<Counter />);

    expect(screen.getByRole('status')).toHaveTextContent('Count: 0');
    expect(screen.getByRole('button', { name: 'Reset count' })).toBeDisabled();
  });

  it('increases the count when a person activates Add one', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    await user.click(screen.getByRole('button', { name: 'Add one' }));

    expect(screen.getByRole('status')).toHaveTextContent('Count: 1');
    expect(screen.getByRole('button', { name: 'Reset count' })).toBeEnabled();
  });

  it('resets an increased count to zero', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    await user.click(screen.getByRole('button', { name: 'Add one' }));
    await user.click(screen.getByRole('button', { name: 'Reset count' }));

    expect(screen.getByRole('status')).toHaveTextContent('Count: 0');
    expect(screen.getByRole('button', { name: 'Reset count' })).toBeDisabled();
  });
});
```

`render` mounts the component in the test DOM. `screen` queries the whole rendered page. `userEvent.setup()` creates a user interaction session. Each interaction is awaited because the simulated browser action can include several events and React may update the screen after it runs.

`getByRole` finds a control by its semantic role and accessible name, much like assistive technology does. The test checks the visible status text and whether the reset button is enabled. It does not check how the count was stored.

## Run the tests

In a terminal at the project root, use watch mode while developing:

```sh
npm test
```

Run the suite once before sharing or building:

```sh
npm run test:run
```

If Vitest reports a missing DOM, confirm that `jsdom` is installed and `environment: 'jsdom'` is present in the configuration. If a matcher such as `toBeDisabled` is unknown, confirm the setup file imports `@testing-library/jest-dom/vitest` and is listed in `setupFiles`.

## Pick the right query

Use the query that matches what the test needs to establish:

| Query | Use it when | What happens if there is no match? |
| --- | --- | --- |
| `getBy...` | The element should already be present | Throws immediately |
| `queryBy...` | You need to check that an element is absent | Returns `null` |
| `findBy...` | The element should appear after an asynchronous update | Returns a Promise and waits for a match |

Prefer queries in this order for user-facing controls: role and accessible name, label text, and visible text. A test ID is a last resort for an element that has no useful role, label, or text.

For example, `screen.getByRole('button', { name: 'Add one' })` expresses what the control is and how a person identifies it. A selector such as `container.querySelector('.blue-button')` depends on the implementation and styling.

When a request is still pending, test the pending message, then wait for the result with `findBy...`:

```js
expect(screen.getByRole('status')).toHaveTextContent('Loading');
expect(await screen.findByRole('heading', { name: 'Workshop schedule' })).toBeVisible();
```

Use `waitFor` when you need to wait for an assertion to become true and no `findBy...` query expresses that assertion. Do not add arbitrary delays such as `setTimeout` in a test; they slow the suite and make timing unreliable.

## Test forms through labels and actions

The same pattern applies to a form. Find a field by its label, type into it, submit the form, and check the resulting message or content:

```js
const user = userEvent.setup();
await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'learner@example.test');
await user.click(screen.getByRole('button', { name: 'Join workshop' }));

expect(await screen.findByRole('status')).toHaveTextContent('You are on the list');
```

This test relies on the input having a real label and the submit button having a clear name. Those qualities help both people using the app and the tests that check it.

## Keep tests focused and dependable

- Give each test one clear behavior to verify. A failing test should tell you what stopped working.
- Start from a user action and assert the result that matters to the user.
- Use an accessible role, label, and name before reaching for a CSS selector or test ID.
- Await user interactions and asynchronous queries.
- Avoid calling component functions directly or asserting Hook state. Render the component through the testing library.
- Do not use a large snapshot as a substitute for checking important behavior. A snapshot can change without explaining whether the experience is correct.
- Keep each test independent. It should create its own user session and render its own component.
- Do not call a live production service from a unit test. Mock or intercept network requests so the test is predictable and cannot change real data.
- A simulated DOM cannot fully replace checks in a real browser, keyboard review, or assistive technology.

## Common mistakes

- **Forgetting to await `user.click` or `user.type`:** the test may assert before the interaction has finished.
- **Using a query that hides a missing element:** `queryByRole` returns `null`; use `getByRole` when the element must exist.
- **Testing a class name instead of user-visible behavior:** style changes then break tests even if the feature still works.
- **Using a placeholder as the only field label:** placeholders disappear during typing and are not a replacement for a label.
- **Sharing one rendered component across tests:** each test should start with a clean render and its own interactions.
- **Waiting with a fixed timeout:** slow machines or fast machines make the same delay unreliable. Wait for the expected UI state instead.
- **Mistaking a simulated DOM for a complete browser:** use browser-level tests when behavior depends on real browser APIs or layout.

## Practice

1. Add a **Subtract one** button. Disable it at zero and test both the disabled state and the new count after a click.
2. Add a label and text input for a person's name. Test that submitting an empty value shows validation feedback.
3. Test a loading message that disappears when a result appears. Use an asynchronous query for the result.
4. Change the button's CSS class without changing its accessible name. Confirm the interaction test still passes.
5. Break the accessible button name on purpose, run the test, and read how the failed query helps locate the issue.

## Check your understanding

1. What user behavior do the counter tests verify?
2. Why is a role-and-name query usually more useful than a CSS selector?
3. When should you use `getBy`, `queryBy`, and `findBy`?
4. Why does the test await `user.click`?
5. What can a DOM-based component test not prove about a real deployed application?

You are ready to continue when you can write a test that starts with an accessible control, performs an interaction, and checks the visible outcome without reading React's internal state.

---

## Summary

- Use component tests to verify meaningful user-visible behavior.
- Vitest runs the tests, `jsdom` provides a simulated DOM, and React Testing Library renders React into it.
- Use `user-event` for realistic interactions and await each action.
- Prefer queries by accessible role and name, and choose `getBy`, `queryBy`, or `findBy` based on whether an element must exist, must be absent, or will appear asynchronously.
- Test the rendered result, not private implementation details such as Hook state.
- Keep tests isolated and predictable. Use a real browser when a behavior depends on real browser capabilities.

<hr>

<p align="left"><a href="054-error-boundaries-and-recovery-ui.md">Previous: Error boundaries and recovery UI</a></p>
<p align="right"><a href="056-accessibility-essentials-for-react.md">Next: Accessibility essentials for React</a></p>

<hr clear="all">
