# 014 - TypeScript with React

> **Level:** Beginner - **Section:** Everyday development tools - **Prerequisites:** Chapters 001-013 and basic JavaScript
>
> **Goal:** Type the props, state, events, and refs used in everyday React components, and understand what TypeScript can and cannot check.

## What you will learn

- How React uses TypeScript files and JSX.
- How to describe component props, optional values, children, and callbacks.
- When TypeScript can infer a type and when to give it one.
- How to type common form events, state, and DOM refs.
- How to model loading and error states with a discriminated union.
- How to check types and avoid hiding useful errors.

---

## 1. What TypeScript adds to a React project

TypeScript checks JavaScript code before it runs. It can find mistakes such as passing a number where a component expects a string, or reading a property that may be missing. It also helps an editor offer useful completion and documentation.

TypeScript types are removed when the app is built. They do not validate data at runtime, and they do not replace tests. A value received from an API, form, local storage, or URL still needs appropriate runtime checks before the app trusts it.

In a React project:

- Use a .tsx extension for a file that contains JSX.
- Use a .ts extension for TypeScript without JSX.
- React type definitions are provided by @types/react and @types/react-dom.
- The project's TypeScript configuration determines how TSX is checked and built.

A Vite app can start from its React TypeScript template. When adding TypeScript to an existing project, follow its framework or bundler instructions, add the React type definitions, and convert files gradually. A tool can transpile TypeScript without checking its types, so make sure the project runs a type-checking command as part of development or CI.

For an existing Vite React project that uses npm, the common development dependencies are:

~~~bash
npm install -D typescript @types/react @types/react-dom
~~~

Then convert JSX files to TSX and make sure the project's TypeScript configuration enables JSX. A fresh Vite project can start with the React TypeScript template instead of adding these pieces manually.

---

## 2. Describe component props

Props are the contract between a component and its caller. Use a type or interface to name that contract and make required and optional values clear:

~~~tsx
type ProfileCardProps = {
  name: string;
  role: string;
  avatarUrl?: string;
  compact?: boolean;
  onMessage: () => void;
};

export default function ProfileCard({
  name,
  role,
  avatarUrl,
  compact = false,
  onMessage,
}: ProfileCardProps) {
  return (
    <article className={compact ? "profileCard profileCard--compact" : "profileCard"}>
      {avatarUrl && <img src={avatarUrl} alt="" />}
      <div>
        <h2>{name}</h2>
        <p>{role}</p>
      </div>
      <button type="button" onClick={onMessage}>
        Message {name}
      </button>
    </article>
  );
}
~~~

The question mark marks an optional prop. Give an optional boolean a default when that makes the component easier to use. The callback type () => void says the component can call onMessage without arguments and does not use a return value.

An optional property and a nullable property mean different things:

- avatarUrl?: string means the caller can leave the prop out.
- avatarUrl: string | null means the caller must provide the prop, and its value may explicitly be null.

Choose the shape that matches the real data. Do not add optional markers to every prop just to silence errors; required props help catch incomplete component usage.

Use type or interface for object shapes. For ordinary component props, either works. Pick the form that fits the existing project and keep it consistent.

---

## 3. Type children and reusable callbacks

If a component accepts nested JSX, type its children as ReactNode:

~~~tsx
import type { ReactNode } from "react";

type PanelProps = {
  title: string;
  children: ReactNode;
};

export function Panel({ title, children }: PanelProps) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
~~~

ReactNode covers the values React can render as children, including elements, text, numbers, arrays, and empty values. Do not use JSX.Element for children if the component should also accept plain text or a list.

Give callback props a parameter type that describes the useful data:

~~~tsx
type ProductRowProps = {
  productId: string;
  name: string;
  onSelect: (productId: string) => void;
};

function ProductRow({ productId, name, onSelect }: ProductRowProps) {
  return (
    <button type="button" onClick={() => onSelect(productId)}>
      View {name}
    </button>
  );
}
~~~

The parent can then pass a callback that receives the correct value:

~~~tsx
<ProductRow
  productId={product.id}
  name={product.name}
  onSelect={(id) => navigateToProduct(id)}
/>
~~~

If a component wraps a native button and should accept its usual attributes such as disabled, onClick, and type, reuse the built-in React prop type instead of rewriting the button API:

~~~tsx
import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary";
};

function Button({
  variant = "primary",
  className,
  ...buttonProps
}: ButtonProps) {
  const classes = ["button", "button--" + variant, className]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      className={classes}
      {...buttonProps}
    />
  );
}
~~~

This wrapper keeps standard button behavior and attributes. Avoid making a generic wrapper for every HTML element before a real component needs it.

---

## 4. Let TypeScript infer obvious types

