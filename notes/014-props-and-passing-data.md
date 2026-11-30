# 014 - Props and Passing Data

> **Level:** Beginner - **Stage:** Foundations - **Prerequisites:** Topics 007-013
>
> **Core idea:** Props are inputs a parent supplies to a child through JSX. A child reads those values to describe its UI. Treat props as read-only, and let the component that owns changing data provide updated values on a later render.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain how a parent passes props to a child component.
- Pass strings, numbers, booleans, objects, arrays, functions, and JSX values.
- Distinguish a string literal from a JavaScript expression in JSX.
- Read a props object directly or select its fields in a function parameter.
- Use a callback prop to report a user interaction to a parent.
- Explain why props are read-only and how their values can change over time.
- Distinguish a custom component's props from attributes for a built-in HTML element.
- Forward props intentionally and avoid spreading unrelated values onto DOM elements.
- Recognize React's special handling of key and the version-sensitive behavior of ref.

---

## Prerequisites

Read topics 007-013 first. You should be comfortable reading JSX, writing function components, and nesting one component inside another.

This chapter introduces passing values between components. Topic 015 focuses on destructuring props and default values. Topic 016 covers nested JSX and the children prop. Topic 017 develops composition patterns. Topics 037-048 cover state and deciding where changing data belongs. Topic 025 covers event handlers in depth.

---

## Theory notes

### Props are inputs to a component

Props are information passed to a component where it is used in JSX. They let a parent configure a child without hard-coding every value inside the child.

~~~jsx
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}

function HomePage() {
  return <Greeting name="Mina" />;
}
~~~

HomePage is the parent. Greeting is the child. The JSX element supplies a prop named name, and React makes its value available to Greeting when React renders it. The child uses the input to describe its output.

The same component can be reused with different inputs:

~~~jsx
function Greeting({ name }) {
  return <p className="greeting">Welcome, {name}.</p>;
}

function HomePage() {
  return (
    <main>
      <Greeting name="Mina" />
      <Greeting name="Ravi" />
    </main>
  );
}
~~~

Both elements use the same component type. Each one has its own prop values. Greeting does not need to know which parent supplied the name.

### Pass literal strings with quotes

Write a quoted value after a JSX prop name to pass a string:

~~~jsx
function Badge({ label }) {
  return <span className="badge">{label}</span>;
}

function Toolbar() {
  return (
    <div>
      <Badge label="Draft" />
      <Badge label="Published" />
    </div>
  );
}
~~~

In label="Draft", the quotes mark a string value. The prop name label is the name the child reads. Choose names that explain what each value means to the component.

### Use braces for JavaScript values and expressions

Curly braces in a JSX attribute pass the result of a JavaScript expression instead of a string literal:

~~~jsx
function ProductCard({ name, price, inStock }) {
  return (
    <article>
      <h2>{name}</h2>
      <p>{"$"}{price.toFixed(2)}</p>
      <p>{inStock ? "Available" : "Out of stock"}</p>
    </article>
  );
}

function CatalogPage() {
  const currentPrice = 24.5;
  const canShip = true;

  return (
    <ProductCard
      name="Desk lamp"
      price={currentPrice}
      inStock={canShip}
    />
  );
}
~~~

The attribute price={currentPrice} passes the number stored in the variable. It does not pass the text "currentPrice". Braces can contain a variable, property access, function value, calculation, or another JavaScript expression.

~~~jsx
<Profile name="Mina" />
<Profile name={user.name} />
<Profile isOnline={true} />
<Profile score={scores[0]} />
~~~

These examples pass a string, a value read from an object, a boolean, and a value selected from an array.

### Numbers, booleans, null, and omitted props

Use braces to pass numbers and booleans:

~~~jsx
function Avatar({ size, isHighlighted }) {
  return (
    <img
      className={isHighlighted ? "avatar avatar-highlighted" : "avatar"}
      width={size}
      height={size}
      src="/images/avatar.png"
      alt="Profile"
    />
  );
}

function Profile() {
  return <Avatar size={72} isHighlighted={true} />;
}
~~~

The boolean shorthand with no assigned value also passes true. It is useful for a positive flag. For false or a value computed at runtime, use an explicit expression:

~~~jsx
<Avatar isHighlighted={false} />
<Avatar isHighlighted={user.isFeatured} />
~~~

If a prop is omitted, reading that property from the props object normally produces undefined, unless the component defines a defaulting rule. Topic 015 covers default values. Passing null is different from omitting a prop because null is an explicitly supplied value.

Do not accidentally pass a number as a string. size="72" supplies text, while size={72} supplies a number. A custom component receives the exact JavaScript value you pass, even if a browser attribute accepts more than one type.

