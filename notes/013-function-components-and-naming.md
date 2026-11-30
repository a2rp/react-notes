# 013 - Function Components and Component Naming

> **Level:** Beginner - **Stage:** Foundations - **Prerequisites:** Topics 007-012
>
> **Core idea:** A function component is a JavaScript function that describes a piece of UI by returning React nodes. Give it a clear name that starts with an uppercase letter, then use it in JSX as `<ComponentName />`. Let React call the component so React can manage its identity, rendering, and Hooks.

## Learning objectives

By the end of this chapter, you should be able to:

- Define a React function component with a clear, descriptive name.
- Explain how JSX distinguishes a component such as `<ProfileCard />` from a built-in HTML tag such as `<article>`.
- Use a component in JSX rather than calling its function directly.
- Return JSX, a Fragment, or another appropriate React node from a component.
- Compose components by rendering one component inside another.
- Choose a named function declaration or a named function expression that is easy to debug.
- Define component functions at module scope so their identity remains stable.
- Separate a React component from an ordinary helper function.
- Identify common naming, return, and nesting mistakes.

---

## Prerequisites

Read topics 007-012 first. You should be able to read JSX, return sibling content through a Fragment, create a React root, and recognize why render logic should be safe for React to call more than once.

This chapter introduces component functions and naming. Topics 014-016 cover props, default values, and children. Topics 017-020 cover composition and component boundaries. Topic 021 develops pure rendering in depth. Topic 049 covers the Rules of Hooks.

---

## Theory notes

### Components are reusable descriptions of UI

A web page contains many recognizable pieces of interface: navigation bars, article previews, profile cards, buttons, and lists. A React component gives a piece of UI a name and a place in the component tree.

~~~jsx
function WelcomeMessage() {
  return <h1>Welcome to the dashboard</h1>;
}
~~~

`WelcomeMessage` is a function. Its return value describes what React should render. It does not directly create or return an `h1` DOM element by calling `document.createElement`; React interprets the JSX and manages the browser DOM.

A component can describe an entire screen or one small reusable part. Components can contain other components, so an app's UI can be organized as a tree rather than one large block of markup.

### A basic function component

A function component has a JavaScript function definition and returns a React node:

~~~jsx
function StatusMessage() {
  return (
    <p className="status-message">
      Your changes have been saved.
    </p>
  );
}
~~~

The function body can include local variables and ordinary calculations that are safe during rendering. The returned JSX describes the visible output. A component can also return a Fragment, a collection of React nodes, or `null` when it intentionally renders no UI.

~~~jsx
function OptionalNotice({ isVisible }) {
  if (!isVisible) {
    return null;
  }

  return <p role="status">A new version is available.</p>;
}
~~~

For an ordinary component, make every path return a deliberate React node. An accidental missing `return` often produces a blank result or a React error that is harder to understand than an explicit `null`.

When an arrow function uses a block body with braces, it needs an explicit `return`:

~~~jsx
const StatusMessage = () => {
  return <p>Your changes have been saved.</p>;
};
~~~

An arrow function with an expression body returns that expression implicitly:

~~~jsx
const StatusMessage = () => <p>Your changes have been saved.</p>;
~~~

Both forms can define components. For learning and debugging, a named function declaration is often the clearest starting point.

### Component names start with an uppercase letter

In JSX, capitalization distinguishes a component variable from a built-in tag name:

~~~jsx
function ProfileCard() {
  return <article>Profile information</article>;
}

function Page() {
  return (
    <main>
      <ProfileCard />
    </main>
  );
}
~~~

`<article>` begins with a lowercase letter, so JSX treats it as an HTML tag. `<ProfileCard />` begins with an uppercase letter, so JSX resolves `ProfileCard` as a JavaScript variable and treats it as a React component.

This is not only a naming style preference. Consider a lowercase function:

~~~jsx
function profileCard() {
  return <article>Profile information</article>;
}

function Page() {
  return <profileCard />;
}
~~~

`<profileCard />` is interpreted like an intrinsic tag name, not as a call to the local `profileCard` function. The function will not be rendered as the component the author intended. Rename the function and JSX tag to `ProfileCard`.