TypeScript can infer many types from initial values and JSX event handlers. Do not add a type annotation to every variable when the value already makes its type clear:

~~~tsx
const pageTitle = "Your projects";
const isSignedIn = true;

function SearchBox() {
  return (
    <input
      aria-label="Search projects"
      onChange={(event) => {
        console.log(event.currentTarget.value);
      }}
    />
  );
}
~~~

Here TypeScript knows pageTitle is a string, isSignedIn is a boolean, and the inline input handler receives an input change event. If an event handler is extracted and its type is not clear, use a React event type:

~~~tsx
import { useState } from "react";
import type { ChangeEvent } from "react";

function SearchBox() {
  const [query, setQuery] = useState("");

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.currentTarget.value);
  }

  return (
    <label>
      Search projects
      <input type="search" value={query} onChange={handleSearchChange} />
    </label>
  );
}
~~~

For a form submission handler, use FormEvent with the form element:

~~~tsx
import type { FormEvent } from "react";

type EmailFormProps = {
  onSubmit: (email: string) => void;
};

function EmailForm({ onSubmit }: EmailFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const emailValue = formData.get("email");

    if (typeof emailValue !== "string") {
      return;
    }

    onSubmit(emailValue);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Email address
        <input name="email" type="email" required />
      </label>
      <button type="submit">Continue</button>
    </form>
  );
}
~~~

Use currentTarget when you need the element the handler is attached to. target can be a nested element that originated the event.

React also exports event types for cases where you need a named handler, such as MouseEvent<HTMLButtonElement>, KeyboardEvent<HTMLInputElement>, and FocusEvent<HTMLInputElement>. Prefer inference for short inline handlers and explicit types for reusable named handlers.

---

## 5. Type state when inference is not enough

React can infer a state type from a clear initial value:

~~~tsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}

function Search() {
  const [query, setQuery] = useState("");
  return (
    <input
      aria-label="Search"
      value={query}
      onChange={(event) => setQuery(event.currentTarget.value)}
    />
  );
}
~~~

Add a type when the initial value is empty or does not show every possible value:

~~~tsx
import { useState } from "react";

type Product = {
  id: string;
  name: string;
  price: number;
};

function ProductChooser() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  function addProduct(product: Product) {
    setProducts((currentProducts) => [...currentProducts, product]);
  }

  return (
    <section>
      <button
        type="button"
        onClick={() =>
          addProduct({
            id: "p-" + (products.length + 1),
            name: "Notebook",
            price: 8,
          })
        }
      >
        Add example product
      </button>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <button type="button" onClick={() => setSelectedProduct(product)}>
              {product.name}
            </button>
          </li>
        ))}
      </ul>
      {selectedProduct ? (
        <p>Selected: {selectedProduct.name}</p>
      ) : (
        <p>Select a product to see its details.</p>
      )}
    </section>
  );
}
~~~

Without the Product[] annotation, an empty array may be inferred too narrowly to accept products. Product | null states that there may be no selection yet. Check for null before reading a property:

~~~tsx
{selectedProduct ? (
  <p>Selected: {selectedProduct.name}</p>
) : (
  <p>Select a product to see its details.</p>
)}
~~~

Use a literal union for a small set of known values:

~~~tsx
import { useState } from "react";

type SaveStatus = "idle" | "saving" | "saved" | "error";

function SaveButton() {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  return (
    <button type="button" onClick={() => setSaveStatus("saving")}>
      {saveStatus}
    </button>
  );
}
~~~

This prevents misspelled values such as "savng" and makes the allowed states visible to the editor.

---

## 6. Model related states as a discriminated union

Separate booleans can allow combinations that do not make sense, such as loading and loaded with data at the same time. A discriminated union describes the valid states directly:

~~~tsx
type LoadState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

type User = {
  id: string;
  name: string;
};

function UserPanel({ state }: { state: LoadState<User[]> }) {
  switch (state.status) {
    case "loading":
      return <p>Loading users...</p>;

    case "error":
      return <p role="alert">{state.message}</p>;

    case "success":
      return (
        <ul>
          {state.data.map((user) => (
            <li key={user.id}>{user.name}</li>
          ))}
        </ul>
      );
  }
}
~~~

The status property is the discriminator. TypeScript narrows state inside each case, so data exists in the success case and message exists in the error case. This pattern is useful for fetch results, form submissions, and multi-step interactions.

Use a union when the states have different data or behavior. Do not turn every small boolean into a complicated type when the states are independent and simple.

---

## 7. Type DOM refs and handle null

An element does not exist before React renders it, so DOM refs commonly start as null. Give the ref the type of element it will point to:

~~~tsx
import { useRef } from "react";

