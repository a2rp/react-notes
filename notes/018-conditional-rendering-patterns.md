# 018 - Conditional Rendering Patterns

> **Level:** Beginner - **Stage:** Foundations - **Prerequisites:** Topics 007-017
>
> **Core idea:** Conditional rendering uses ordinary JavaScript control flow and expressions to decide which React elements a component returns. Choose the clearest form for the number of states, keep every branch intentional, and remember that mounting or removing a component affects its state and effects.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain how JavaScript conditions select the JSX a component returns.
- Use if statements and early returns for clear component-level branches.
- Use ternary expressions for two concise alternatives.
- Use logical AND for a small optional part of otherwise shared markup.
- Avoid rendering accidental numbers or strings from truthy and falsy expressions.
- Return null when a component intentionally has no UI to display.
- Choose among conditional JSX, variables, and switch statements for different branch counts.
- Model loading, success, empty, and error UI as distinct states.
- Understand how conditional mounting affects component state, effects, focus, and accessibility.
- Keep Hooks unconditional and keep rendering pure.

---

## Prerequisites

Read topics 007-017 first. You should understand JSX expressions, function components, props, composition, and how React renders a component tree.

This chapter focuses on selecting UI based on values a component already has. Topic 019 covers collections and stable list keys. Topic 024 explains how component type, position, and keys affect identity. Topics 037-043 cover state and sharing state. Topic 147 explains the Rules of React, including the Rules of Hooks.

---

## Theory notes

### Conditional rendering is JavaScript control flow

React does not introduce a separate conditional markup language. Write conditions with JavaScript, then return the React elements for the chosen case:

~~~jsx
function Greeting({ isSignedIn, name }) {
  if (isSignedIn) {
    return <p>Welcome back, {name}.</p>;
  }

  return <p>Please sign in to continue.</p>;
}
~~~

When isSignedIn is true, Greeting returns one element tree. Otherwise, it returns the other. React renders the result of the current render. A condition does not directly change the DOM; it helps describe what the UI should look like for the current props and state.

Conditions can depend on props, state, calculated values, or data received from a parent. They should not depend on side effects performed while rendering. A render must remain a pure description: given the same inputs, it should calculate the same output without mutating external values.

### Use if statements and early returns for meaningful branches

An if statement works well when a whole component should show different content, or when a branch needs more than one small expression:

~~~jsx
function AccountPage({ account }) {
  if (!account) {
    return (
      <main>
        <h1>Account unavailable</h1>
        <p>Sign in to view your account.</p>
      </main>
    );
  }

  return (
    <main>
      <h1>{account.displayName}</h1>
      <AccountDetails account={account} />
    </main>
  );
}
~~~

The early return makes the unavailable case visible at the top. The main branch can then focus on the available account without wrapping every line in another condition.

If two branches share most of their structure, avoid copying a large tree just to change a small detail. Keep shared markup in one place and conditionally select the differing content:

~~~jsx
function SaveButton({ isSaving, onSave }) {
  const label = isSaving ? "Saving..." : "Save changes";

  return (
    <button type="button" disabled={isSaving} onClick={onSave}>
      {label}
    </button>
  );
}
~~~

The same button remains in the result. The label and disabled state vary. Choose between separate early returns and shared markup based on which form makes the branches easiest to understand.

### Use a ternary for two alternatives inside JSX

The conditional operator has the form condition ? valueWhenTrue : valueWhenFalse. It is an expression, so it fits in a JSX expression slot:

~~~jsx
function DeliveryEstimate({ isAvailable, date }) {
  return (
    <p>
      {isAvailable
        ? "Arrives by " + date
        : "Delivery estimate unavailable"}
    </p>
  );
}
~~~

Use a ternary when there are two clear alternatives and the expression remains readable. Each side may be JSX, text, a number, or another expression React can render.

Do not force a long decision tree into a nested ternary:

