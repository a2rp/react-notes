# 009 - JavaScript Variables in React

**Course section:** JavaScript for React<br>
**Prerequisites:** Basic JavaScript values, functions, and React components.<br>
**Core idea:** Use `const` for bindings that will not be reassigned, use `let` only when reassignment is needed, and use React state when a changing value must survive a render and update the screen.

<hr>

<a href="008-arrow-functions-in-react.md"><img align="left" src="nav/previous-arrow-functions.svg" alt="&#8592; Previous: Arrow functions in React"></a>
<a href="010-rendering-lists-with-map-in-react.md"><img align="right" src="nav/next-rendering-lists.svg" alt="Next: Render lists with map() in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

When you build a React screen, you use JavaScript variables for values such as a product name, a filtered list, or a message to display. Choosing the right declaration makes it clear whether a value can change. React adds one important detail: a normal local variable is created again when a component renders, so it is not a place to store changing screen state.

This chapter uses a small inventory screen to explain `const`, `let`, and `var`, where each variable is available, and when a changing value belongs in React state.

---

## What you will learn

- Choose between `const` and `let` for everyday JavaScript.
- Explain block scope, function scope, and the common problem with `var`.
- Recognize why `let` and `const` cannot be read before their declarations.
- Distinguish a constant variable binding from a mutable object or array.
- Decide whether a component value should be a local variable, a derived value, or state.

---

## Start with `const` and `let`

A variable declaration gives a name to a value. In modern JavaScript, most declarations use `const` or `let`.

```js
const productName = "Desk lamp";
let quantity = 3;

quantity = quantity + 1;

console.log(productName); // Desk lamp
console.log(quantity); // 4
```

Use `const` when you do not plan to assign a different value to that variable. Use `let` when the variable needs to be reassigned, as `quantity` is above. The choice is about reassignment, not about whether the value is important or whether it appears in a React component.

`const` must receive a value when it is declared, and its binding cannot later point to a different value:

```js
const taxRate = 0.08;

// This would throw a TypeError if run:
// taxRate = 0.1;
```

Use `let` for a value that is assigned later or updated during an ordinary calculation:

```js
let message;

if (quantity > 0) {
  message = `${quantity} items are available.`;
} else {
  message = "This item is out of stock.";
}

console.log(message);
```

When a value can be calculated directly, prefer a `const` instead of declaring a `let` and assigning it later:

```js
const message = quantity > 0
  ? `${quantity} items are available.`
  : "This item is out of stock.";
```

This makes it easier to see that `message` is assigned once.

---

## Compare `const`, `let`, and `var`

| Declaration | Can reassign? | Scope | Use in new code? |
| --- | --- | --- | --- |
| `const` | No | The nearest block | Yes, as the default |
| `let` | Yes | The nearest block | Yes, when reassignment is needed |
| `var` | Yes | The nearest function, or the script/module top level | Usually no |

`var` is the older declaration style. Its function scope can let a name escape a block where a reader expects it to stay local:

```js
function showStatus() {
  if (true) {
    var status = "ready";
  }

  console.log(status); // ready: var is available throughout this function
}

showStatus();
// console.log(status); // Not available outside showStatus
```

The `if` braces do not contain a `var` declaration. By contrast, `let` and `const` are block-scoped:

```js
if (true) {
  const status = "ready";
  console.log(status); // ready
}

// status is not available here
```

A block is a region inside `{` and `}` such as an `if` body or loop body. A function also creates a scope. In an ES module, a top-level `var` is scoped to that module; it does not become a property on the browser's `window` object.

Avoid `var` in new React code. You will still see it in older examples, and understanding its scope helps when maintaining them.

---

## Keep variables in the scope where they are needed

Block scope prevents temporary names from leaking into unrelated code. Declare a value close to where you use it:

```js
const itemCount = 4;

if (itemCount > 0) {
  const availabilityLabel = "In stock";
  console.log(availabilityLabel);
}

// availabilityLabel is only available inside the if block
```

The same rule applies to a loop. A loop counter declared with `let` exists inside the loop, not after it:

```js
for (let index = 0; index < 3; index += 1) {
  console.log(index);
}

// index is not available here
```

If you need a result after a block, declare the result in the outer scope and assign it inside. Use `let` only because the assignment changes:

```js
let availabilityLabel = "Out of stock";

if (itemCount > 0) {
  availabilityLabel = "In stock";
}

console.log(availabilityLabel);
```

Often, a direct expression is simpler and avoids reassignment:

```js
const availabilityLabel = itemCount > 0 ? "In stock" : "Out of stock";
```

---

## Understand initialization and the temporal dead zone

JavaScript does not let you read a `let` or `const` variable before its declaration has been reached:

```js
// console.log(itemName); // ReferenceError
const itemName = "Desk lamp";
```

The time between entering the block and reaching the declaration is called the temporal dead zone. The practical rule is simple: declare a value before you use it. This makes the order of the code clear and avoids confusing runtime errors.

`var` behaves differently because its declaration is hoisted to the top of its function or script scope and initialized as `undefined`:

```js
console.log(oldLabel); // undefined
var oldLabel = "Available";
```

This is one reason `var` can hide mistakes. Do not rely on this behavior. Declare variables before using them and prefer `const` or `let`.

---

## A `const` object can still have changing properties

`const` protects the variable binding. It does not freeze an object or array stored in that variable:

```js
const product = { name: "Desk lamp", stock: 3 };

product.stock = 2; // Allowed: the object property changed

// product = { name: "Chair", stock: 5 }; // Not allowed: reassigns the binding
```

The same distinction applies to arrays. This is valid JavaScript, but directly mutating data used by a React component can make updates harder to track:

```js
const products = ["Desk lamp", "Notebook"];
products.push("Pen"); // The existing array was changed
```

