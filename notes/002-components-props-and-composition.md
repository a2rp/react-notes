# 002 - Components, Props, and Composition

> **Level:** Beginner - **Section:** Build and interact with UI - **Prerequisites:** Chapter 001 and basic JavaScript functions and objects
>
> **Goal:** Break a screen into useful React components, pass information to them with props, and combine them without building one oversized component.

## What you will learn

- What makes a function a React component and how to render one.
- How to choose a useful component boundary and organize components in files.
- How to pass data and configuration through props.
- How to use **children** to build reusable wrappers.
- How a child can notify its parent through a callback prop.
- Which component patterns help keep everyday React code clear.

---

## 1. A component describes one piece of the UI

A React component is a JavaScript function that returns JSX. Its name starts with a capital letter, and JSX uses that capitalized name as a component tag. React calls the component as part of rendering the UI. In normal app code, do not call a component as an ordinary function, such as **Welcome()**.

~~~jsx
function Welcome() {
  return <h1>Welcome to the store</h1>;
}

function App() {
  return (
    <main>
      <Welcome />
    </main>
  );
}

export default App;
~~~

The **Welcome** function is a component because it follows the component naming convention and returns JSX. Its corresponding JSX element tells React to render that component. A component can return one element, a Fragment, or **null** when it has nothing to show.

Keep component functions at the top level of a module. Defining a component inside another component creates a new component type on each render and can reset its state. Write the component once outside, then use it where needed.

---

## 2. Choose component boundaries that make the screen easier to change

Start with the screen and identify parts that have a clear purpose, repeated appearance, or their own behavior. A product page might contain:

- **ProductPage** for the page layout and data selection.
- **ProductCard** for one product's summary.
- **Price** if price display has a consistent format in several places.

Make a component when it gives a piece of UI a clear name, lets you reuse it, or keeps a parent easier to understand. A component does not need its own file just because it exists. Keep a few closely related, small components together while they are only used in one place. Move a component into its own file when that makes imports, reuse, or navigation clearer.

Avoid both extremes. A single component that renders an entire application becomes hard to read. On the other hand, splitting every span and wrapper into a component adds names and files without making the UI easier to work on. A helpful boundary usually represents a meaningful interface, such as a card, navigation bar, form, or page section.

Draw the component tree from the outside in. For example:

~~~text
App
└── ProductPage
    └── ProductCard
        ├── ProductImage
        └── AddButton
~~~

This is a way to reason about ownership and reuse, not a requirement to make a file for every line in the tree.

---

## 3. Put reusable components in files and import them

For a small app, **App.jsx** can contain the top-level component. A reusable component can live in a nearby file:

~~~jsx
// src/components/Notice.jsx
export default function Notice() {
  return <p className="notice">Your changes have been saved.</p>;
}
~~~

~~~jsx
// src/App.jsx
import Notice from "./components/Notice.jsx";

export default function App() {
  return (
    <main>
      <h1>Account settings</h1>
      <Notice />
    </main>
  );
}
~~~

A default export is imported without braces. A named export is imported by its exported name in braces:

~~~jsx
// src/components/Notice.jsx
export function Notice() {
  return <p className="notice">Your changes have been saved.</p>;
}
~~~

~~~jsx
import { Notice } from "./components/Notice.jsx";
~~~

Use one consistent export style in a file. Keep import paths relative to the importing file unless the project has configured aliases. File names such as **ProductCard.jsx** make component files easy to find.

---

## 4. Pass information into a component with props

Props are inputs supplied by the parent. They let the same component display different data without copying its markup. Write props as JSX attributes. Use curly braces when the value is a JavaScript variable, number, object, or function.

~~~jsx
function ProductCard({ name, price, inStock = true }) {
  return (
    <article className="product-card">
      <h2>{name}</h2>
      <p>Price: {price.toFixed(2)}</p>
      <p>{inStock ? "In stock" : "Out of stock"}</p>
    </article>
  );
}

function App() {
  const product = {
    name: "Desk lamp",
    price: 34.5,
    inStock: false,
  };

  return (
    <main>
      <ProductCard
        name={product.name}
        price={product.price}
        inStock={product.inStock}
      />
    </main>
  );
}
~~~