Use PascalCase for React component names:

- `ProfileCard`
- `SearchResults`
- `AccountSettingsPage`
- `ProductPrice`

Use lowercase or camelCase names for ordinary JavaScript values and helper functions, such as `formatPrice` or `filterVisibleItems`. Do not capitalize every helper function. Reserve the component naming convention for functions used as React components.

### Choose names that explain the component's role

A useful name tells a reader what part of the interface the component represents. Prefer `ShippingAddressForm` to `Box2`, `UserAvatar` to `ImageThing`, and `SearchResults` to `Data`. Use names consistent with the surrounding codebase and avoid abbreviations that only the original author understands.

Component names are visible in React DevTools and commonly appear in warnings, error component stacks, and debugging output. Descriptive names make it easier to find the component that produced a part of the UI.

Use a valid JavaScript identifier. A function name cannot contain spaces or hyphens. The JSX tag uses the same capitalization and spelling as the function:

~~~jsx
function PasswordResetForm() {
  return <form>{/* form controls */}</form>;
}

function AccountPage() {
  return <PasswordResetForm />;
}
~~~

JavaScript and module paths can be case-sensitive depending on the operating system and toolchain. Keep import paths consistent with the exact filename, especially when code runs on both Windows and case-sensitive systems.

### Built-in HTML tags and custom elements are different from React components

Lowercase JSX names such as `<button>`, `<header>`, and `<my-widget>` are treated as host or intrinsic elements. They do not resolve to a local capitalized React function. A hyphenated custom element name follows the web platform's custom element convention; it is not a way to refer to a React function with a lowercase name.

~~~jsx
function SearchButton() {
  return <button type="button">Search</button>;
}

function SearchPanel() {
  return (
    <section>
      <SearchButton />
    </section>
  );
}
~~~

Use the built-in HTML tag that describes the actual browser element. Use an uppercase JSX name when you want React to render a component function.

### Render a component with JSX

Use a component as a JSX element:

~~~jsx
function Page() {
  return <WelcomeMessage />;
}
~~~

Do not call the component like an ordinary helper function:

~~~jsx
function Page() {
  return WelcomeMessage();
}
~~~

React must control when and how components are called. A JSX component element gives React a component type and its position in the tree. React uses that structure to coordinate rendering, state, context, debugging, and optimization. Directly calling a component bypasses that component boundary and can break Hooks and component identity.

This rule applies even if a function component currently has no Hooks. Keeping the component invocation in JSX means a future addition of Hooks or state does not make a previously direct function call invalid.

Use ordinary function calls for ordinary helper functions that return data rather than component trees:

~~~jsx
function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

function ProductPrice({ amount }) {
  const label = formatPrice(amount);
  return <p>{label}</p>;
}
~~~

`formatPrice(amount)` is a helper calculation. `<ProductPrice />` is a component element that React renders.

### Components compose into a tree

One component can render other components as part of its output:

~~~jsx
function UserAvatar() {
  return <img src="/images/user.png" alt="" />;
}

function UserProfile() {
  return (
    <article className="user-profile">
      <UserAvatar />
      <h1>Jordan Lee</h1>
      <p>Frontend developer</p>
    </article>
  );
}

function Dashboard() {
  return (
    <main>
      <h1>Team dashboard</h1>
      <UserProfile />
    </main>
  );
}
~~~

The tree is `Dashboard` containing `UserProfile`, which contains `UserAvatar` and native HTML elements. Each component can focus on a recognizable part of the interface. The composition does not require each component to live in a separate file; file boundaries are an organization choice.

`UserAvatar` returns an image with an empty `alt` here because the nearby heading already provides the person's name and the image is decorative in this example. In a real interface, decide whether the image conveys information and provide suitable alternative text when it does.

Props are how a parent supplies changing data to a child. This chapter uses only a small example; topics 014 and 015 explain props and destructuring in detail:

~~~jsx
function Greeting({ name }) {
  return <h1>Hello, {name}</h1>;
}

function HomePage() {
  return <Greeting name="Jordan" />;
}
~~~

### Define components at module scope

Define a component at the top level of a module, outside other component functions:

~~~jsx
function ProfileEditor() {
  return <input aria-label="Display name" />;
}