### Props can carry many JavaScript value types

Custom component props are not limited to strings. They can carry objects, arrays, functions, and JSX:

~~~jsx
const member = {
  name: "Mina Patel",
  role: "Designer",
};

const navigationItems = ["Overview", "Projects", "Settings"];

function TeamPage() {
  return (
    <TeamMember
      member={member}
      navigationItems={navigationItems}
      onContact={() => window.alert("Contact Mina")}
      status={<span className="status">Available</span>}
    />
  );
}

function TeamMember({ member, navigationItems, onContact, status }) {
  return (
    <article>
      <h2>{member.name}</h2>
      <p>{member.role}</p>
      {status}
      <ul>
        {navigationItems.map(item => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <button type="button" onClick={onContact}>
        Contact
      </button>
    </article>
  );
}
~~~

- member is an object. The child reads useful fields rather than trying to render the object itself.
- navigationItems is an array. The child renders its entries as a list.
- onContact is a function. The child gives the function to a button event.
- status is JSX. The child renders the supplied element in its layout.

Nested markup between a component's opening and closing tags is also passed through a prop named children. Topic 016 explains that pattern in detail.

### Read the props object

A function component receives one props object as its argument. You can keep the object and access its fields:

~~~jsx
function ProductLabel(props) {
  return (
    <p>
      {props.name} costs {"$"}{props.price.toFixed(2)}.
    </p>
  );
}

function CatalogPage() {
  return <ProductLabel name="Desk lamp" price={24.5} />;
}
~~~

This form makes it clear that name and price came from props. Many components select the properties they need in the function parameter:

~~~jsx
function ProductLabel({ name, price }) {
  return (
    <p>
      {name} costs {"$"}{price.toFixed(2)}.
    </p>
  );
}
~~~

Both forms read the same props object. Selecting properties in a parameter uses JavaScript object destructuring. Topic 015 covers that syntax, defaults, and related details. For now, focus on the data contract: the parent passes name and price, and the child reads them.

### Props follow the component tree

Each component must pass values to the child it renders. Values do not automatically appear in every descendant:

~~~jsx
function App() {
  const language = "Hindi";
  return <Page language={language} />;
}

function Page({ language }) {
  return <WelcomePanel language={language} />;
}

function WelcomePanel({ language }) {
  return <p>Selected language: {language}</p>;
}
~~~

The data path is App -> Page -> WelcomePanel. Each arrow represents a component rendering a child with a prop. Page receives language and chooses to pass it on.

This explicit path helps readers understand a component's inputs by looking at its JSX. If many intermediate components repeatedly pass the same values, the code may become verbose. Topic 050 introduces Context for cases where many descendants need shared information. Start with props when the relationship is clear and direct.

### Props are read-only inputs

Treat props as read-only values for the current render. A child must not modify the props object or mutate an object or array it received:

~~~jsx
function BadCartSummary({ cart }) {
  cart.items.push({ id: "new-item", name: "Notebook" });
  return <p>Items: {cart.items.length}</p>;
}
~~~

This is incorrect because the child changes data it does not own. It can affect the parent and other components sharing the same object, and it makes rendering depend on mutation.

Read the data and derive a value instead:

~~~jsx
function CartSummary({ cart }) {
  const itemCount = cart.items.length;
  return <p>Items: {itemCount}</p>;
}
~~~

If the user changes the cart, the component that owns that changing data should update its state or receive updated data from its owner. It then renders with new props. The child describes the UI for its current inputs; it does not directly rewrite its parent's inputs.

Props are not fixed for the lifetime of a component. On a later render, React can call it with different prop values. Components should calculate output from the values they receive now:

~~~jsx
function ClockLabel({ time }) {
  return <time>{time}</time>;
}

function Clock({ currentTime }) {
  return <ClockLabel time={currentTime} />;
}
~~~

When Clock renders with a new currentTime, it supplies a new time value to ClockLabel.

### Callback props report interactions

A parent can pass a function prop to a child. The child can call it in response to an event. This lets a child report an interaction while the parent controls the action or state:

~~~jsx
function SaveButton({ onSave }) {
  return (
    <button type="button" onClick={onSave}>
      Save
    </button>
  );
}

function SettingsPage() {
  function handleSave() {
    window.alert("Settings saved");
  }

  return <SaveButton onSave={handleSave} />;
}
~~~

The prop name onSave describes what the callback means. The parent passes the function reference with onSave={handleSave}. The child attaches it to the button event. React calls it when the user activates the button.

Do not call the handler while passing it:

~~~jsx
<SaveButton onSave={handleSave} />
~~~

Passing handleSave gives the child a function to call later. Writing onSave={handleSave()} calls it immediately during the parent's render and passes the return value instead. Passing a function does not mean the child should call it during rendering.

### Custom component props and HTML attributes

Props on built-in browser elements correspond to React's supported DOM properties and event props:

~~~jsx
function SearchField() {
  return (
    <input
      type="search"
      className="search-field"
      aria-label="Search articles"
      placeholder="Search"
    />
  );
}
~~~

For example, React uses className for the HTML class attribute and onChange for a change event handler. Preserve the lowercase spelling of accessibility attributes such as aria-label and data-testid.

Props on your own components are the API that component defines:

~~~jsx
function SearchPanel({ query, onQueryChange }) {
  return (
    <section aria-label="Article search">
      <input
        type="search"
        value={query}
        onChange={event => onQueryChange(event.target.value)}
      />
    </section>
  );
}
~~~

query and onQueryChange are inputs for SearchPanel. They are not automatically added to the DOM. The component decides how to use them and which values to pass to its HTML elements.

Do not forward every custom prop blindly to a DOM element. A custom component should consume its own inputs, then pass only appropriate DOM props to browser elements. This avoids unintended attributes and makes the component easier to understand.

### Forward props deliberately

A wrapper can pass a few values to another component explicitly:

~~~jsx
function ProfilePanel({ name, avatarUrl }) {
  return <ProfileCard name={name} avatarUrl={avatarUrl} />;
}
~~~

JSX spread syntax can forward an object of props:

~~~jsx
function ProfilePanel(props) {
  return <ProfileCard {...props} />;
}
~~~

Spread is concise when a wrapper intentionally forwards its whole interface. It can also hide which props the child receives or accidentally forward values the child does not need. Prefer explicit props when they communicate the component boundary more clearly.

When combining forwarded values with a component's own values, later JSX attributes override earlier ones with the same name:

~~~jsx
function PrimaryLink({ href, children, ...otherProps }) {
  return (
    <a {...otherProps} href={href} className="primary-link">
      {children}
    </a>
  );
}
~~~

Here className from otherProps cannot override "primary-link" because the explicit className appears later. The rest operator collects remaining properties. Topic 015 explains destructuring syntax. Use this pattern only when the component has a clear reason to accept and forward browser props.

### The children prop

Nested content between a custom component's opening and closing tags is provided through a prop named children:

~~~jsx
function Notice({ children }) {
  return <aside className="notice">{children}</aside>;
}

function HelpPage() {
  return (
    <Notice>
      Your profile is visible to your team.
    </Notice>
  );
}
~~~

The nested sentence is the value of children. This is a common way to pass JSX to wrappers, panels, and layouts. Topic 016 covers the children prop and supported content in detail.

### React handles key specially

The key prop gives React an identity hint when rendering elements from a list. It is not passed to a component as an ordinary prop:

~~~jsx
function TaskRow({ task }) {
  return <li>{task.title}</li>;
}

function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map(task => (
        <TaskRow key={task.id} task={task} />
      ))}
    </ul>
  );
}
~~~