The parent chooses the values; **ProductCard** decides how to display them. Props can be strings, numbers, booleans, arrays, objects, React elements, and functions. A string can be written without braces, as in **title="Featured"**. For a boolean, **disabled** is shorthand for **disabled={true}**.

You can instead pass the whole object as one prop and read **product.name** inside the component. Pass only the values the component needs when that makes its interface easier to understand. Avoid passing unrelated page state or a large object simply because it is available.

Props are read-only inputs. Do not assign to them, mutate an object or array received through them, or use a prop as a place to store changing state. When information needs to change, the owning component updates its state and passes the new value down. Chapter 006 explains state and immutable updates.

---

## 5. Give optional props sensible defaults

Use JavaScript default values in the parameter list for props that are optional:

~~~jsx
function Avatar({ name, size = 40, imageUrl }) {
  return (
    <img
      src={imageUrl ?? "/images/avatar-placeholder.png"}
      alt={name + "'s avatar"}
      width={size}
      height={size}
    />
  );
}

function ProfileList() {
  return (
    <section>
      <Avatar name="Asha" />
      <Avatar name="Noor" size={64} imageUrl="/images/noor.jpg" />
    </section>
  );
}
~~~

The default is used when **size** is **undefined** or omitted. Passing **size={null}** does not use the default; **null** is a value the component must handle intentionally. Use defaults for genuinely optional behavior, and keep required information explicit. If a component has many optional flags that interact, consider whether it needs a simpler interface or a few composed variants.

---

## 6. Use children as a composition slot

When a component wraps content, React passes the nested JSX as the **children** prop. This lets a wrapper control shared layout or styling while the parent supplies the content:

~~~jsx
function Card({ children }) {
  return <article className="card">{children}</article>;
}

function Profile() {
  return (
    <Card>
      <h2>Asha Ranjan</h2>
      <p>Frontend developer</p>
      <a href="/profile/asha">View profile</a>
    </Card>
  );
}
~~~

**Card** owns the reusable container; **Profile** chooses what goes inside it. This pattern works for cards, panels, dialogs, page layouts, and other wrappers. **children** may contain one element, several elements, text, or nothing. Render it as **{children}**; do not assume it is always an array.

Use named props when a component needs different, separately identified regions, such as a **title** and **actions**. Use **children** for the main content slot. Composition often keeps a flexible component simpler than a long list of flags such as **compact**, **withHeader**, **showFooter**, and **bordered**.

---

## 7. Send a user action to the owner with a callback prop

Information normally flows from parent to child through props. When a child interaction should cause a change, the parent can pass a function and the child can call it. The parent remains responsible for the data and the action:

~~~jsx
function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">
      <h2>{product.name}</h2>
      <p>Price: {product.price.toFixed(2)}</p>
      <button type="button" onClick={() => onAdd(product.id)}>
        Add to cart
      </button>
    </article>
  );
}

function ProductPage() {
  const product = { id: "lamp-1", name: "Desk lamp", price: 34.5 };

  function handleAdd(productId) {
    console.log("Add " + productId + " to the cart");
  }

  return <ProductCard product={product} onAdd={handleAdd} />;
}
~~~

The callback name **onAdd** describes what the child can request. The handler name **handleAdd** describes what the parent does. Passing **onAdd={handleAdd}** passes the function. Writing **onAdd={handleAdd()}** would call it immediately during render, which is usually a bug. In the example, the click handler calls **onAdd** later and supplies the product ID.

This keeps a reusable child independent of where cart data is stored. The child reports an intent; the parent decides how to handle it. Chapter 004 covers event handlers in more detail, and chapter 006 shows how the owner updates state.

---

## 8. Keep the component interface understandable

Before adding a prop, ask whether the child needs that information to render or report an action. Prefer a small, clear interface:

~~~jsx
<ProductCard product={product} onAdd={handleAdd} />
~~~

