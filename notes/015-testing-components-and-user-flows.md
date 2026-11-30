# 015 - Testing Components and User Flows

> **Level:** Beginner - **Section:** Everyday development tools - **Prerequisites:** Chapters 002-014 and basic JavaScript
>
> **Goal:** Test the behavior people can see and use in a React app, from an individual component to an important end-to-end flow.

## What you will learn

- What to test at the function, component, and browser levels.
- How to set up Vitest, a DOM environment, and React Testing Library in a Vite project.
- How to query UI by role, accessible name, label, and visible text.
- How to simulate typing and clicks with user-event.
- How to test forms, disabled controls, asynchronous results, and errors.
- How to use mocks at the boundary without testing implementation details.
- How to run and debug tests as part of normal development.

---

## 1. Test behavior that matters to the user

A useful test gives confidence that an important behavior still works. It should describe an outcome the user can observe, not the private details used to implement it.

Common test levels:

| Test level | What it checks | Example |
| --- | --- | --- |
| Unit | A small piece of logic in isolation | A price formatter or validation helper |
| Component or integration | Several components working together in a DOM | Typing in a form and seeing its validation message |
| End-to-end | A complete flow in a real browser | Signing in, opening a page, and completing a purchase |

Use component tests for most React interactions. Use browser end-to-end tests for a small set of important flows that depend on real routing, browser APIs, or the full application. A test suite does not need to duplicate every manual click. Focus on behavior that is valuable and likely to break.

React Testing Library encourages tests that use the DOM the way a person does. Vitest is a practical test runner for Vite projects. If the app uses another framework or runner, follow its setup instead of adding a second, overlapping test configuration.

---

## 2. Set up Vitest and a DOM environment

For a Vite React app that uses npm, install the test runner, a simulated DOM, and the React Testing Library packages:

~~~bash
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom
~~~

Check Vitest's current Node and Vite requirements before installing it in an older project. Keep the test runner compatible with the versions already used by the app.

Add the test environment and setup file to the existing Vite configuration. Keep the React plugin and any other plugins the project already needs:

~~~ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
});
~~~

If the project already has a Vite config, add the test options there and use defineConfig from vitest/config so the test options are typed. If it uses a different React plugin, keep that plugin instead of replacing it with the example plugin.

Create src/test/setup.ts:

~~~ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
~~~

The matcher setup adds assertions such as toBeInTheDocument and toBeDisabled. Explicit cleanup keeps one test's rendered UI from affecting another when Vitest globals are not enabled. Restoring spies prevents a replaced implementation from leaking into later tests.

Add scripts to package.json so tests are easy to run:

~~~json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run"
  }
}
~~~

Use npm test while developing to keep the suite running in watch mode. Use npm run test:run for a one-time run in CI or before a commit. Merge these scripts into the existing package.json instead of replacing its other scripts.

---

## 3. Write a small component and test its public behavior

This form receives a callback, keeps its input in React state, and enables submission only after a non-empty name is entered:

~~~tsx
import { useState } from "react";
import type { FormEvent } from "react";

type NameFormProps = {
  onSubmit: (name: string) => void;
};

export function NameForm({ onSubmit }: NameFormProps) {
  const [name, setName] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(name.trim());
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="name">Your name</label>
      <input
        id="name"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
      <button type="submit" disabled={!name.trim()}>
        Continue
      </button>
    </form>
  );
}
~~~

Place a test beside the component, for example NameForm.test.tsx:

~~~tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NameForm } from "./NameForm";

describe("NameForm", () => {
  it("submits the trimmed name entered by the user", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<NameForm onSubmit={onSubmit} />);

    const continueButton = screen.getByRole("button", { name: "Continue" });
    expect(continueButton).toBeDisabled();

    await user.type(screen.getByRole("textbox", { name: "Your name" }), " Asha ");
    expect(continueButton).toBeEnabled();

    await user.click(continueButton);
    expect(onSubmit).toHaveBeenCalledWith("Asha");
  });
});
~~~

This test checks visible behavior: the form starts unavailable, accepts text, enables the action, and submits the cleaned value. It does not inspect React state, call a hook directly, or depend on the component's internal structure.

Use an async test and await user-event calls. A typing interaction involves more than one low-level browser event, and user-event models the interaction more realistically than calling a handler directly.