TaskRow receives task, but it cannot read key through its props. If the component also needs the identifier for its own logic, pass a separate ordinary prop:

~~~jsx
<TaskRow key={task.id} taskId={task.id} task={task} />
~~~

Keys and list identity are explained in topic 024. Treat key as an instruction for React's reconciliation, not application data.

The ref prop also has special behavior. Its behavior and availability to function components depend on the React version and element type. Topic 127 explains the React 19 ref model. Do not use key or ref as substitutes for ordinary data props.

### Make prop interfaces understandable

Good prop names describe the purpose and expected meaning of a value:

- Prefer isExpanded to flag.
- Prefer onDismiss to callback.
- Prefer items to data when the values are items.
- Prefer currentUser to value1.

Use booleans for clear yes-or-no options, numbers for numeric values, and functions for actions. Avoid multiple names for the same input without a reason. A component with meaningful props is easier to read where it is rendered:

~~~jsx
<Announcement
  title="Scheduled maintenance"
  isUrgent={true}
  onDismiss={handleDismiss}
/>
~~~

The JSX call site documents how the component is configured. When a component needs many unrelated props, consider whether its responsibilities or data model should be improved. Topic 020 discusses component responsibility and boundaries.

---

## Example walkthrough

### Pass product data into a reusable card

~~~jsx
function ProductCard({ product, currency, onAddToCart }) {
  const priceLabel = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(product.price);

  return (
    <article className="product-card">
      <h2>{product.name}</h2>
      <p>{priceLabel}</p>
      <p>{product.description}</p>
      <button
        type="button"
        onClick={() => onAddToCart(product.id)}
      >
        Add to cart
      </button>
    </article>
  );
}

