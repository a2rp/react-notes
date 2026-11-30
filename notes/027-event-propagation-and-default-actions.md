# 027 - Event Propagation, Default Actions, and Cancellation

> **Level:** Beginner to intermediate - **Stage:** Events and forms - **Prerequisites:** Topics 014-026
>
> **Core idea:** An event can travel through React handlers and also trigger a browser default action. Use capture and bubbling intentionally, call `stopPropagation()` only when an ancestor should not handle the event, and call `preventDefault()` only when the browser action should be cancelled.

## Learning objectives

By the end of this chapter, you should be able to:

- Trace capture, target, and bubbling phases for a React event.
- Explain how React event propagation relates to the rendered tree and portals.
- Decide when a parent should handle a child event and when a child should stop it.
- Distinguish `stopPropagation()`, `preventDefault()`, and native `stopImmediatePropagation()`.
- Identify common browser default actions and cancel them deliberately.
- Preserve expected link, form, button, and keyboard behavior.
- Handle event capture, non-bubbling events, and React portals correctly.
- Explain how manual form handling differs from React form Actions.
- Debug duplicate actions caused by bubbling without hiding component relationships.

---

## Prerequisites

Read [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md) and [026 - Event Objects and React's Event System](026-event-objects-and-react-event-system.md) first. This chapter assumes you know how to register a handler and read its event object.

The focus here is what happens after an event occurs: which handlers receive it, what the browser would normally do, and how cancellation changes that behavior.

---

## Theory notes

### An interaction can trigger handlers and a browser action

When a user clicks a link, clicks a submit button, toggles a checkbox, or presses a key, the browser creates an event. React invokes the matching handlers in the event path. After handler processing, the browser may perform a default action associated with that event.

These are separate parts of the interaction:

1. **Event dispatch:** React handlers can run on the target and its ancestors.
2. **Default action:** The browser may navigate, submit, toggle a control, open a context menu, or perform another built-in action.

For example, submitting a plain HTML form can send its named values to the form's action URL and navigate or reload the page. The form's `onSubmit` handler also runs. If that handler calls `preventDefault()`, the browser submission is cancelled, but propagation to ancestor handlers is unaffected.

React event props do not replace the browser's standard interaction model. A good component lets the browser do its built-in job unless the application deliberately takes responsibility for that action.

### The three event phases

For an event that travels through ancestors, browser dispatch has three conceptual phases:

1. **Capture:** The event travels from outer ancestors toward the target.
2. **Target:** The event reaches the element where it originated.
3. **Bubble:** The event travels from the target back toward outer ancestors.

React expresses capture handlers by adding Capture to an event prop. A parent `onClickCapture` runs before a child's `onClick`. Normal `onClick` handlers run at the target and then on ancestors as the event bubbles.

~~~jsx
function EventOrder() {
  return (
    <div
      onClickCapture={() => console.log("1. parent capture")}
      onClick={() => console.log("4. parent bubble")}
    >
      <button
        type="button"
        onClickCapture={() => console.log("2. button capture")}
        onClick={() => console.log("3. button bubble")}
      >
        Click me
      </button>
    </div>
  );
}
~~~

Clicking the button produces this order:

1. Parent capture handler.
2. Button capture handler.
3. Button's normal click handler.
4. Parent's normal click handler.

Capture is useful when an ancestor must observe an event before a descendant handles it. Examples include recording an interaction for diagnostics or implementing a controlled event boundary. Most UI behavior is simpler with a normal bubbling handler or a direct callback prop.

The word "target" in this ordering means the element where the event began. For an event bubbling through a nested element, each handler has its own currentTarget. Read [026](026-event-objects-and-react-event-system.md) for details.

### React bubbling and the React tree

For a bubbling event such as click, a handler on a child runs before normal handlers on its ancestors. A click on a button inside a clickable card can therefore activate both:

~~~jsx
function Card() {
  return (
    <article onClick={() => console.log("Open card")}>
      <h2>Account</h2>
      <button type="button" onClick={() => console.log("Open settings")}>
        Settings
      </button>
    </article>
  );
}
~~~

Clicking Settings logs both actions unless the child stops propagation or the parent checks which interaction it should handle.

React events normally follow the React component tree. A portal changes where its content appears in the DOM, but the portal's event handlers still bubble to parents in the React tree. Visual DOM placement alone does not determine which React parent handler receives a portal event.

~~~jsx
import { createPortal } from "react-dom";

function DialogHost({ children }) {
  return (
    <section onClick={() => console.log("React parent handled an event")}>
      {createPortal(children, document.body)}
    </section>
  );
}
~~~

If a click inside this portal should not activate the section's handler, stop propagation in the relevant portal child or reconsider the component tree. Do not assume that the event path follows only the visible DOM nesting.

The native browser event still has a DOM dispatch path. React's synthetic propagation follows the React tree, so integrating React handlers with manually registered DOM listeners can require careful testing. Prefer React props for events on React-rendered elements and isolate native listeners at integration boundaries.

### Stop propagation only when the parent action is wrong

Call `stopPropagation()` when the same interaction must not reach an ancestor React handler:

~~~jsx
function CardWithAction() {
  function handleCardClick() {
    console.log("Open card");
  }

  function handleSettingsClick(event) {
    event.stopPropagation();
    console.log("Open settings");
  }

  return (
    <article onClick={handleCardClick}>
      <h2>Account</h2>
      <button type="button" onClick={handleSettingsClick}>
        Settings
      </button>
    </article>
  );
}
~~~

The settings button's click handler runs, but the card's bubbling click handler does not. Any capture handler that already ran remains run. Stopping propagation cannot undo work performed earlier in the capture phase.

Do not stop every event by habit. A child interaction may be meant to count as part of a larger parent interaction, such as clicking a selectable row. Decide which component owns the behavior:

- If the parent should react to all clicks inside it, let the event bubble.
- If a particular child performs a separate action, stop propagation in that child's handler when the parent action would be incorrect.
- If a child action should also notify the parent, call a named callback explicitly. This makes the behavior easier to trace than relying on incidental bubbling.

~~~jsx
function SettingsButton({ onOpenSettings }) {
  function handleClick(event) {
    event.stopPropagation();
    onOpenSettings();
  }

  return (
    <button type="button" onClick={handleClick}>
      Settings
    </button>
  );
}
~~~

Stopping propagation only prevents further propagation in that event path. It does not cancel a link navigation, form submission, checkbox toggle, or other browser default action.

### Prevent the browser default action when the application takes over

Call `preventDefault()` when the browser's default action conflicts with the behavior you are implementing.

~~~jsx
function SearchForm({ onSearch }) {
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = String(formData.get("query") ?? "").trim();
    onSearch(query);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Search
        <input name="query" />
      </label>
      <button type="submit">Search</button>
    </form>
  );
}
~~~