function AccountPage() {
  return (
    <main>
      <h1>Account</h1>
      <ProfileEditor />
    </main>
  );
}
~~~

Avoid defining a component inside another component:

~~~jsx
function AccountPage() {
  function ProfileEditor() {
    return <input aria-label="Display name" />;
  }

  return <ProfileEditor />;
}
~~~

Every time `AccountPage` runs, it creates a new `ProfileEditor` function. React sees a different component type at that position and may discard and recreate the nested subtree on each parent render. This can reset input state, lose focus, and do unnecessary work.

Move the component to module scope and pass any needed values through props:

~~~jsx
function ProfileEditor({ initialName }) {
  return <input aria-label="Display name" defaultValue={initialName} />;
}

function AccountPage() {
  return <ProfileEditor initialName="Jordan" />;
}
~~~

The same rule applies to component functions declared inside loops, event handlers, or other functions. A component type should keep a stable identity between renders. Topic 024 discusses how identity, position, and keys affect state preservation.

### Named function declarations and arrow functions

React supports function declarations, named function expressions, and arrow functions assigned to variables. For example:

~~~jsx
function SaveButton() {
  return <button type="button">Save</button>;
}
~~~

~~~jsx
const SaveButton = function SaveButton() {
  return <button type="button">Save</button>;
};
~~~

~~~jsx
const SaveButton = () => <button type="button">Save</button>;
~~~

All three can be used as `<SaveButton />`. Pick one style and follow the project's conventions. A named declaration is explicit and easy for beginners to inspect. An arrow function can be convenient for small components, especially when code already uses that style.

Avoid an anonymous default export such as:

~~~jsx
export default () => <h1>Settings</h1>;
~~~

An anonymous component gives debugging tools less useful name information. Prefer a named function and then export it:

~~~jsx
export default function SettingsPage() {
  return <h1>Settings</h1>;
}
~~~

The `export default` syntax is standard JavaScript, not special React syntax. A file can export its main component this way, or use named exports when that better fits the project. Topic 020 discusses component boundaries and responsibility; follow the repository's established file and export style.

### Component names and filenames

React requires the function name used as a component to start with an uppercase letter. React does not require the file to have the same name. Still, a filename matching the main component is a helpful convention:

~~~text
UserProfile.jsx
~~~

~~~jsx
export default function UserProfile() {
  return <article>User profile</article>;
}
~~~

This makes it easier to search for `UserProfile` and find its implementation. A project can use `.js`, `.jsx`, `.ts`, or `.tsx` files depending on its tooling and TypeScript use. The filename extension and import resolution rules come from the project setup, not from React's component naming rule.

### Components describe UI and do not perform render-time side effects

A function component should calculate the UI from its current inputs. Do not mutate a prop, write to a shared module variable, change the DOM directly, or start external work merely because the component function ran. React can render more than once and may discard a render result.

~~~jsx
function ItemList({ items }) {
  const visibleItems = items.filter(item => !item.hidden);

  return (
    <ul>
      {visibleItems.map(item => (
        <li key={item.id}>{item.label}</li>
      ))}
    </ul>
  );
}
~~~

The component derives a new list and returns JSX without changing the original `items`. Put user-triggered work in event handlers. Put synchronization with an external system in an Effect when an Effect is appropriate. Topic 021 covers purity; topics 052-054 cover Effects and cleanup.

### Component output is not limited to one HTML element

A component does not need to return a `div`. It may return a semantic element, a Fragment, another component, or a conditional empty result:

~~~jsx
function SettingsContent({ isReady }) {
  if (!isReady) {
    return null;
  }

  return (
    <>
      <h1>Settings</h1>
      <SettingsForm />
    </>
  );
}
~~~

The `SettingsContent` component itself is still one component type even though its returned children are multiple nodes. Topic 010 explains Fragments. Topic 018 covers conditional rendering patterns.

Do not return arbitrary plain JavaScript objects as if they were UI. A value used as a child must be a valid React node. If an object represents data, select the fields to render or pass it to another component through props.

---

## Example walkthrough

### Build a small component tree

~~~jsx
function ProductTitle() {
  return <h2>Reusable water bottle</h2>;
}