function ProductCatalog({ products, onAddToCart }) {
  return (
    <main>
      <h1>Featured products</h1>
      <section aria-label="Products">
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            currency="USD"
            onAddToCart={onAddToCart}
          />
        ))}
      </section>
    </main>
  );
}

function ShopPage() {
  const products = [
    {
      id: "lamp-1",
      name: "Desk lamp",
      description: "An adjustable reading lamp.",
      price: 24.5,
    },
    {
      id: "stand-1",
      name: "Laptop stand",
      description: "A compact aluminum stand.",
      price: 38,
    },
  ];

  function handleAddToCart(productId) {
    window.alert("Added " + productId + " to the cart");
  }

  return (
    <ProductCatalog
      products={products}
      onAddToCart={handleAddToCart}
    />
  );
}
~~~

Trace the values through the tree:

1. ShopPage owns the example product data and defines the action handler.
2. ShopPage passes the products array and onAddToCart function to ProductCatalog.
3. ProductCatalog reads those props and passes each product, the currency string, and the callback to ProductCard.
4. ProductCard reads its props to display fields and format the price.
5. When a user clicks the button, ProductCard calls the callback with the product identifier. The parent-provided function handles the interaction.
6. The key identifies each card in the mapped list for React. The card does not receive it as a regular prop.

This arrangement keeps the display component reusable and makes the data path visible. The child does not reach into ShopPage to retrieve values, and the parent does not need to know the details of the card's markup.

### Distinguish strings from expressions

~~~jsx
function Status({ label, count, isReady }) {
  return (
    <p>
      {label}: {count} {isReady ? "ready" : "loading"}
    </p>
  );
}

function Dashboard() {
  const unreadCount = 3;
  const ready = true;

  return (
    <Status
      label="Messages"
      count={unreadCount}
      isReady={ready}
    />
  );
}
~~~

- label="Messages" passes a string literal.
- count={unreadCount} evaluates a JavaScript variable and passes its number.
- isReady={ready} evaluates a variable and passes its boolean.
- Status reads the values and chooses how to render them.

Do not write count="unreadCount" when you intend to pass the variable. That passes the literal text unreadCount.

---

## Common mistakes and debugging

### Passing a variable as a quoted string

**Problem:** JSX uses name="user.name" and displays the text user.name.

**Fix:** Use name={user.name} to evaluate the JavaScript expression.

### Passing a number as text

**Problem:** A custom component receives "72" when its logic expects the number 72.

**Fix:** Use size={72} or size={avatarSize} instead of size="72".

### Using braces around a string without quotes

**Problem:** JSX uses title={Hello} and JavaScript looks for a variable named Hello.

**Fix:** Use title="Hello" for a string literal, or define a variable named Hello if an expression is intended.

### Calling a callback while rendering

**Problem:** JSX uses onSave={handleSave()} and the action runs before the user interacts.

**Fix:** Pass the function with onSave={handleSave}. Call it in response to the event, or pass a wrapper function when arguments are needed.

### Mutating a prop

**Problem:** A child assigns to props.title, pushes into a received array, or edits a received object.

**Fix:** Treat props and their data as read-only. Derive a value or let the data owner update its state and render again.

### Expecting a child to update its parent's variable

**Problem:** A child changes a local variable and expects the parent UI to update.

**Fix:** Keep changing data in state owned by the parent or another appropriate component. Pass a callback so a child can request an update. State is covered in topics 037-048.

### Expecting props in grandchildren automatically

**Problem:** A deeply nested component tries to read a value its direct parent never passed to it.

**Fix:** Pass the prop through each component boundary, or consider Context when many descendants need the same value.

### Passing an object directly as visible text

**Problem:** JSX renders {user}, where user is a plain object, and expects React to display it.

**Fix:** Render a meaningful field such as {user.name}, or pass the object to a component that knows how to render it.

### Forwarding every prop to a DOM element

**Problem:** A custom flag such as isCompact is spread onto a native div.

**Fix:** Consume component-only props and forward only valid DOM props. Use aria-* and data-* for their intended browser purposes.

### Expecting key inside the child

**Problem:** The child tries to read props.key.

**Fix:** Pass the same identifier under a separate ordinary prop, such as itemId, if the child needs it.

### Confusing an omitted prop with null

**Problem:** Code assumes an omitted prop and prop={null} mean exactly the same thing.

**Fix:** An omitted prop is normally undefined. An explicit null is a supplied value. Decide which values your component accepts and handle them intentionally.