Without `preventDefault()`, the browser performs the form's native submission after the handler. With it, the application handles the submission and is responsible for providing feedback, validation, and an appropriate result.

`preventDefault()` is effective only for a `cancelable` event and must be called while the event is being handled. Check ``event.cancelable`` for diagnostics and ``event.defaultPrevented`` to see whether cancellation has already been requested.

~~~jsx
function handleClick(event) {
  if (!event.cancelable) {
    console.info("This event does not have a cancellable default action.");
    return;
  }

  event.preventDefault();
}
~~~

Do not wait for a promise before calling `preventDefault()`. Once the browser has proceeded with the default action, a later call cannot reliably reverse it.

### `stopPropagation()`, `preventDefault()`, and `stopImmediatePropagation()`

These names sound similar but control different parts of dispatch:

| Method | What it controls | What it does not do |
| --- | --- | --- |
| `stopPropagation()` | Prevents the event from continuing to ancestor handlers through React's event path | Does not cancel a browser default action or undo handlers that already ran |
| `preventDefault()` | Cancels a `cancelable` browser default action | Does not stop propagation to parent handlers |
| `nativeEvent.stopImmediatePropagation()` | Browser API that can also prevent other native listeners on the same target from running | It is not a normal React event-object method and should rarely be needed in React UI code |