~~~jsx
// Hard to scan and easy to misread.
const message = isLoading
  ? "Loading"
  : hasError
    ? "Could not load"
    : hasItems
      ? "Results ready"
      : "No results";
~~~

Prefer explicit branches when several states have different meanings:

~~~jsx
let message;

if (isLoading) {
  message = "Loading";
} else if (hasError) {
  message = "Could not load";
} else if (hasItems) {
  message = "Results ready";
} else {
  message = "No results";
}
~~~

For a larger set of named states, a switch statement or a small component for each state can make the choices even clearer.

### Use logical AND for a small optional region

The logical AND operator can conditionally include one optional part of otherwise shared JSX:

~~~jsx
function ProfileSummary({ isOnline }) {
  return (
    <section>
      <h2>Profile</h2>
      {isOnline && <p>Available now</p>}
    </section>
  );
}
~~~

JavaScript evaluates the left operand first. If it is falsy, the whole expression becomes that left operand. If it is truthy, the whole expression becomes the right operand. In JSX, false, true, null, and undefined children do not produce visible text. A valid element on the right is included only when the condition is true.

Logical AND is clearest when the left operand is already a boolean. It can become a bug when the left side is a number or string that React renders:

~~~jsx
function InboxCount({ unreadCount }) {
  return (
    <div>
      {unreadCount && <p>You have unread messages.</p>}
    </div>
  );
}
~~~

When unreadCount is 0, JavaScript returns 0 from the expression. React renders that number, so the page displays an unexpected zero. Compare the value explicitly:

~~~jsx
function InboxCount({ unreadCount }) {
  return (
    <div>
      {unreadCount > 0 && <p>You have unread messages.</p>}
    </div>
  );
}
~~~

The same issue can occur with expressions such as items.length && ..., score && ..., or a string value that may be empty. Convert the condition into a boolean comparison, or use a ternary when the false case needs a visible result.

### Render nothing intentionally

There are two related ways to omit UI. A parent can omit a component in its JSX:

~~~jsx
function Page({ showHelp }) {
  return (
    <main>
      <h1>Settings</h1>
      {showHelp && <HelpPanel />}
    </main>
  );
}
~~~

A component can also return null when it decides it has no UI to show:

~~~jsx
function OptionalBadge({ isVisible, label }) {
  if (!isVisible) {
    return null;
  }

  return <span className="badge">{label}</span>;
}
~~~

Returning null is valid. Use it when hiding the entire component is part of that component's responsibility. If the parent already knows whether a feature should exist, conditional inclusion at the parent can make the structure easier to see.

Do not return undefined from a component to mean no UI. Use null for an intentional empty result. As children inside JSX, boolean values and null do not create visible content, but the component itself should return a supported React result.

### Use variables to keep complicated JSX readable

When a condition is clearer in ordinary JavaScript than inside markup, calculate the content before returning:

~~~jsx
function PaymentStatus({ status }) {
  let statusContent;

  if (status === "paid") {
    statusContent = <p role="status">Payment received.</p>;
  } else if (status === "pending") {
    statusContent = <p role="status">Waiting for payment.</p>;
  } else if (status === "failed") {
    statusContent = <p role="alert">Payment failed. Try again.</p>;
  } else {
    statusContent = <p>Payment status is not available.</p>;
  }

  return (
    <section>
      <h2>Payment</h2>
      {statusContent}
    </section>
  );
}
~~~

This keeps the branching logic out of the middle of the element tree and makes the shared heading easy to see. A const can be used for a single expression; use let when the code intentionally assigns one of several possible results.

### Use switch for several mutually exclusive states

When an input has a small set of named, mutually exclusive cases, switch can express them without nested ternaries:

~~~jsx
function ConnectionMessage({ status }) {
  switch (status) {
    case "connecting":
      return <p role="status">Connecting...</p>;
    case "connected":
      return <p role="status">You are connected.</p>;
    case "offline":
      return <p>You are offline.</p>;
    case "failed":
      return <p role="alert">Connection failed.</p>;
    default:
      return <p>Connection status is unknown.</p>;
  }
}
~~~