function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);

  function focusSearch() {
    inputRef.current?.focus();
  }

  return (
    <>
      <label>
        Search
        <input ref={inputRef} type="search" />
      </label>
      <button type="button" onClick={focusSearch}>
        Focus search
      </button>
    </>
  );
}
~~~

The optional chain is needed because current can still be null before the element is mounted or after it is removed. Choose the exact element type, such as HTMLButtonElement, HTMLInputElement, or HTMLDivElement.

Do not use a non-null assertion such as inputRef.current! just to bypass a null error. If the element may not exist, handle that case. Chapter 008 explains when refs are appropriate and how to use them without replacing normal React state.

---

## 8. Keep external data safe at runtime

A TypeScript declaration does not validate an API response:

~~~tsx
type Product = {
  id: string;
  name: string;
  price: number;
};

const product = (await response.json()) as Product;
~~~

The assertion only tells the compiler to trust the value. If the server returns a different shape, the value can still fail while the app runs. Start untrusted data as unknown and check it, or use a runtime validation library when the data shape is substantial:

~~~tsx
const payload: unknown = await response.json();

if (
  typeof payload === "object" &&
  payload !== null &&
  "name" in payload &&
  typeof payload.name === "string"
) {
  showProductName(payload.name);
}
~~~

This small example checks one property. Real API responses usually need a reusable parser or schema, especially when several fields must be valid. A TypeScript type is not a security boundary or a substitute for validating incoming data. See Chapter 010 for fetching patterns and Chapter 019 for untrusted data.

---

## 9. Fix type errors instead of hiding them

When TypeScript reports an error:

1. Read the full message and find the value or prop that has the wrong type.
2. Check whether the value can be missing or null.
3. Narrow the value with a condition before using it.
4. Correct the component props or the data shape at its source.
5. Add a type annotation only where inference cannot express the intended type clearly.

Avoid using any, repeated type assertions, non-null assertions, or @ts-ignore as the normal way to make an error disappear. They tell TypeScript to stop checking the exact code where a mistake may be hiding.

Use unknown for data whose type is not known yet. Unlike any, unknown requires a check before the value can be used.

Common mistakes:

- Naming a JSX file .ts instead of .tsx.
- Forgetting to type an empty array or a nullable initial state.
- Making every prop optional and losing useful component checks.
- Thinking React.FC is required; a plain function with typed props is also a normal pattern.
- Assuming a type assertion validates an API response.
- Using any to avoid understanding a compiler error.
- Suppressing type errors without documenting a specific tool limitation.
- Assuming a bundler build always runs the TypeScript type checker.

---

## 10. Make type checking part of the workflow

Use the project's existing scripts for development, type checking, linting, and production builds. Read package.json to see exactly what each command runs. If the build command only bundles files, run the project's type-check command separately.

Before sharing a change:

- Run the project's type checker and fix errors.
- Run its lint command if one is configured.
- Build the app to catch bundler and JSX configuration issues.
- Check the actual UI because types do not test layout, behavior, or runtime data.

Do not change compiler options to hide a single error. If a project option must change, understand what existing checks it enables or disables.

---

## Practice: type a product search component

Create a Product type and a ProductSearch component that receives products and an onSelect callback. Add a controlled search field, filter by name, and show a loading or error state.

Requirements:

- Put the JSX in a .tsx file.
- Type the product data and component props.
- Give the search field a label and use a suitable change handler.
- Give the selected product a type that represents the initial empty state.
- Represent loading, success, and error as valid states.
- Use each product's stable id for its list key.
- Run the project type checker and fix the underlying issue instead of adding any.

## Quick check

1. What file extension does a TypeScript file with JSX use? **.tsx.**
2. How do you type a list that starts empty? **For example, useState<Product[]>([]).**
3. Why should a selected item often be Product | null? **There may not be a selection yet, so the absence is explicit.**
4. Does as Product check the data returned from an API? **No. It only changes the compiler's assumption.**
5. What does a discriminated union help describe? **A small set of valid states with different data for each state.**
6. Can a bundler build succeed while TypeScript errors remain? **Yes, depending on the project scripts and tooling. Run a type checker.**

## Key points

- Type component props so their required values and callbacks are clear.
- Let TypeScript infer obvious values; annotate empty, nullable, or union state when needed.
- Use React event types for named handlers and currentTarget for the element that owns an event.
- Use null-aware refs and state rather than bypassing the compiler.
- Model mutually exclusive loading, success, and error cases with a discriminated union.
- Types help during development, but runtime data still needs validation.
- Run the type checker deliberately; a successful bundle alone may not mean types passed.

## Official references

- [React: Using TypeScript](https://react.dev/learn/typescript)
- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Handbook: JSX](https://www.typescriptlang.org/docs/handbook/jsx.html)