React's event object exposes `stopPropagation()` and `preventDefault()`. It does not expose `stopImmediatePropagation()` as a React event method. A native DOM event has that browser API, but mixing it into React dispatch can make handler order difficult to reason about. Use it only for a specific native integration after testing the exact interaction.

Returning false from a React handler does not automatically cancel propagation or the browser default. Call the method that expresses the behavior you intend.

~~~jsx
function WrongWay() {
  function handleClick() {
    return false;
  }

  return <a href="/account" onClick={handleClick}>Account</a>;
}
~~~

The link in this example still performs its normal navigation. To cancel navigation, call `event.preventDefault()` explicitly. To prevent a parent click handler, call `event.stopPropagation()` explicitly.

### Browser default actions worth recognizing

Default behavior is part of the platform. Know what the browser will do before intercepting an event.

| Interaction | Common browser behavior | React handling guidance |
| --- | --- | --- |
| Activate an anchor with `href` | Navigate to the linked URL, possibly in the same tab or a new tab | Keep native navigation unless the app router intentionally handles a same-tab navigation |
| Submit a form | Validate controls, build form data, then send or invoke the form action | Use a native form; prevent default only for manually handled `onSubmit` submissions |
| Click a checkbox or radio | Change the control's checked state | Usually use `onChange` and controlled state; do not cancel the toggle as a substitute for state |
| Press Enter in a form field | May submit the form using the default submit button | Preserve expected form submission behavior |
| Click a button inside a form | Submit unless its type is button or reset | Give non-submit actions ``type="button"`` |
| Activate a reset button | Restore controls to their default values | Use intentionally; controlled React state may need its own reset logic |
| Right-click or a context-menu key | Open the browser context menu | Cancel only when a custom context menu replaces it |
| Drag selected text or an image | Start the browser's drag interaction | Use drag events deliberately and support keyboard alternatives where needed |
| Click a link with Ctrl, Command, or a non-primary button | Open or handle the link according to browser conventions | Preserve modified clicks and native link behavior in router links |

The browser's action can be important for accessibility, user expectations, opening links in a new tab, form validation, and operation without JavaScript. Do not remove it just because a custom handler is available.

### Keep links native when adding client-side navigation

A client-side router often handles ordinary same-tab clicks on local links. It should still preserve browser behavior for modified clicks, a non-primary mouse button, downloads, and links targeting another browsing context.