The default case provides a deliberate fallback. For a closed set of states in TypeScript, an exhaustive check can make newly added cases visible at compile time. In plain JavaScript, validate data at the boundary and retain a useful fallback for unexpected values.

Avoid using switch just because it exists. Two simple alternatives may be clearer with a ternary. A few independent optional regions may be clearer with separate boolean expressions. Choose the control flow that makes the possible states and their output easiest to review.

### Represent loading, empty, success, and error separately

Data-driven UI often has multiple states. Treat them as distinct cases rather than inferring every state from whether an array happens to contain items:

~~~jsx
function SearchResults({ status, products, error }) {
  if (status === "idle") {
    return <p>Enter a search to see products.</p>;
  }

  if (status === "loading") {
    return <p role="status">Searching products...</p>;
  }

  if (status === "error") {
    return <p role="alert">{error}</p>;
  }

  if (products.length === 0) {
    return <p>No products matched your search.</p>;
  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
~~~

This example assumes status is one of idle, loading, error, or success, and products is always an array. In a larger application, make that contract explicit in the state model or validate the incoming data. Do not read products before the branch that establishes it is available.

An empty result is different from a request that has not started, a request that is still running, or a request that failed. Give each state an accurate message and action. An error state may offer a retry. An empty state may explain how to broaden a search. A loading state may preserve existing results if that is the product behavior users need.

Use live region semantics thoughtfully. role="status" suits a non-urgent status update. role="alert" is assertive and should be reserved for messages that need immediate attention. Do not add live roles to every changing region without considering how assistive technology will announce it.

### Make boolean conditions mean what the UI needs

A condition should describe the decision being made. Avoid relying on accidental truthiness when the domain has meaningful values such as 0, an empty string, or an empty array:

~~~jsx
function CartSummary({ itemCount }) {
  if (itemCount === 0) {
    return <p>Your cart is empty.</p>;
  }

  return <p>{itemCount} items in your cart.</p>;
}
~~~

JavaScript considers an empty array truthy. This means items && ... does not test whether items contains anything; it only tests whether the array exists. Test items.length when the distinction is between an empty and non-empty collection.

Use a condition that matches the intent:

- Check a boolean when the question is whether a feature is enabled.
- Compare a number when zero is a meaningful value.
- Check a collection length when the question is whether it has entries.
- Check for null or undefined when the question is whether a value is present.
- Validate a string when whitespace-only content should count as empty.

Do not overload one variable to mean several unrelated states. A boolean like hasData cannot by itself distinguish data that is loading, unavailable, empty, or invalid.

### Use fallback operators only when their meaning fits

The logical OR operator returns one of its operands. It is often used to choose fallback text, but it treats every falsy value as missing:

~~~jsx
function UserLabel({ displayName }) {
  const label = displayName || "Guest";
  return <p>{label}</p>;
}
~~~

This is appropriate if an empty string should use the fallback. If an empty string is an intentional value, the nullish coalescing operator only uses the fallback for null or undefined:

~~~jsx
function UserLabel({ displayName }) {
  const label = displayName ?? "Guest";
  return <p>{label}</p>;
}
~~~

Neither operator automatically means “render nothing.” They select a JavaScript value. React then renders that value according to its child rules. Use a ternary when the two cases should render different UI, and use a boolean condition when a region should be included or omitted.

Avoid mixing logical OR and nullish coalescing in one expression without parentheses. JavaScript requires the grouping to be explicit, and the two operators have different definitions of a missing value.

### Conditional rendering does not replace event handling or state

Conditions display the result of current values; they do not make those values change. To open a menu, a button event handler updates state, and the next render uses that state:

~~~jsx
import { useState } from "react";

function DetailsDisclosure({ children }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(open => !open)}
      >
        {isOpen ? "Hide details" : "Show details"}
      </button>
      {isOpen && <div>{children}</div>}
    </section>
  );
}
~~~