function ProductSummary() {
  return <p>Insulated stainless steel, 750 ml.</p>;
}

function ProductCard() {
  return (
    <article className="product-card">
      <ProductTitle />
      <ProductSummary />
      <button type="button">Add to cart</button>
    </article>
  );
}

function CatalogPage() {
  return (
    <main>
      <h1>Catalog</h1>
      <ProductCard />
    </main>
  );
}
~~~

1. `ProductTitle`, `ProductSummary`, `ProductCard`, and `CatalogPage` are function components because they are used as JSX component elements.
2. Their PascalCase names tell JSX to resolve JavaScript component values.
3. `ProductCard` composes two child components with a native button and wraps them in a semantic `article`.
4. `CatalogPage` composes the product card into a page layout.
5. React calls the components as it renders the tree. Application code does not call `ProductCard()` directly.

For a small card this could be written as one component. Extract a component when a part has a clear responsibility, useful reuse, or a meaningful boundary. Topic 020 explores how to choose boundaries without splitting every line into its own component.

### Keep a component's identity stable

~~~jsx
function SearchField() {
  return <input aria-label="Search products" />;
}

function SearchPage() {
  return (
    <main>
      <h1>Search</h1>
      <SearchField />
    </main>
  );
}
~~~

`SearchField` is declared once at module scope. Each render of `SearchPage` returns the same component type in the same tree position. If `SearchField` later owns state, React can preserve that state when `SearchPage` updates, subject to normal identity rules.

If `SearchField` were created inside `SearchPage`, each call to `SearchPage` would create a new function. React would treat the new function as a different component type and recreate the nested subtree. This is why a nested component can appear to lose input state or focus every time its parent updates.

---

## Common mistakes and debugging

### Starting a component name with a lowercase letter

**Problem:** A function called `userCard` is used as `<userCard />`.

**Fix:** Rename it to `UserCard` and use `<UserCard />`. Lowercase JSX names are interpreted as built-in or custom host elements.

### Calling a component as a regular function

**Problem:** Code uses `UserCard()` or places `UserCard()` in JSX.

**Fix:** Use `<UserCard />`. React must own component calls so it can manage component identity and Hooks.

### Forgetting `return` in a block-bodied arrow function

**Problem:** A component uses `() => { <h1>Title</h1> }` and displays nothing.

**Fix:** Add `return`, or use an expression body: `() => <h1>Title</h1>`.

### Exporting an anonymous component

**Problem:** A file contains `export default () => ...` and debugging output has an unhelpful name.

**Fix:** Give the function a descriptive name, such as `export default function ProfileCard() { ... }`.

### Defining a component inside another component

**Problem:** A child component resets its state or loses focus whenever the parent renders.

**Fix:** Move the child definition to module scope and pass changing values as props.

### Using a component name as an HTML tag

**Problem:** JSX uses `<ProductCard>` without the slash or closing tag, or misspells the identifier's capitalization.

**Fix:** Use valid JSX such as `<ProductCard />` and ensure the identifier matches the component name exactly.

### Returning an object as visible UI

**Problem:** A component returns a raw data object, which is not a renderable child.

**Fix:** Render fields from the object or pass it to a child component as a prop.

### Putting side effects in the component body

**Problem:** A render changes shared data, writes to the DOM, or opens an external connection.

**Fix:** Keep render calculations pure. Use event handlers for interaction and Effects for synchronization with external systems when appropriate.

### Making every small piece its own component

**Problem:** The tree becomes difficult to follow because components have no distinct role or reuse.

**Fix:** Extract components where a responsibility, repeated pattern, or useful boundary makes the code clearer. A component can also contain ordinary HTML and helpers.

### Assuming the component and file must have the same name

**Problem:** A project move or import is blocked because the author assumes React requires exact file naming.

**Fix:** React requires the component identifier used in JSX to be capitalized. Matching the filename is a convention that improves navigation, not a React runtime rule.

---

## Q&A review

### 1. What is a function component?

A JavaScript function that describes UI by returning React nodes and is rendered by React as part of a component tree.

### 2. How should a component name be capitalized?