When updating React data, create a new array or object instead. This gives React code a clear new value to work with:

```js
const products = ["Desk lamp", "Notebook"];
const updatedProducts = [...products, "Pen"];

console.log(products); // ["Desk lamp", "Notebook"]
console.log(updatedProducts); // ["Desk lamp", "Notebook", "Pen"]
```

For an object, copy the old properties and replace the one that changed:

```js
const product = { name: "Desk lamp", stock: 3 };
const updatedProduct = { ...product, stock: 2 };
```

The original object remains unchanged. [Chapter 006](006-javascript-patterns-for-react.md) introduces these copy patterns in more detail.

---

## Use local variables for values calculated during a render

A component can declare constants for values it needs to produce its current screen. React runs the component function to calculate the UI:

```jsx
function InventorySummary() {
  const products = [
    { id: 1, name: "Desk lamp", stock: 3 },
    { id: 2, name: "Notebook", stock: 0 },
  ];

  const availableProducts = products.filter((product) => product.stock > 0);
  const summary = `Available products: ${availableProducts.length}`;

  return <p>{summary}</p>;
}
```

Here, `products`, `availableProducts`, and `summary` are inputs and calculations for this render. They do not need to persist between renders. `filter` returns a new array and does not modify `products`.

If a value can be calculated from existing props or state, calculate it during rendering instead of storing a duplicate copy. For example, `availableProducts` is derived from `products`. Keeping both as independent state could let them get out of sync.

---

## Use React state for a value that must persist and update the screen

A normal local variable is created again each time React calls the component. Reassigning it does not tell React to render the component again:

```jsx
function ClickCount() {
  let count = 0;

  function handleClick() {
    count += 1;
    console.log(count);
  }

  return <button onClick={handleClick}>Clicked {count} times</button>;
}
```

Clicking this button changes the local `count`, but React is not notified, so the displayed text does not update. If another render happens, the component runs again and `count` starts at `0` again.

For a value that must survive renders and change the visible UI, use state. State is React-managed data for a component. The `useState` Hook gives you the current value and a function that requests an update:

```jsx
import { useState } from "react";

function ClickCount() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount((currentCount) => currentCount + 1);
  }

  return (
    <button onClick={handleClick}>
      Clicked {count} {count === 1 ? "time" : "times"}
    </button>
  );
}

export default ClickCount;
```

Each click asks React to store the next count and render the component again. The updated value then appears in the button. The callback form receives the latest state value, which is useful when the next value depends on the previous one.

This is a first look at state, not a replacement for the Hooks chapter. Use local variables for temporary calculations in one render. Use state when a value must persist across renders and its change should update the UI.

---

## Avoid common variable mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Using `let` for every variable | Reassignment is possible even when it is not needed | Start with `const`; change to `let` only when reassignment is required |
| Using `var` inside a block and expecting it to stay there | `var` is function-scoped, not block-scoped | Use `const` or `let` |
| Reading a `const` or `let` before its declaration | The variable is in its temporal dead zone | Move the declaration before its first use |
| Assuming `const` freezes an object | `const` prevents rebinding, not property changes | Treat React data immutably and create an updated copy |
| Updating a local component variable to change the screen | React does not track that assignment | Use state for values that persist and affect rendered UI |
| Storing a calculated value as separate state | The stored copy can drift from its source | Derive it from current props or state during render |

---

## Practice

1. Declare a product name with `const` and a stock count with `let`. Increase the stock count and print both values. Confirm that the product name stays the same and the stock count changes.
2. Move a `const` declaration inside an `if` block, then try to read it after the block. Explain why JavaScript reports an error. Move the read inside the block to fix it.
3. Create an array of three product names. Use spread syntax to make a second array with one extra name. Print both arrays and confirm the first one is unchanged.
4. In `InventorySummary`, change the product data and observe how the derived available count changes without maintaining a second copy by hand.
5. Run `ClickCount`. Click the button several times and verify that the displayed count increases. Temporarily replace state with a local `let` variable and observe why that does not update the screen.

You are ready to move on when you can explain why a local calculation can use `const`, why a changing button count needs state, and why changing an object property is different from assigning a new object to a `const` variable.

---

## Quick self-check

1. Which declaration should you normally try first in a new component?
2. What is the difference between reassigning a `const` variable and changing one property on an object stored in it?
3. Why can code inside an `if` block read a `const` declared there, while code after the block cannot?
4. Why does changing a local `let` variable not update React's screen?
5. When should a component calculate a value instead of storing it as separate state?

**Answers:** Start with `const`. A `const` binding cannot point to another value, but the object it points to is not automatically frozen. `const` and `let` are limited to their block, so a declaration inside an `if` is not visible after its closing brace. React does not track assignments to ordinary local variables, and the component may start those variables over on its next render. Calculate a value during rendering when it can be derived from current props or state.

---

## Summary

- Prefer `const` when a variable binding does not need reassignment.
- Use `let` for a binding that must be reassigned, and avoid `var` in new code.
- `let` and `const` are block-scoped. Declare them before using them.
- `const` prevents reassignment but does not freeze arrays or objects.
- Use local variables for calculations that belong to one render.
- Derive values from existing props or state instead of keeping duplicate state.
- Use React state when a value must persist across renders and update the screen.

You can now choose the right kind of variable for ordinary JavaScript and recognize when a changing value belongs in React state.

<hr>

<a href="008-arrow-functions-in-react.md"><img align="left" src="nav/previous-arrow-functions.svg" alt="&#8592; Previous: Arrow functions in React"></a>
<a href="010-rendering-lists-with-map-in-react.md"><img align="right" src="nav/next-rendering-lists.svg" alt="Next: Render lists with map() in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