~~~jsx
function AppLink({ href, onNavigate, target, download, children }) {
  function handleClick(event) {
    const shouldKeepBrowserBehavior =
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      target === "_blank" ||
      download !== undefined;

    if (shouldKeepBrowserBehavior) {
      return;
    }

    event.preventDefault();
    onNavigate(href);
  }

  return (
    <a
      href={href}
      target={target}
      download={download}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
~~~

This simplified example assumes `onNavigate` knows how to handle the destination. Production routers also account for external origins, URL fragments, base paths, and their own navigation state. A real anchor remains important: it provides a destination before JavaScript loads and gives the browser native link semantics.

Do not replace navigation with a clickable div. Use an anchor for navigation and a button for an action. Semantic HTML provides keyboard behavior and a useful accessibility tree without recreating browser behavior manually.

### Forms and the default submit action

For manual client-side submission, listen to `onSubmit` on the form, not only on the submit button. This supports clicking the submit control and submitting with the keyboard.

~~~jsx
function ManualForm({ onSave }) {
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSave(formData);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Title
        <input name="title" required />
      </label>
      <button type="submit">Save</button>
      <button type="button" onClick={() => console.log("Cancelled")}>
        Cancel
      </button>
    </form>
  );
}
~~~

The browser runs native constraint validation before it dispatches a submit event. If a required field is invalid, the form usually does not submit and `onSubmit` does not run. Do not prevent default on invalid events unless you are deliberately replacing native validation.

Every button inside a form defaults to submit when no type is provided. Set ``type="button"`` for controls that should not submit. Set ``type="reset"`` only when resetting to the original default values is intended.

#### React form Actions are a different submission path

React 19 supports passing a function to the form action prop. React invokes that function with `FormData` and manages the Action flow. The form does not need an `onSubmit` handler that prevents the browser default. React handles the Action pattern.

~~~jsx
function SignupForm({ createAccount }) {
  return (
    <form action={createAccount}>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <button type="submit">Create account</button>
    </form>
  );
}
~~~

If a form has both an action function and an `onSubmit` handler, React runs the action after `onSubmit` unless `onSubmit` calls `preventDefault()`. Decide which submission model you intend to use and do not cancel the form Action accidentally. See the official form reference for Action behavior, pending state, and progressive enhancement.

### A checkbox default action and controlled state

For a normal checkbox, let the browser produce the change event and update React state from the next checked value:

~~~jsx
import { useState } from "react";

function AlertsPreference() {
  const [enabled, setEnabled] = useState(false);

  function handleChange(event) {
    setEnabled(event.currentTarget.checked);
  }

  return (
    <label>
      <input
        type="checkbox"
        checked={enabled}
        onChange={handleChange}
      />
      Receive alerts
    </label>
  );
}
~~~

Do not call `preventDefault()` to prevent React from updating a controlled checkbox. Update its checked state instead. If you cancel the browser toggle, the control's behavior may not match the next React render.

For a controlled field, the rendered value is determined by React props and state. The handler reports the user's requested change; updating state is what makes the next render display it.

### Use capture handlers when early observation is required

An ancestor capture handler runs before the target's normal handler. A later target handler cannot retroactively stop a capture handler that already ran.

~~~jsx
function AuditBoundary() {
  return (
    <main onClickCapture={event => {
      console.log("Click began at:", event.target);
    }}>
      <button
        type="button"
        onClick={event => {
          event.stopPropagation();
          console.log("Button handled click");
        }}
      >
        Run action
      </button>
    </main>
  );
}
~~~

The capture handler runs first. The button then stops the event from continuing through the bubbling path. Capture is not a way to bypass the browser's default action; use `preventDefault()` if that action needs cancellation.

Use capture for cross-cutting observation only when the boundary truly needs it. Analytics or diagnostics should avoid recording sensitive form values or other private data.

### Not every React event bubbles

Many common events bubble, but some event props have special behavior:

- React documents `onScroll` as not bubbling. Attach it to the scrolling element you need to observe.
- `onMouseEnter` and `onMouseLeave` have special propagation semantics and do not have corresponding capture props.
- Focus events bubble in React, even though their native browser counterparts have different propagation behavior.
- Some native events do not bubble, but React may expose behavior that is normalized or extended.

Check React's event reference when propagation behavior matters. Do not infer behavior from an event name or assume every React event follows the same path.

### Portals and propagation

A portal renders DOM nodes in a different DOM location while preserving their place in the React tree. Events from portal children propagate to React ancestors, even if those ancestors are not DOM ancestors.

~~~jsx
import { createPortal } from "react-dom";

function PageWithDialog({ onPageClick }) {
  return (
    <main onClick={onPageClick}>
      <h1>Projects</h1>
      {createPortal(
        <div role="dialog" aria-modal="true" onClick={event => event.stopPropagation()}>
          <p>Dialog content</p>
          <button type="button">Close</button>
        </div>,
        document.body
      )}
    </main>
  );
}
~~~

Here the dialog is rendered under document.body, but its React parent is the main element. A click in the portal would reach the React parent unless propagation is stopped. This example stops every click in the dialog, which might be too broad for a real design. Place the handler on the specific child action that needs isolation or use a component structure that describes the intended behavior.

Portals solve DOM placement problems such as layering a dialog. They do not create an independent React event root.

### React events and native listeners

Prefer React's `onClick`, `onSubmit`, `onPointerDown`, and related props for elements React renders. React's event system presents React-facing event values and propagation semantics, even though browser events drive the interaction.

When native addEventListener listeners are mixed with React handlers:

- The native DOM path and React tree path can differ, especially with portals.
- Listener ordering depends on where and when listeners are registered and on the native event phase.
- A React event object's `stopPropagation()` does not make unrelated listener assumptions safe.
- React's internal delegation strategy is not a public API.

If a third-party library requires native listeners, isolate the bridge, register and clean up those listeners in the appropriate lifecycle, and test the exact behavior. Avoid using native `stopImmediatePropagation()` as a general way to control React handlers.

---

## Example walkthrough

### A selectable row with an independent action

The row represents a selectable project. Its button opens a menu and should not select the row. The menu behavior is explicitly separated.

~~~jsx
function ProjectRow({ project, onSelect, onOpenMenu }) {
  function handleRowClick() {
    onSelect(project.id);
  }

  function handleMenuClick(event) {
    event.stopPropagation();
    onOpenMenu(project.id);
  }

  return (
    <article onClick={handleRowClick}>
      <h2>{project.name}</h2>
      <button type="button" onClick={handleMenuClick}>
        More options
      </button>
    </article>
  );
}
~~~

Clicking the project title selects the row. Clicking More options runs the button action only. The button is a real button, so it also supports keyboard activation.

If the row itself is implemented as an interactive element, avoid nesting a button inside another button or a link. HTML does not permit nested interactive controls. Use sibling controls or a layout where each action has its own valid semantic element.

### A router link that preserves the browser contract

The router intercepts only a normal primary-button click for a same-tab app destination. The anchor still has a real `href`, and modified clicks are left to the browser.

~~~jsx
function LocalLink({ href, navigate, children }) {
  function handleClick(event) {
    const modified =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      modified
    ) {
      return;
    }

    event.preventDefault();
    navigate(href);
  }

  return <a href={href} onClick={handleClick}>{children}</a>;
}
~~~