---

## 4. Find elements the way a user does

Prefer queries that reflect the accessible interface:

1. Use getByRole with an accessible name for buttons, links, headings, and controls.
2. Use getByLabelText for a form control when it makes the label relationship clearest.
3. Use visible text when the text itself is the important outcome.
4. Use test IDs only when the element has no useful role, label, or visible text.

~~~tsx
screen.getByRole("button", { name: "Continue" });
screen.getByRole("heading", { name: "Order summary" });
screen.getByRole("textbox", { name: "Email address" });
screen.getByLabelText("Email address");
screen.getByText("Your changes have been saved.");
~~~

The three common query forms have different behavior:

| Query | Use it when |
| --- | --- |
| getBy... | The element should already be present. It throws if there is no match or more than one match. |
| queryBy... | You need to assert that an element is absent. It returns null when there is no match. |
| findBy... | The element should appear after an asynchronous change. It returns a promise and retries until it appears or times out. |

Examples:

~~~tsx
expect(screen.getByRole("heading", { name: "Account" })).toBeInTheDocument();
expect(screen.queryByRole("alert")).not.toBeInTheDocument();
expect(await screen.findByText("Profile loaded")).toBeInTheDocument();
~~~

If the page has several matching buttons, scope the query to the relevant card with within. In this example, each article has an accessible name, such as through aria-label={product.name}:

~~~tsx
import { within } from "@testing-library/react";

const productCard = screen.getByRole("article", { name: "Notebook" });
const addButton = within(productCard).getByRole("button", { name: "Add to cart" });
~~~

Good accessible names make both the interface and its tests easier to use. If a role-based query cannot find a control, first check whether the app has a missing label or name. Chapter 013 explains accessible names and form labels.

---

## 5. Simulate meaningful user actions

Create a user before rendering, then await its interactions:

~~~tsx
const user = userEvent.setup();
render(<NameForm onSubmit={onSubmit} />);

await user.type(screen.getByRole("textbox", { name: "Your name" }), "Asha");
await user.click(screen.getByRole("button", { name: "Continue" }));
~~~

Other useful actions include user.clear(input), user.selectOptions(select, "value"), user.tab(), and user.keyboard("..."). Use the action that matches what the person does.

Prefer user-event for ordinary typing, clicking, and keyboard interactions. It checks conditions such as whether a control is disabled and models the sequence of events for a browser interaction. Use fireEvent for a low-level event only when user-event does not support the specific interaction the app needs.

Test observable outcomes after the action: a message appears, a button becomes disabled, a result is shown, a callback receives the expected value, or navigation changes. Avoid asserting implementation details such as exact state variables or that a specific internal helper ran.

---

## 6. Test async UI without arbitrary delays

For content that appears after an asynchronous operation, await the expected result with a findBy query:

~~~tsx
render(<ProfilePage loadProfile={loadProfile} />);

expect(await screen.findByRole("heading", { name: "Asha Ranjan" }))
  .toBeInTheDocument();
~~~

Use waitFor when the expected condition is not simply that an element appears:

~~~tsx
await waitFor(() => {
  expect(onSaved).toHaveBeenCalled();
});
~~~

The callback passed to waitFor should contain an assertion that throws until the condition is met. Do not put a user click or other one-time action inside waitFor, because the callback can run more than once.

Do not wait with setTimeout or a fixed sleep. Fixed delays make tests slow and flaky. Use findBy or waitFor to wait for the actual UI condition.

When an operation can fail, test the visible error as well as the success case:

~~~tsx
expect(await screen.findByRole("alert"))
  .toHaveTextContent("Could not load your profile");
~~~

Use deterministic test data. Mock a service or API boundary so the test can control success, failure, and loading outcomes without contacting a live production service. Avoid mocking React itself or the component's local state.

---

## 7. Mock callbacks, services, and browser boundaries

Use a mock function when a component calls a parent callback. It can record what the component submitted:

~~~tsx
const onSubmit = vi.fn();

render(<NameForm onSubmit={onSubmit} />);
// Enter a name and submit the form.
expect(onSubmit).toHaveBeenCalledWith("Asha");
~~~