Start it with an uppercase letter and commonly use PascalCase, such as `UserProfile`.

### 3. Why does JSX capitalization matter?

Uppercase JSX names resolve to JavaScript component variables. Lowercase names are treated as built-in or custom host tags.

### 4. How do I render a component?

Use JSX, such as `<UserProfile />`. Do not call `UserProfile()` directly.

### 5. What does React get from `<UserProfile />`?

A React element description that identifies the component type. React decides when to call it as part of rendering the tree.

### 6. Can a component return a Fragment?

Yes. A Fragment groups sibling nodes without adding a DOM wrapper. See topic 010.

### 7. Can a component return `null`?

Yes. `null` is useful when the component intentionally renders no UI for the current state.

### 8. Must every component return a `div`?

No. It can return semantic markup, a Fragment, another component, or an intentional empty result.

### 9. Are arrow functions valid components?

Yes, if used as a named component value in JSX. Named function declarations are often easier to read and debug when learning.

### 10. Why are anonymous default component exports discouraged?

They provide less useful names in debugging tools and component stacks. Export a named function instead.

### 11. Does every component need its own file?

No. File boundaries are an organization choice. Split components when the separation improves reuse, clarity, or ownership.

### 12. Can one component render another component?

Yes. Writing `<ChildComponent />` in a parent's JSX composes the child into the tree.

### 13. Why should component definitions stay outside other components?

A nested definition creates a new function identity each time its parent runs. React may treat it as a new component type and reset the subtree.

### 14. What is the difference between a component and a helper function?

A component is used as a JSX component element and returns UI. A helper is called as ordinary JavaScript to calculate or transform a value.

### 15. Is `formatPrice()` a component?

Not just because it is a function. A lowercase helper called directly to return a string is an ordinary JavaScript function.

### 16. Can a component use props?

Yes. React passes the component's props object to its function. Topics 014 and 015 cover passing and reading props.

### 17. Can a component change shared data while rendering?

It should not. Render should calculate output without mutating props, state snapshots, or external values.

### 18. What happens if an arrow component uses braces but no `return`?

The function returns `undefined` because a block body does not implicitly return its contents. Add a return statement or use an expression body.

### 19. Is a matching filename required by React?

No. Matching component and file names is a common convention, not a runtime requirement.

### 20. Can JavaScript call a function component directly?

JavaScript can call any function, but application code should not directly call React component functions. Use JSX so React controls their execution.

---

## Practice task

Create a small `TeamPage` component tree with `TeamPage`, `TeamMemberCard`, and `MemberAvatar` components.

1. Give each component a clear PascalCase name.
2. Define every component at module scope.
3. Render components with JSX rather than calling their functions.
4. Use semantic HTML elements for the actual page structure.
5. Pass a member name or title as a prop, keeping the prop logic simple for now.
6. Add one ordinary helper such as `formatRole` and call it as a normal function from render.
7. Add a comment to identify which function is a React component and which is a helper.
8. Verify that the component and its main file have clear, consistent names.

You have completed the task when the tree is easy to read, component names are recognized by JSX, and each component has a stable identity across parent renders.

---

## Related topics

- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [010 - Fragments and returning multiple elements](010-fragments-and-multiple-elements.md)
- [011 - Create a root and render a React application](011-create-a-root-and-render-an-application.md)
- [012 - Strict Mode and development checks](012-strict-mode-and-development-checks.md)
- [014 - Props and passing data](014-props-and-passing-data.md)
- [015 - Destructuring props and default values](015-destructuring-props-and-default-values.md)
- [016 - The children prop and nested content](016-children-prop-and-nested-content.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [018 - Conditional rendering patterns](018-conditional-rendering-patterns.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [049 - Rules of Hooks](049-rules-of-hooks.md)

---

## Official references

- [React: Your First Component](https://react.dev/learn/your-first-component)
- [React: Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx)
- [React: Importing and Exporting Components](https://react.dev/learn/importing-and-exporting-components)
- [React: React calls Components and Hooks](https://react.dev/reference/rules/react-calls-components-and-hooks)
- [React: Components and Hooks must be pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)
- [React: Keeping Components Pure](https://react.dev/learn/keeping-components-pure)

---