A production router should use its own navigation API and account for external links, target, download, fragments, and app base paths. The important point is that event cancellation should preserve browser behaviors that the router does not intend to replace.

### Manually handle a form while preserving validation

The form keeps its required field and type=email behavior. The browser validates before submit. Once valid, the submit handler cancels navigation and handles the data.

~~~jsx
function EmailForm({ onSubmitEmail }) {
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSubmitEmail(String(formData.get("email") ?? ""));
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <button type="submit">Continue</button>
    </form>
  );
}
~~~

If the form instead passes a function to action, use React's Action behavior and do not add `preventDefault()` automatically. The submission path determines who owns the default behavior.

---

## Common mistakes and debugging

### Thinking `stopPropagation()` cancels navigation

**Problem:** A parent handler is stopped, but a link still navigates.

**Fix:** `stopPropagation()` controls ancestor handlers. Call `preventDefault()` if the link's browser navigation should be cancelled.

### Thinking `preventDefault()` stops parent handlers

**Problem:** A form does not reload, but a parent click or submit handler still runs.

**Fix:** `preventDefault()` controls the browser action. Use `stopPropagation()` only if an ancestor handler should not receive the event.

### Stopping propagation everywhere

**Problem:** Parent-level selection, analytics, or other expected behavior no longer runs for child events.

**Fix:** Stop only the events whose parent behavior is incorrect. Prefer explicit callback props when components need clear communication.

### Expecting a target handler to undo a capture handler

**Problem:** A child calls `stopPropagation()` but an ancestor capture handler has already run.

**Fix:** Capture runs before target and bubble handlers. Decide what the capture handler should observe and avoid doing irreversible work there.

### Assuming portal events follow the DOM tree

**Problem:** Clicking a dialog rendered through a portal unexpectedly invokes a React ancestor's handler.