The event changes state. The render reads that state and includes or omits the details. Do not mutate a variable during rendering and expect React to notice. Topic 025 covers events, and topics 037-043 cover state.

### Keep Hooks at the top level

Conditional rendering does not make it valid to call a Hook only for one branch. Hooks must be called at the top level of a function component or custom Hook, before any conditional return:

~~~jsx
// Incorrect: the Hook is skipped on some renders.
function Profile({ user }) {
  if (!user) {
    return <p>No profile.</p>;
  }

  const [tab, setTab] = useState("overview");
  return <ProfileTabs tab={tab} onChange={setTab} />;
}
~~~

Move the Hook before the branch, or move branch-specific state into a child component that is rendered only for that branch:

~~~jsx
import { useState } from "react";

function Profile({ user }) {
  if (!user) {
    return <p>No profile.</p>;
  }

  return <ProfileTabs />;
}

function ProfileTabs() {
  const [tab, setTab] = useState("overview");
  return <ProfileTabsView tab={tab} onChange={setTab} />;
}
~~~

The Profile component itself does not call Hooks, so its early return is fine. ProfileTabs owns its state whenever that component is rendered. Follow the Rules of Hooks for every component and custom Hook.

### Know what conditional mounting does to component state

When a condition removes a component from the rendered tree, React unmounts that component. Its local state is discarded, and its Effects are cleaned up. If it is rendered again later, it mounts as a new instance with initial state:

~~~jsx
function EditorArea({ isEditing, document }) {
  return isEditing
    ? <DocumentEditor document={document} />
    : <DocumentPreview document={document} />;
}
~~~

Switching between different component types at this position replaces one subtree with another. If DocumentEditor has local draft state, removing it discards that draft unless the draft is stored in a component that remains mounted or persisted elsewhere. This behavior can be correct for a form that should reset each time it opens. It can be surprising for a draft the user expects to keep.

If state should survive a visual mode change, keep the state in a stable parent and pass it to the conditional child, or keep the same state-owning component mounted and vary its presentation. If the goal is intentionally to reset state when an identity changes, a deliberate key can be appropriate. Topic 024 explains identity and keys in detail.

Using CSS to visually hide a subtree is not equivalent to removing it. Hidden components remain mounted, so their state and Effects remain active. A hidden interactive element can also create focus and accessibility problems if the hiding technique is wrong. Choose mounting behavior and semantics intentionally.

### Conditional content needs accessible structure

Changing or removing content can affect keyboard and screen-reader users:

- Keep a control's accessible name understandable when its visual label changes.
- Use aria-expanded on a disclosure control and connect it to the controlled region when that relationship is useful.
- Move focus deliberately when a dialog or menu opens or closes.
- Do not rely on color alone to distinguish a successful, pending, or failed status.
- Use status announcements for meaningful updates, without announcing every minor render.
- Ensure removing an element does not leave focus in an unexpected place.

Conditional rendering only selects elements. It does not automatically provide focus management, keyboard interaction, status announcements, or correct HTML semantics.

### Keep render logic pure and avoid work with side effects

Do not make a condition perform a side effect while React renders:

~~~jsx
// Avoid changing external state as part of rendering.
function Account({ user }) {
  if (!user) {
    localStorage.removeItem("account");
  }

  return user ? <AccountDetails user={user} /> : <SignInPrompt />;
}
~~~

Rendering may run more than once, especially in development checks. Use event handlers for actions caused by a user, and use an Effect for synchronization with an external system when one is actually needed. A condition should determine the returned UI, not send requests, mutate storage, or update another component.

---

## Example walkthrough

### Build a profile area with clear states

Consider a profile section that can be signed out, loading, unavailable, or ready. Each state should have one clear meaning:

~~~jsx
function ProfileArea({ status, user, error }) {
  if (status === "signedOut") {
    return <SignInPrompt />;
  }

  if (status === "loading") {
    return <p role="status">Loading profile...</p>;
  }

  if (status === "error") {
    return <p role="alert">{error}</p>;
  }

  if (status !== "ready" || !user) {
    return <p>Profile information is unavailable.</p>;
  }

  return (
    <section aria-labelledby="profile-heading">
      <h2 id="profile-heading">Your profile</h2>
      <p>{user.displayName}</p>
      {user.isVerified && <VerifiedBadge />}
      <ProfileActions user={user} />
    </section>
  );
}
~~~

The order is deliberate:

1. Signed-out users get the sign-in action.
2. Loading users get a concise progress message.
3. Failed requests get an error message.
4. Unexpected or incomplete data gets a safe fallback.
5. Only the ready branch reads and renders the profile details.

If multiple ProfileArea instances can appear on one page, the static heading id must be unique. Pass a unique id from the caller or use useId. Topic 060 covers useId.

### Keep common structure outside the branch

Sometimes only one region changes. Keep stable content shared instead of duplicating the whole page:

~~~jsx
function ReportPanel({ status, report, error }) {
  let body;

  if (status === "loading") {
    body = <p role="status">Loading report...</p>;
  } else if (status === "error") {
    body = <p role="alert">{error}</p>;
  } else if (status === "ready" && report) {
    body = <ReportDetails report={report} />;
  } else {
    body = <p>No report is available.</p>;
  }

  return (
    <section className="report-panel">
      <h2>Monthly report</h2>
      <div className="report-panel-body">{body}</div>
    </section>
  );
}
~~~

The panel heading and layout remain stable. Only its body is selected from the current state. This approach is useful when several branches fit inside the same semantic region.

### Handle empty lists separately from missing lists

An empty array and a missing value are different inputs. Define the component contract and make the distinction explicit:

~~~jsx
function TaskList({ tasks }) {
  if (!tasks) {
    return <p>Task data has not been provided.</p>;
  }

  if (tasks.length === 0) {
    return <p>No tasks yet. Create one to get started.</p>;
  }

  return (
    <ul>
      {tasks.map(task => (
        <li key={task.id}>{task.title}</li>
      ))}
    </ul>
  );
}
~~~

If tasks is guaranteed to always be an array, simplify the contract and handle only the empty and populated cases. Do not add defensive branches for impossible values without a reason; define and validate data at the boundary.

### Filter collections before rendering when items should be excluded

When a condition decides whether a data item belongs in a collection at all, filtering the data before mapping often makes the render intent clear:

~~~jsx
function AvailableProducts({ products }) {
  const availableProducts = products.filter(product => product.inStock);

  if (availableProducts.length === 0) {
    return <p>No products are currently available.</p>;
  }

  return (
    <ul>
      {availableProducts.map(product => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
~~~

Use a conditional inside map when each source item must retain its own position or has a distinct output rule. Use filter when excluded items should not be part of the displayed collection. In either case, the elements returned from map need stable keys. Topic 019 covers collection rendering and keys.

### Keep a disclosure's control available in both states

The disclosure button must remain present so the user can both reveal and hide its content:

~~~jsx
function FaqItem({ question, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <section>
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
          onClick={() => setIsOpen(open => !open)}
        >
          {question}
        </button>
      </h3>
      {isOpen && (
        <div id={panelId}>
          {children}
        </div>
      )}
    </section>
  );
}
~~~

This snippet uses useState and useId, so import both from React in a complete module. Conditional rendering controls whether the answer is present. When the answer is mounted, aria-controls points to its id; aria-expanded reports whether it is currently open. Since closing removes the answer, any local state inside its children resets when reopened. If the answer should stay mounted and preserve state, render the panel with hidden={!isOpen} instead and account for its continued effects and focus behavior. For a large disclosure or accordion pattern, also review keyboard behavior and the specific accessibility requirements of the interaction.

### Choose a branch style based on what changes

For a whole page mode, early returns make each state easy to scan. For a small alternative label, use a ternary. For a boolean optional hint, use logical AND. For a region with several possible states, use a variable or switch. For repeated data, combine the data branch with a list mapping and stable keys.

Do not select syntax only because it uses fewer lines. The most useful version tells a reader which states exist, which content belongs to each state, and what happens when an unexpected value appears.

---

## Common mistakes and debugging

### Rendering zero from logical AND

**Problem:** Combining a numeric count with logical AND to conditionally include a paragraph displays 0 when the count is zero.

**Fix:** Compare the count to zero before using logical AND, or choose a ternary if zero has its own visible message.

### Using array truthiness to test whether a list has entries

**Problem:** An empty array is truthy, so checking whether the array exists does not determine whether it contains entries.

**Fix:** Check items.length when the question is whether the collection has entries. Also decide whether an empty state should appear.

### Treating every falsy value as missing

**Problem:** A valid zero, false, or empty string is hidden by a broad truthiness check.

**Fix:** Compare against the exact value or validate it according to the data contract.

### Nesting ternaries until the branches are difficult to scan

**Problem:** Several UI states are squeezed into a chain of conditional expressions.

**Fix:** Use early returns, a switch, or a named content variable for multiple states.

### Duplicating a large element tree for a small difference

**Problem:** Two branches repeat the same structure and drift apart during later changes.

**Fix:** Keep shared markup in one place and conditionally vary the specific label, class, prop, or child that changes.

### Combining unrelated states into one boolean

**Problem:** A single hasData flag cannot distinguish idle, loading, error, empty, and ready.

**Fix:** Model the relevant states explicitly and give each a clear UI result.

### Accessing data before checking whether it exists

**Problem:** A render reads user.name or products.length while the data is still missing.

**Fix:** Branch before reading nested fields, or establish and validate a safe data contract.

### Returning undefined to hide a component

**Problem:** A component has a branch that falls through without returning a valid result.

**Fix:** Return null intentionally, or conditionally include the component from its parent.

### Calling a Hook after a conditional return

**Problem:** A component calls fewer Hooks on some render paths.

**Fix:** Call Hooks unconditionally at the top level, or move branch-specific Hook usage into a child component.

### Expecting a conditional child to keep local state after removal

**Problem:** Input or draft state disappears when a branch removes the component.

**Fix:** Keep the child mounted, lift state to a stable owner, or persist it intentionally. Check whether a reset is actually desired.

### Hiding content visually but leaving it interactive

**Problem:** CSS makes a region appear hidden while keyboard focus or assistive technology can still reach its controls.

**Fix:** Use a hiding pattern that matches the desired semantics and focus behavior. Remove the subtree when it should not exist, or use a suitable hidden state.

### Hiding a whole interactive area without managing focus

**Problem:** Focus remains on a control that disappears, or is moved unpredictably.

**Fix:** Decide where focus belongs when opening and closing the UI. Conditional markup alone does not manage focus.

### Performing side effects during rendering

**Problem:** A branch writes to storage, changes a global value, or starts a request while calculating JSX.

**Fix:** Keep rendering pure. Handle user actions in event handlers and synchronize external systems with an Effect when appropriate.

### Using a condition to call or skip a Hook

**Problem:** A Hook appears inside an if statement or only on one conditional path.

**Fix:** Keep Hook calls at the top level. A child component can own state for a branch that is only sometimes mounted.

---

## Q&A review

### 1. What is conditional rendering?

It is using JavaScript conditions to return different React elements for the current props and state.

### 2. Is there a special conditional syntax in JSX?

No. JSX expressions use JavaScript constructs such as if statements outside the markup, ternaries, and logical operators.

### 3. When is an if statement a good choice?

Use it for meaningful component-level branches, early exits, or logic that needs several statements.

### 4. When is a ternary a good choice?

Use it for two short alternatives that are easy to read in context.

### 5. When is logical AND a good choice?

Use it to include one optional region when the left operand is a boolean condition.

### 6. Why can logical AND with a numeric count display zero?

JavaScript returns the left operand when it is falsy. If count is 0, the expression evaluates to 0, and React renders that number.

### 7. How do I prevent zero from appearing?

Use an explicit boolean expression such as checking that the count is greater than zero before including the region.

### 8. What does returning null mean?

It means the component intentionally contributes no UI to the current render.

### 9. Should a component return undefined to render nothing?

No. Return null for an intentional empty result.

### 10. How should I display several mutually exclusive states?

Use early returns, a switch, or a named content variable with clear branches and a useful fallback.

### 11. Is an empty array falsy?

No. Arrays are truthy in JavaScript. Check the array length when you need to know whether it contains items.

### 12. Should an empty result be shown as a loading state?

No. Loading and empty are different states. Show a loading message while work is pending and an empty message when work succeeds with no results.

### 13. What happens to local state when a conditional child is removed?

React unmounts the child and discards its local state. Rendering it again creates a new instance with initial state.

### 14. Does CSS hiding have the same effect as conditional removal?

No. A visually hidden component can remain mounted with active state and Effects. Its controls may also remain available to keyboard or assistive technology.

### 15. Can I call a Hook only when a condition is true?

No. Hooks must be called at the top level on every render. Move branch-specific Hook usage into a child component when appropriate.

### 16. Do conditions update the value they test?

No. They only choose output based on current inputs. An event handler or other state owner must update the value.

### 17. Should rendering a branch start a request or mutate storage?

No. Keep render logic pure. Use an event handler or an Effect for external work when appropriate.

### 18. How should errors be announced?

Use clear text and semantics appropriate to urgency. role="alert" is assertive and should be reserved for errors that need immediate attention.

### 19. How do conditions work with lists?

Branch on whether the list is available or empty, and give mapped elements stable keys. See topic 019.

### 20. How can I tell whether a branch should be a component?

Extract it when it has a clear responsibility, is reusable, or makes the parent easier to understand. See topics 020 and 022.

---

## Practice task

Build a search results panel with clear conditional states.

1. Define the states idle, loading, error, and success.
2. Show a short prompt when the user has not started a search.
3. Show a non-urgent status message while results are loading.
4. Show the error message and a retry action when the request fails.
5. Show a distinct empty state when a successful search has no matches.
6. Render the matching result cards when a successful search has results.
7. Give every mapped card a stable key.
8. Keep shared panel heading and layout outside the state-specific content where that makes the markup clearer.
9. Avoid logical AND expressions whose left side can be zero or an empty string.
10. Check that keyboard focus remains sensible when loading, results, and errors replace one another.
11. Decide which state should own the search value and request status, and pass each component only the props it needs.

The task is complete when every state has an intentional message or interface, unexpected inputs have a safe fallback, list entries have stable keys, and switching branches does not discard state the user expects to keep.

---

## Related topics

- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [008 - JavaScript expressions, attributes, and escaping in JSX](008-jsx-expressions-attributes-and-escaping.md)
- [013 - Function components and component naming](013-function-components-and-naming.md)
- [014 - Props and passing data](014-props-and-passing-data.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [019 - Rendering collections and choosing stable keys](019-rendering-collections-and-stable-keys.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [037 - State with useState](037-state-with-usestate.md)
- [038 - State as a render snapshot](038-state-as-a-render-snapshot.md)
- [042 - Derived values and avoiding duplicated state](042-derived-values-and-duplicated-state.md)
- [043 - Lifting state up and sharing data](043-lifting-state-up-and-sharing-data.md)
- [047 - Reducer design, transitions, and state machines](047-reducer-design-and-state-machines.md)
- [147 - Rules of React](147-rules-of-react.md)

---

## Official references

- [React: Conditional Rendering](https://react.dev/learn/conditional-rendering)
- [React: Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
- [React: Rules of React](https://react.dev/reference/rules)
- [React: Rendering Lists](https://react.dev/learn/rendering-lists)
- [React: Responding to Events](https://react.dev/learn/responding-to-events)