### Passing an event prop to a component that ignores it

**Problem:** JSX sets onChange, but the custom component never reads it or forwards it to an input.

**Fix:** Define the component interface and wire the callback to the correct element inside the component.

### Overusing spread syntax

**Problem:** A wrapper uses {...props} everywhere, making it unclear which values each child or DOM node receives.

**Fix:** List important props explicitly. Use spread only when forwarding the full interface is intentional and safe.

---

## Q&A review

### 1. What are props?

Props are named inputs passed to a component through JSX by the component that renders it.

### 2. How does a parent pass a string?

Use a quoted JSX attribute to pass a string literal.

### 3. How do I pass a variable?

Use curly braces to pass a JavaScript expression, such as a property read.

### 4. Does size="72" pass the number 72?

No. It passes a string. Use size={72} to pass a number.

### 5. Can props contain objects and arrays?

Yes. Custom component props can carry objects, arrays, and other JavaScript values. The component should render meaningful parts of those values.

### 6. Can a function be a prop?

Yes. A parent can pass a callback function for a child to call in response to an event.

### 7. What is the difference between onSave={handleSave} and onSave={handleSave()}?

The first passes a function reference. The second calls the function immediately and passes its return value.

### 8. Can a component receive different props over time?

Yes. On later renders it can receive updated values from its parent.

### 9. Should a child edit its props?

No. Treat props and their data as read-only inputs. The owner should update changing data and supply new values.

### 10. Is a props object the component's only argument?

For a function component, React supplies one props object. A component may read it as props or select properties from it.

### 11. What is the difference between a literal string and an expression?

label="Saved" passes a literal string. label={status} evaluates a JavaScript expression.

### 12. Does a custom prop automatically become an HTML attribute?

No. The custom component decides what to do with its props. It should pass only appropriate values to browser elements.

### 13. What does a boolean shorthand prop mean?

It passes true for the isOpen prop.

### 14. What value does an omitted prop have?

Reading an omitted property normally gives undefined, unless the component defines a defaulting behavior.

### 15. What is the children prop?

It is the prop React provides for content nested between a component's opening and closing JSX tags. Topic 016 covers it in detail.

### 16. What does a callback prop do?

It lets a child report an interaction to a parent, while the parent can own the behavior or state update.

### 17. Do props automatically flow to every descendant?

No. A component must pass values to the child it renders. Context is another tool for values needed by many distant descendants.

### 18. Can a child render a plain object directly?

No. Select a renderable field or pass the object to a component that can render it.

### 19. Can I read key inside my component?

No. React handles key specially. Pass the same identifier with a separate prop if the component needs it.

### 20. Should I always use JSX spread to forward props?

No. Explicit props are often easier to review. Spread is useful when intentionally forwarding a whole compatible set of props.

---

## Practice task

Build a small BookList using props. Create a BookList component and a BookCard component.

1. Keep an array of at least three book objects in the parent. Each object should have id, title, author, and isAvailable values.
2. Pass the array to BookList as a books prop.
3. Render the array in BookList and pass each book object to BookCard.
4. Pass a separate key to each BookCard, and also pass bookId if the card needs the identifier.
5. Pass an onReserve callback from the parent through the list to each card. The card should call it with the book identifier when its button is activated.
6. Pass a string prop for a section heading and a boolean prop that controls whether availability text is shown.
7. Do not mutate the books array or any book object while rendering.
8. Use explicit props at each boundary before trying spread syntax.
9. Check that string literals are quoted and JavaScript expressions are in braces.
10. Confirm that omitting an optional prop and passing null are handled intentionally.

You have completed the task when the data path is easy to trace from the parent to each card, each card renders only the values it needs, and the callback runs only after the user activates the reserve button.

---

## Related topics

- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [013 - Function components and component naming](013-function-components-and-naming.md)
- [015 - Destructuring props and default values](015-destructuring-props-and-default-values.md)
- [016 - The children prop and nested content](016-children-prop-and-nested-content.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [024 - Component identity, position, and keys](024-component-identity-position-and-keys.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [037 - State with useState](037-state-with-usestate.md)
- [050 - Context and useContext](050-context-and-usecontext.md)
- [127 - React refs in React 19](127-react-refs-in-react-19.md)

---

## Official references

- [React: Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [React: Describing the UI](https://react.dev/learn/describing-the-ui)
- [React: Components and Hooks must be pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)
- [React: Special Props Warning](https://react.dev/warnings/special-props)
- [React: Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)
- [React: Common DOM Components](https://react.dev/reference/react-dom/components/common)

---