**Fix:** Portal events propagate through the React tree. Stop the relevant event inside the portal or adjust the React component hierarchy.

### Assuming every event bubbles

**Problem:** A parent `onScroll` handler does not run when a nested scroll area moves.

**Fix:** React's `onScroll` does not bubble. Attach the handler to the element that scrolls or use the documented capture prop where appropriate.

### Returning false to cancel an event

**Problem:** A link navigates even though its handler returns false.

**Fix:** React does not interpret false as cancellation. Call `preventDefault()` or `stopPropagation()` explicitly.

### Calling `preventDefault()` too late

**Problem:** A browser action starts before an async request finishes, then code tries to cancel it.

**Fix:** Call `preventDefault()` synchronously at the start of the handler, before await.

### Canceling native link behavior too broadly

**Problem:** Ctrl-click, Command-click, middle-click, or open-in-new-tab behavior is broken by client routing.

**Fix:** Intercept only the navigation cases owned by the router. Preserve modified and non-primary clicks and keep a meaningful `href`.

### Making every button submit a form

**Problem:** A Cancel, menu, or visibility button submits its surrounding form.

**Fix:** Set ``type="button"`` on actions that are not submissions. Use ``type="submit"`` for the submit action.

### Preventing a checkbox toggle instead of updating state

**Problem:** A controlled checkbox appears stuck or disagrees with React state.

**Fix:** Read currentTarget.checked in `onChange` and update state. Do not use `preventDefault()` as a controlled-state mechanism.

### Using a clickable div instead of a button or link

**Problem:** The custom control lacks keyboard activation, focus behavior, or expected semantics.

**Fix:** Use a button for an action and an anchor for navigation. Style the semantic element to match the design.

### Mixing native listeners and React cancellation without tests

**Problem:** A native listener still runs, or an event is stopped in a surprising place.

**Fix:** Keep event handling in React props when possible. If native listeners are necessary, document the boundary and test actual browser behavior for the listener phase and DOM target.

### Using `stopImmediatePropagation()` as a component API

**Problem:** One native listener silently suppresses unrelated listeners on the same DOM node.

**Fix:** Use explicit props and callbacks to coordinate components. Reserve the native method for integrations that specifically require it.

### Canceling an event that has no default action

**Problem:** `preventDefault()` is added to every handler, even though it changes nothing.

**Fix:** Identify the browser action first. Check `cancelable` in diagnostics if needed and remove unnecessary cancellation.

### Forgetting that canceled default behavior remains the application's responsibility

**Problem:** A form no longer reloads, but the user receives no result, error, or pending state.

**Fix:** When taking over a browser action, implement an accessible result and failure path. Native behavior is useful when it matches the task.

---

## Q&A review

### 1. What is event propagation?

It is the event's travel through handlers along a path from the originating element toward ancestors.

### 2. What is the capture phase?

It is the phase in which the event travels from outer ancestors toward the target. React uses props such as `onClickCapture` for capture handlers.

### 3. What is the bubbling phase?

It is the phase after the target handler in which a bubbling event travels toward ancestors.

### 4. In what order do a parent's capture and bubble handlers run around a child click?

The parent capture handler runs first. The child handlers run next. The parent's normal bubbling handler runs afterward if propagation continues.

### 5. What does `stopPropagation()` do?

It prevents an event from continuing through ancestor handlers on the React propagation path. It cannot undo handlers that already ran.

### 6. Does `stopPropagation()` cancel a link or form action?

No. It affects propagation, not the browser's default action.

### 7. What does `preventDefault()` do?

It cancels a `cancelable` browser action, such as a normal form submission or link navigation.

### 8. Does `preventDefault()` stop a parent React handler?

No. A parent can still receive the event unless propagation is stopped.

### 9. Can I `return false` to cancel a React event?

No. Call the relevant event method explicitly.

### 10. Can `preventDefault()` be called after await?

Do not wait. Call it synchronously during event handling, before asynchronous work begins.