This is often clearer than giving the card access to an entire page object, unrelated state setters, and configuration it does not use. If two components need to share the same changing value, keep that value in their closest common parent and pass the needed parts down. Chapter 007 covers shared state and context for broader cases.

Use semantic HTML inside components. A visual card may be an **article** or **section** when that matches its meaning; a generic **div** is fine when no semantic element fits. Component boundaries do not replace accessible labels, heading order, or appropriate HTML.

Keep component rendering predictable: use props and local calculations to describe the UI. Do not fetch data, attach browser listeners, or change external systems while rendering. Data loading and synchronization belong to later topics, especially chapters 009 and 010.

---

## 9. Common mistakes and their fixes

| Mistake | Better approach |
| --- | --- |
| Calling **ProductCard(product)** directly | Render **<ProductCard product={product} />** so React owns rendering. |
| Naming a component **productCard** | Start component names with a capital letter: **ProductCard**. |
| Defining a component function inside another component | Declare it at module scope and pass changing values as props. |
| Changing a prop or mutating its object | Treat props as read-only; make a new value in the state owner. |
| Writing **onSave={save()}** when you mean to pass a handler | Pass **onSave={save}** or use a wrapper such as **onSave={() => save(id)}**. |
| Making one component accept many interacting boolean flags | Split meaningful variants or compose smaller pieces. |
| Creating a component for every small JSX fragment | Extract when a name, reuse, behavior, or simpler parent justifies it. |
| Assuming **children** is always an array | Render **{children}** as supplied; its shape can vary. |
| Putting every component in one giant file forever | Move components to files when that improves reuse or navigation. |

---

## 10. Practice: build a profile card

Create a **ProfileCard** component that accepts **name**, **role**, **imageUrl**, and **onContact**. It should render a semantic card with:

1. A heading containing the person's name.
2. An image with meaningful alternative text.
3. The person's role.
4. A button that calls **onContact** with the person's ID.

Then render it inside a **Card** wrapper using **children**. Keep the profile data and contact handler in the parent. Try a second profile with different props to confirm the component is reusable. If the button action is unclear, Chapter 004 is the next place to study event handlers.

---

## Questions beginners often ask

### Are props the same as function parameters?

Props are the object of inputs React provides to a component. Destructuring that object in the function parameters, as in **function Greeting({ name })**, is convenient JavaScript syntax.

### Can a child change its parent's props?

No. Props are read-only. The parent may pass a callback so the child can request an action; the parent then decides whether and how to update its own state.

### Does every component need its own file?

No. Use files to make ownership, reuse, and navigation clearer. Small components used together can share a file; components reused across the app often deserve their own file.

### When should I use children instead of a named prop?

Use **children** for the main content placed inside a wrapper. Use named props for specific values or distinct regions, such as **title**, **footer**, or **actions**.

### Should I make a generic component before I know I need reuse?

Usually, first write the simplest clear version. Extract and generalize a component when a repeated pattern or a meaningful responsibility appears. A component can be reusable without supporting every possible variation.

---

## Key points

- A component is a capitalized function that returns JSX and is rendered with JSX.
- Choose boundaries that make responsibilities and reuse clear.
- Props carry read-only inputs from parent to child.
- Use **children** when a component wraps content.
- Pass callbacks down when a child needs to report an action to its owner.
- Keep component interfaces small and avoid both giant components and needless fragments.

## Related chapters

- Previous: [001 - Project Setup, JSX, and First Render](001-project-setup-jsx-and-first-render.md)
- Next: [003 - Conditional Rendering, Lists, and Keys](003-conditional-rendering-lists-and-keys.md)
- Related: [004 - Events and User Interactions](004-events-and-user-interactions.md)
- Related: [006 - State and Immutable Updates](006-state-and-immutable-updates.md)
- Related: [007 - Sharing State, Reducers, and Context](007-sharing-state-reducers-and-context.md)

## Official references

- [Your First Component](https://react.dev/learn/your-first-component)
- [Importing and Exporting Components](https://react.dev/learn/importing-and-exporting-components)
- [Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [Thinking in React](https://react.dev/learn/thinking-in-react)
- [Describing the UI](https://react.dev/learn/describing-the-ui)