Keep mocks narrow. A callback mock is useful because it represents a boundary between the component and its parent. For data loading, prefer replacing the API client or network response rather than mocking internal React methods or implementation modules throughout the app.

Use vi.spyOn when you need to observe or temporarily replace an existing function. Restore spies after each test so the original implementation returns. For time-dependent code, use Vitest fake timers only when the timer itself is part of the behavior, and always advance or restore the clock deliberately.

If the component needs context, a router, or another provider, render it with that real provider and the smallest practical setup. When the same wrapper is needed across many tests, create a shared render helper. Keep test helpers small so the test still shows the important setup.

---

## 8. Know when a component test is not enough

The jsdom environment gives component tests a DOM API, but it is not a full browser. It does not faithfully reproduce every layout, rendering, navigation, or browser-specific behavior.

Use a real-browser end-to-end test for a few critical flows, such as:

- A user signs in and reaches a protected page.
- A checkout or multi-step form completes successfully.
- A route works after a direct load and page refresh.
- A dialog, drag interaction, or browser API must work in an actual browser.

Playwright is one option for browser end-to-end tests. Find controls by role, label, or visible text there as well. Keep the number of full-browser tests focused because they take longer to run and usually need more setup than component tests.

---

## 9. Keep the suite reliable and maintainable

When a test fails:

1. Read the failure message and inspect the rendered DOM with screen.debug() if the output is unclear.
2. Confirm the query matches the actual accessible role and name.
3. Check whether the test should await an asynchronous result.
4. Make the test data deterministic and isolate it from other tests.
5. Fix the behavior or the test setup; do not increase a timeout without understanding the delay.

Common mistakes:

- Testing React state or component internals instead of user-visible behavior.
- Querying by CSS class or test ID when a role or label is available.
- Using fireEvent for common typing and clicking instead of user-event.
- Forgetting to await asynchronous user-event calls or findBy queries.
- Using getBy for an element that appears later.
- Using queryBy for an element that should be present.
- Putting actions inside waitFor, where retries can repeat them.
- Letting tests call a real production API.
- Treating a high coverage percentage or a passing automated accessibility query as proof that the UI is correct.

Coverage reports can show untested files and branches, but they do not measure whether a test protects meaningful behavior. Prefer a small test that describes an important outcome over many brittle assertions about markup details.

---

## Practice: test a product search flow

Build a search component that filters a provided list of products and displays an empty state when there are no matches.

Write tests that:

- Find the search input by its accessible name.
- Type a query using user-event.
- Verify only matching products remain visible.
- Verify an empty-state message appears for a query with no matches.
- Check a product's button by its role and name, then confirm its callback receives the product ID.

Keep the test focused on what a person can observe. Avoid checking the component's state variable or the exact filtering function call.

## Quick check

1. Which query should find an existing button by its purpose? **getByRole with its accessible name.**
2. Which query should check that an alert is absent? **queryByRole.**
3. Which query waits for an async result to appear? **findBy...**
4. Which library models typing and clicking like user interactions? **@testing-library/user-event.**
5. Should a component test assert internal state? **Usually no. Assert the visible behavior.**
6. Does jsdom prove the layout works in a real browser? **No. Use browser tests for critical browser-dependent behavior.**

## Key points

- Test a user's observable outcome, not React's private implementation.
- Prefer semantic queries such as role and accessible name.
- Use user-event for common interactions and await its actions.
- Use findBy or waitFor for real asynchronous UI changes, not fixed sleeps.
- Mock external boundaries so tests are deterministic and never depend on a live production service.
- Use a small number of real-browser tests for critical full flows.
- Run tests locally and in CI, and treat coverage as a guide rather than a quality score.

## Official references

- [Vitest: Getting started](https://vitest.dev/guide/)
- [Vitest: Test environment](https://vitest.dev/guide/environment.html)
- [React Testing Library: Introduction](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Library: Query types and priorities](https://testing-library.com/docs/queries/about/)
- [Testing Library: user-event](https://testing-library.com/docs/user-event/intro/)
- [Testing Library: Async methods](https://testing-library.com/docs/dom-testing-library/api-async/)
- [jest-dom: Setup with Vitest](https://github.com/testing-library/jest-dom#with-vitest)
- [Playwright: Locators](https://playwright.dev/docs/locators)