### 11. What happens when a child inside a clickable parent is clicked?

The child's handler runs, then the event may bubble to the parent's handler. Both run unless propagation is stopped or the parent chooses to ignore the event.

### 12. Can `stopPropagation()` prevent a capture handler that already ran?

No. Capture runs before target and bubble handlers.

### 13. Do portal events bubble to React parents?

Yes. Portal events follow the React tree, even when the portal's DOM node is elsewhere.

### 14. Does `onScroll` bubble in React?

No. Attach `onScroll` to the element that actually scrolls.

### 15. Does every button in a form submit?

A button defaults to submit unless its type says otherwise. Use ``type="button"`` for a button that should not submit.

### 16. Should a router cancel every anchor click?

No. Preserve browser behavior for modified clicks, non-primary buttons, downloads, and other navigation contexts the router does not own.

### 17. Should a controlled checkbox cancel its click?

Usually no. Read checked in `onChange` and update React state so the next render reflects the value.

### 18. What is `stopImmediatePropagation()`?

It is a native browser method that can prevent other native listeners on the same target from running. It is not a normal React event method.

### 19. How is a form Action different from manual `onSubmit` handling?

A React form Action function receives `FormData` and is managed by React. Manual `onSubmit` handling usually calls `preventDefault()` and takes responsibility for processing and feedback.

### 20. If a form has both an Action and `onSubmit`, what should I check?

React runs the Action after `onSubmit` unless `onSubmit` calls `preventDefault()`. Make sure the handler does not cancel the Action unintentionally.

### 21. Why use a button instead of a clickable div?

A button already provides keyboard activation, focus behavior, and native action semantics.

### 22. When should I stop propagation?

Only when an ancestor handler should not handle that particular interaction. Use explicit callbacks when the parent and child need a clear action contract.

---

## Practice task

Build a project list with selectable rows, a per-row menu button, a dialog rendered through a portal, and a search form.

1. Log the order of capture and bubbling handlers when a row is clicked.
2. Let clicking the row title select the project.
3. Make the menu button open its menu without selecting the row.
4. Keep the menu button semantic and set its type explicitly.
5. Render the dialog with `createPortal` and observe which React ancestor handlers receive a dialog click.
6. Stop only the dialog event that would trigger an unintended ancestor action.
7. Add a search form. Preserve native validation, then prevent page navigation only when the app handles a valid submit.
8. Add an anchor to a project route. Keep its `href` and preserve modified-click and non-primary-click behavior.
9. Add a controlled checkbox and update checked state from `onChange` without canceling the default interaction.
10. Check ``event.cancelable`` and ``event.defaultPrevented`` while debugging a cancellation.
11. Document which layer owns each action: browser, React form Action, or manual handler.

The task is complete when normal browser actions continue to work, each custom interaction has one clear owner, and propagation is stopped only when a parent action would otherwise be incorrect.

---

## Related topics

- [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md)
- [026 - Event Objects and React's Event System](026-event-objects-and-react-event-system.md)
- [028 - Controlled Form Elements](028-controlled-form-elements.md)
- [029 - Text Inputs, Selects, Checkboxes, and Radio Buttons](029-inputs-selects-checkboxes-and-radio-buttons.md)
- [030 - Form Submission and Browser Validation](030-form-submission-and-browser-validation.md)
- [078 - React form Actions and asynchronous submissions](078-react-form-actions.md)
- [097 - Semantic HTML and Accessible React Components](097-semantic-html-and-accessible-components.md)
- [069 - Portals and rendering outside the parent DOM node](069-portals.md)

---

## Official references

- [React: Responding to Events](https://react.dev/learn/responding-to-events)
- [React: Common Components and Event Props](https://react.dev/reference/react-dom/components/common)
- [React: `createPortal`](https://react.dev/reference/react-dom/`createPortal`)
- [React: form](https://react.dev/reference/react-dom/components/form)
- [React: input](https://react.dev/reference/react-dom/components/input)
