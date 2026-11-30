# 004 - JavaScript and Browser Prerequisites

> **Level:** Beginner · **Stage:** Foundations · **Prerequisites:** Basic familiarity with HTML and CSS is helpful, but this chapter starts from the JavaScript concepts React uses most often.
>
> **Core idea:** React is JavaScript running in a host environment. Understanding functions, objects, arrays, modules, asynchronous work, and the browser DOM makes React code easier to read and reason about.

## Learning objectives

By the end of this chapter, you should be able to:

- Read the JavaScript syntax commonly used in React components and event handlers.
- Explain the difference between JavaScript language features and browser APIs such as the DOM and `fetch`.
- Use variables, values, functions, conditions, arrays, objects, and modules in small examples.
- Explain why `map` is useful for transforming data into a list and how it differs from `forEach`.
- Describe how promises and `async`/`await` represent work that completes later.
- Inspect browser errors and requests with developer tools.
- Assess whether your JavaScript foundation is ready for the React chapters without waiting to master every part of JavaScript.

---

## Prerequisites

You do not need to know React before reading this chapter. You should be comfortable opening a code editor, saving a file, and reading simple HTML. The examples build the JavaScript knowledge needed for the next chapters.

You do not need to master every JavaScript feature before beginning React. Focus on the fundamentals and practice them while you learn React. Advanced prototype behavior, metaprogramming, deep knowledge of the event loop, and every array method are not prerequisites for writing your first components.

---

## Theory notes

### JavaScript is a language; the browser supplies the web environment

JavaScript is a programming language. It defines syntax and behavior for values, expressions, functions, objects, arrays, modules, and asynchronous operations. A JavaScript engine executes that language.

A browser embeds a JavaScript engine and also provides browser APIs. Those APIs let scripts interact with a page, listen for user input, make network requests, store information, and access other browser capabilities. The DOM is one of these APIs. It is not a built-in JavaScript data type or part of the JavaScript language itself.

This distinction matters because JavaScript can run in different environments:

| Capability | JavaScript language or host API? | Example |
| --- | --- | --- |
| Declare a variable | JavaScript language | `const title = 'React';` |
| Define and call a function | JavaScript language | `function greet(name) { ... }` |
| Create an array | JavaScript language | `['home', 'about']` |
| Find an element in a web document | Browser DOM API | `document.querySelector('main')` |
| Read the current URL in a browser | Browser API | `window.location.href` |
| Request data from a URL in a browser | Web API | `fetch('/api/items')` |
| Read a file from a server process | Runtime-specific API | A Node.js file-system API |

React uses JavaScript language features to describe components. A web React app also uses browser capabilities through React DOM and other web APIs. React Native uses a different host platform, which is one reason browser-only globals such as `document` cannot be assumed in every React component.

### Values, types, and expressions

JavaScript evaluates expressions to values. React code frequently passes values into functions and combines them to describe UI.

~~~js
const heading = 'Featured books'; // string
const total = 3;                   // number
const isLoading = false;           // boolean
const selectedBook = null;         // intentional absence of a book
let currentPage;                   // currently undefined

const nextPage = 2 + 1;            // expression evaluates to 3
~~~

Common primitive values include strings, numbers, booleans, `undefined`, `null`, `bigint`, and symbols. Arrays, functions, and ordinary objects are objects. You will mostly work with strings, numbers, booleans, `null` or `undefined`, arrays, functions, and objects in beginner React code.

`undefined` often means that no value has been assigned or provided. `null` is commonly used when code intentionally represents an empty value. React applications often need to handle both, but they are not interchangeable in every comparison or API contract.

JavaScript is dynamically typed. A variable can refer to values of different types over its lifetime, although clear code usually gives a variable one understandable role. TypeScript can add static type checking later; it does not change the basic JavaScript concepts introduced here.

### Declare variables with `const` and `let`

Use `const` when the variable binding should not be reassigned. Use `let` when the binding needs a new value later. Avoid `var` in new beginner examples because its older scoping behavior can make code harder to follow.

~~~js
const appName = 'Book shelf';
let currentFilter = 'all';

currentFilter = 'available';
// appName = 'Other name'; // TypeError: a const binding cannot be reassigned
~~~

`const` does not freeze an object or array. The binding cannot point to a different object, but the object's contents could still be mutated:

~~~js
const filters = ['all', 'available'];
filters.push('borrowed'); // allowed, but mutates the existing array
~~~

In React state, mutating an existing object or array usually causes problems because React relies on new values to recognize updates. A later chapter will teach state updates in detail. For now, learn to distinguish reassigning a variable from changing the contents of an object it references.

### Operators, comparisons, and conditions

Operators combine values or compare them. Conditions use the result of an expression to decide which code to run.

~~~js
const price = 18;
const hasDiscount = true;
const finalPrice = hasDiscount ? price * 0.8 : price;

if (finalPrice < 20) {
  console.log('Within budget');
} else {
  console.log('Over budget');
}
~~~

For equality checks, `===` and `!==` avoid the automatic type conversion associated with `==` and `!=`. For example, `0 === '0'` is false because one value is a number and the other is a string.

JavaScript has truthy and falsy values. Values such as `false`, `0`, `''`, `null`, `undefined`, and `NaN` are falsy; most other values are truthy, including empty arrays `[]` and empty objects `{}`. This behavior matters in conditional rendering, default values, and guards. Do not assume an empty array is false.

The logical OR operator `||` returns one of its operands and uses truthiness. The nullish coalescing operator `??` falls back only for `null` or `undefined`:

~~~js
const count = 0;

const withOr = count || 10;   // 10, because 0 is falsy
const withNullish = count ?? 10; // 0, because count is not nullish
~~~

Choose the operator that matches the intended meaning. If zero or an empty string are valid values, `??` is often safer than `||` for a fallback.

### Functions are reusable values

A function groups behavior. It can receive parameters, calculate a result, and return that result to the caller.

~~~js
function formatPrice(amount, currency) {
  return `${currency}${amount.toFixed(2)}`;
}

const label = formatPrice(12, '$'); // "$12.00"
~~~

An arrow function is another way to create a function. Arrow functions are common for callbacks and short functions in React code:

~~~js
const double = (number) => number * 2;
const greeting = (name) => `Hello, ${name}`;
~~~

If an arrow function has a block body, use `return` to return a value. A concise body returns its expression automatically.

~~~js
const addOne = (number) => number + 1;

const addOneWithBlock = (number) => {
  return number + 1;
};
~~~

Functions are first-class values: they can be stored in variables, passed to another function, and returned from a function. A function passed to another function is often called a callback. React uses functions as components and as event handlers, so this idea appears throughout the roadmap.

~~~js
function runTwice(action) {
  action();
  action();
}

runTwice(() => console.log('Hello'));
~~~

Functions can access variables from the surrounding scope in which they were created. This is called a closure. Closures are a normal JavaScript feature and help explain how callbacks remember values. React state and rendering introduce additional rules about which render's values a handler sees; the Hooks chapters cover those details.

### Objects store named information

An object groups related values under property names. A React component commonly receives data as an object of props, and application records are often represented as objects.

~~~js
const book = {
  id: 'b-17',
  title: 'A Small World',
  author: 'Mina Rao',
  isAvailable: true,
};

console.log(book.title); // "A Small World"
~~~

Use dot notation when the property name is known in the source code. Bracket notation is useful when the name is stored in a variable:

~~~js
const fieldName = 'author';
console.log(book[fieldName]); // "Mina Rao"
~~~

Destructuring extracts properties into local variables. It is used often for component props:

~~~js
const { title, author } = book;

function BookCard({ title, author }) {
  return `${title} by ${author}`;
}
~~~

The `...` syntax can copy properties into a new object. This is a shallow copy: nested objects are still shared references unless they are copied separately.

~~~js
const updatedBook = {
  ...book,
  isAvailable: false,
};
~~~

Here, `book` remains the original object and `updatedBook` is a new top-level object. This copy-and-replace pattern is important in React state updates. Object immutability and nested updates are covered in the state chapters.

### Arrays hold ordered collections

An array is an ordered collection. React commonly receives arrays from data sources and turns their items into elements in a list.

~~~js
const prices = [12, 8, 15];

console.log(prices[0]); // 12
console.log(prices.length); // 3
~~~

The array methods used frequently in React include:

| Method | Main purpose | Returns |
| --- | --- | --- |
| `map` | Transform each item | A new array with one result per item |
| `filter` | Keep items that pass a test | A new array containing matching items |
| `find` | Find the first matching item | The item, or `undefined` |
| `some` | Check whether at least one item passes a test | A boolean |
| `every` | Check whether all items pass a test | A boolean |
| `includes` | Check whether an array contains a value | A boolean |
| `forEach` | Perform an action for each item | `undefined` |
| `reduce` | Accumulate items into one result | The accumulated value |

`map` is useful when every item should become a corresponding output value. `filter` is useful when some items should be omitted. `forEach` performs an action but does not build and return a transformed array.

~~~js
const books = [
  { id: 'b-1', title: 'A Small World', isAvailable: true },
  { id: 'b-2', title: 'River Notes', isAvailable: false },
];

const availableBooks = books.filter((book) => book.isAvailable);
const titles = availableBooks.map((book) => book.title);

console.log(titles); // ["A Small World"]
~~~

In React, a `map` expression often returns a component or JSX element for each item. The `key` prop used to identify those rendered items is a React-specific concern introduced in topic 019.

~~~jsx
const bookRows = books.map((book) => (
  <li key={book.id}>{book.title}</li>
));
~~~

Avoid calling a mutating method such as `push`, `splice`, or `sort` on an array that represents React state. Prefer producing a new array. The reasons and update patterns are studied in the state design chapters.

### Loops and iteration

Loops repeat work. You may encounter `for`, `for...of`, and array methods in application code.

~~~js
for (const book of books) {
  console.log(book.title);
}
~~~

For UI collections, `map` usually communicates the transformation more directly than manually building an array in a loop. Loops are still useful for non-UI calculations, early exits, or operations where explicit iteration is easier to understand.

### Template strings and useful modern syntax

Template strings use backticks and `${...}` to place an expression inside a string:

~~~js
const person = 'Ravi';
const message = `Welcome, ${person}!`;
~~~

You will also see optional chaining and nullish coalescing in React projects:

~~~js
const authorName = book.author?.name ?? 'Unknown author';
~~~

`?.` stops property access if the value to its left is `null` or `undefined`; `??` supplies a fallback only when the result is nullish. These operators can prevent some errors, but they should not hide data that should have been validated or required by the component.

### Modules organize code into files

JavaScript modules let a file export values and another file import them. Modules provide explicit dependencies and keep declarations in module scope instead of automatically placing every variable on the global object.

~~~js
// formatters.js
export function formatTitle(title) {
  return title.trim();
}

export const DEFAULT_LANGUAGE = 'en';
~~~

~~~js
// App.jsx
import { DEFAULT_LANGUAGE, formatTitle } from './formatters.js';

console.log(formatTitle('  Notes  '), DEFAULT_LANGUAGE);
~~~

Named exports are imported with the matching name inside braces. A file can also have a default export:

~~~jsx
// BookCard.jsx
export default function BookCard() {
  return <article>A book</article>;
}
~~~

~~~js
// App.jsx
import BookCard from './BookCard.jsx';
~~~

The exact file extensions and import resolution rules depend on the project's toolchain. A browser can load JavaScript modules natively with `<script type="module">`; a bundler may additionally combine files, transform syntax, and optimize the output. The `import` and `export` declarations belong to modules, not to a classic script.

### HTML, CSS, and the browser document

HTML describes document structure and meaning. CSS controls presentation. When a browser parses HTML, it builds a Document Object Model tree that scripts and renderers can inspect and update.

The `document` object is the entry point to the current web document. `window` represents the browser window and exposes browser-specific capabilities. These are host objects supplied by the browser, not global values available in every JavaScript runtime.

~~~html
<main>
  <h1>Reading list</h1>
  <button type="button">Add a book</button>
</main>
~~~

The browser creates DOM nodes corresponding to this markup. Vanilla JavaScript can query or change the DOM directly. React DOM also updates the DOM, but in a React-managed region, React should normally be the owner of those updates. Directly changing the same nodes behind React's back can make the displayed DOM disagree with React's model.

React does not make HTML semantics or CSS knowledge unnecessary. Components return elements that should still use meaningful HTML, labels, buttons, headings, and links. CSS still controls layout and appearance. Topics 097-099 study accessibility and semantics in more detail.

### Events connect user input to code

Browsers emit events when users click, type, submit a form, focus a control, resize a window, or perform other actions. JavaScript can register a callback to handle an event.

~~~js
const button = document.querySelector('#add-book');

button?.addEventListener('click', () => {
  console.log('Add button clicked');
});
~~~

React also handles browser events, but uses event props in JSX and typically updates state rather than asking you to find and modify DOM nodes yourself:

~~~jsx
function AddButton() {
  function handleClick() {
    console.log('Add button clicked');
  }

  return <button onClick={handleClick}>Add a book</button>;
}
~~~

Notice that `onClick={handleClick}` passes the function. Writing `onClick={handleClick()}` calls it immediately while rendering. The detailed event and form model is in topics 025-036.

### Asynchronous work and promises

Some operations finish later: a network request, a timer, or reading a file. JavaScript represents many such operations with a `Promise`. A promise describes an eventual success or failure; it is not the final data itself.

An `async` function always returns a promise. Within it, `await` waits for a promise's result before running the dependent lines. It does not freeze the entire browser while waiting. Other work can continue, but the current async function pauses at that point.

~~~js
async function loadBooks() {
  const response = await fetch('/api/books');
  const books = await response.json();
  return books;
}
~~~

The call `loadBooks()` returns a promise, even though the function body uses `return books`. A caller that needs the data must also use `await` inside an async context or attach promise handlers.

~~~js
loadBooks()
  .then((books) => console.log(books))
  .catch((error) => console.error('Could not load books', error));
~~~

Use `try` and `catch` to handle rejected promises when using `await`:

~~~js
async function showBooks() {
  try {
    const books = await loadBooks();
    console.log(books);
  } catch (error) {
    console.error('Could not load books', error);
  }
}
~~~

`await` is available inside async functions and at the top level of JavaScript modules. It is not valid at the top level of every classic script.

### Fetching data: network errors and HTTP errors

The browser's `fetch` API returns a promise that resolves to a `Response` when a response is available. A response with an HTTP status such as 404 or 500 still normally fulfills the fetch promise. Check `response.ok` or `response.status` before treating the response as successful.

~~~js
async function getBooks() {
  const response = await fetch('/api/books');

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}
~~~

`response.json()` is itself asynchronous and returns a promise. It parses the response body as JSON; the result is ordinary JavaScript values such as arrays and objects. Validate data when the application depends on a specific shape. JSON parsing does not prove that the payload contains the fields your UI expects.

The network request can fail before an HTTP response exists, for example because of a connection problem or a blocked cross-origin request. In either case, production UI should have deliberate loading, success, and error behavior. Later chapters apply those ideas to React state and async UI.

### Async does not mean every line runs at the same time

JavaScript executes synchronous code to completion before it moves on to later queued work. An `await` pauses the surrounding async function until its promise settles, while the browser can continue processing other work. If two independent requests are awaited one after the other, the second starts only after the first has finished.

~~~js
const books = await fetchBooks();
const authors = await fetchAuthors();
~~~

If the two operations do not depend on each other, they can be started together with `Promise.all`:

~~~js
const [books, authors] = await Promise.all([
  fetchBooks(),
  fetchAuthors(),
]);
~~~

This is a useful performance concept, but do not add concurrency without understanding dependencies and failure behavior. The async chapters return to data fetching, cancellation, and UI state.

A long-running synchronous task on the browser's main thread blocks that thread while it runs. A large loop that performs expensive work can delay input and painting. Avoiding unnecessary work and designing responsive updates matters as applications grow.

### Browser developer tools are part of the workflow

Use the browser's developer tools to see what the application actually did:

- **Console:** inspect logged values, warnings, and uncaught errors.
- **Elements or Inspector:** view the live DOM and applied styles.
- **Network:** inspect requests, response status codes, headers, payloads, and timing.
- **Sources or Debugger:** set breakpoints and inspect variables while code runs.
- **Application or Storage:** inspect browser storage when a project uses it.

Read the first useful error and its stack trace. A React error may be caused by ordinary JavaScript such as reading a property from `undefined`, returning the wrong value, or parsing unexpected network data. The visible location can be downstream from the original mistake, so inspect the values entering the failing code.

### How much JavaScript should you know before React?

You are ready to continue when you can read and write small examples using:

- `const`, `let`, strings, numbers, booleans, `null`, and `undefined`.
- Conditions, comparisons, and basic loops.
- Function declarations, arrow functions, parameters, return values, and callbacks.
- Objects, arrays, destructuring, and common non-mutating array methods such as `map` and `filter`.
- `import` and `export` across files.
- Promises, `async`/`await`, and basic error handling.
- The idea that the browser provides DOM and Web APIs beyond the JavaScript language.
- Basic HTML structure, CSS styling, browser events, and developer tools.

You do not need to know every advanced JavaScript feature first. Learn missing details when you meet them, and use the JavaScript reference links to investigate syntax you do not recognize. React is easier when the core language is familiar, but "finish all of JavaScript" is not a practical prerequisite.

---

## Example walkthrough

This small catalog example uses the JavaScript foundation needed to display data and apply a filter. The JSX version assumes it is inside a React component in a project that supports JSX.

### 1. Model each record as an object

~~~js
const books = [
  { id: 'b-1', title: 'A Small World', isAvailable: true },
  { id: 'b-2', title: 'River Notes', isAvailable: false },
  { id: 'b-3', title: 'The Green Map', isAvailable: true },
];
~~~

Each array item is an object with the same useful fields. `id` distinguishes records, `title` is display text, and `isAvailable` is a boolean.

### 2. Filter with a condition

~~~js
const availableBooks = books.filter((book) => book.isAvailable);
~~~

`filter` calls the callback for each book. The callback returns a boolean-like result, and `filter` creates a new array containing records for which the condition is true. The original `books` array is not changed.

### 3. Transform records into UI

~~~jsx
function BookList({ books }) {
  return (
    <ul>
      {books.map((book) => (
        <li key={book.id}>{book.title}</li>
      ))}
    </ul>
  );
}
~~~

`BookList` receives an array as a prop. The `map` callback returns one list item per book. The `key` lets React match each item across updates; topic 019 explains how to choose a stable key. Curly braces in JSX evaluate JavaScript expressions.

### 4. Connect a function to a user action

~~~jsx
function AvailabilityFilter({ onShowAvailable }) {
  return (
    <button type="button" onClick={onShowAvailable}>
      Show available books
    </button>
  );
}
~~~

`onClick` receives a function reference. The function runs when the browser event occurs, not while React is describing the button. Later chapters connect this event to state so the list changes on screen.

### 5. Read data asynchronously

~~~js
async function fetchBookList() {
  const response = await fetch('/api/books');

  if (!response.ok) {
    throw new Error(`Could not load books: ${response.status}`);
  }

  const data = await response.json();
  return data;
}
~~~

The `await` expressions wait for the network response and then for JSON parsing. The function returns a promise. The caller must handle the promise and present an appropriate loading or error state in the UI.

Together, these examples demonstrate the boundary between JavaScript and React: JavaScript provides the values, functions, array transformations, and asynchronous behavior; React uses those values to describe and update the interface.

---

## Common mistakes and useful corrections

| Mistake | Correction |
| --- | --- |
| Assuming `document`, `window`, or `fetch` are part of JavaScript itself | They are APIs supplied by an environment. A browser has DOM APIs; another runtime may provide a different set. |
| Believing `const` makes an array or object immutable | `const` prevents rebinding the variable. The referenced object can still be mutated. |
| Using `==` by habit | Prefer `===` unless type coercion is intentionally part of the comparison. |
| Assuming an empty array or object is falsy | Both `[]` and `{}` are truthy in JavaScript. |
| Treating an array as a single record | An array is a collection. Use an item such as `books[0]` or transform the collection with array methods. |
| Using `forEach` when a new transformed array is needed | Use `map` to produce one output per item or `filter` to keep selected items. |
| Calling `map` without returning from a block-bodied callback | Use `return`, or use a concise arrow body such as `items.map((item) => item.name)`. |
| Mutating data accidentally with `push`, `splice`, or `sort` | Understand whether the code changes an existing value. React state updates generally need a new array or object. |
| Thinking object spread performs a deep clone | Spread copies only the top-level properties; nested objects may still be shared. |
| Calling an event handler while rendering | Pass a function reference such as `onClick={handleClick}`. `onClick={handleClick()}` calls it immediately. |
| Treating a promise as its eventual data | Use `await` or handle the promise with `.then()` and `.catch()`. |
| Assuming `async` makes a function return its raw value | An async function always returns a promise that fulfills with the returned value or rejects with an error. |
| Assuming `fetch` rejects for every HTTP error status | Check `response.ok` or `response.status`; a 404 response still fulfills the fetch promise. |
| Assuming `response.json()` is synchronous | It returns a promise, so await it or handle it as a promise. |
| Writing browser DOM mutations inside React components to update React-owned content | Use React props, state, and event handlers for the React-owned tree. Direct DOM integration is an escape hatch taught later. |
| Waiting until every JavaScript topic is mastered before starting React | Learn the essential subset, continue the roadmap, and return to language details as they arise. |

---

## Q&A review

### 1. What is JavaScript?

JavaScript is a programming language with syntax and behavior for values, functions, objects, modules, and asynchronous code. A runtime such as a browser or Node.js executes it and supplies environment-specific APIs.

### 2. Is the DOM part of the JavaScript language?

No. The DOM is a web platform API that represents a document as nodes and gives scripts methods to inspect or change it. A non-browser runtime does not have to provide a DOM.

### 3. What is the difference between `undefined` and `null`?

`undefined` commonly indicates that a value was not assigned or provided. `null` commonly represents an intentional empty value. Both represent absence in different ways and should be handled according to the data contract.

### 4. When should I use `const` and `let`?

Use `const` when the variable binding will not be reassigned. Use `let` when it needs reassignment. Neither keyword automatically freezes the object or array referenced by the variable.

### 5. What does a function return?

A function returns the value specified by `return`. If it reaches the end without returning a value, its result is `undefined`.

### 6. Why are arrow functions common in React?

They provide concise function expressions, especially for callbacks passed to array methods, props, and event handlers. They are still JavaScript functions and should be understood as values.

### 7. What is a callback?

A callback is a function passed to another function so it can be invoked later or for a particular operation. React event handlers and array method callbacks are common examples.

### 8. What is destructuring?

Destructuring reads properties from an object or positions from an array into local variables. Components commonly destructure props in their parameter list.

### 9. What does object spread do?

Object spread copies enumerable top-level properties into a new object and lets later properties override earlier ones. It is a shallow copy, not a recursive deep clone.

### 10. What does `map` return?

`map` returns a new array containing the result of calling its callback once for each item in the original array.

### 11. How is `filter` different from `map`?

`filter` keeps or removes original items based on a test. `map` transforms each original item into a corresponding output value.

### 12. How is `forEach` different from `map`?

`forEach` invokes a callback for each item for side effects and returns `undefined`. `map` returns a new array and is appropriate when each input item should produce an output item.

### 13. Why is `map` useful in a React component?

It can turn a data array into an array of JSX elements, such as one `<li>` per record. React then renders those elements as a collection.

### 14. What is a JavaScript module?

A module is a file whose exports can be imported elsewhere. Modules provide explicit file boundaries and do not automatically expose every declaration as a global variable.

### 15. What is a promise?

A promise represents the eventual fulfillment or rejection of an asynchronous operation. It is a container for the future outcome, not the outcome itself at the moment it is returned.

### 16. What does `async` do to a function?

An async function returns a promise. If it returns a plain value, that promise fulfills with the value; if it throws, the promise rejects.

### 17. Does `await` block the whole browser?

No. It pauses the current async function until the awaited promise settles. Other browser and JavaScript work can continue while that function is waiting.

### 18. Why check `response.ok` after `fetch`?

`fetch` normally fulfills with a `Response` for HTTP statuses such as 404 or 500. `response.ok` indicates whether the status is in the successful range, so code can handle HTTP failures deliberately.

### 19. Why does `response.json()` need `await`?

Reading and parsing the response body is asynchronous. `response.json()` returns a promise for the parsed JavaScript value.

### 20. Do I have to learn all JavaScript before React?

No. Learn the essential subset in this chapter and keep practicing. React can be learned while you fill in additional language knowledge as needed.

### 21. Can I use `document.querySelector` in any React component?

The browser provides `document`, but directly querying and changing the DOM is usually not how a React-owned UI should be updated. React should manage its own rendered region, with refs or other integration techniques reserved for specific cases.

### 22. Is a browser event handler the same as a React event prop?

Both respond to browser interactions, but vanilla JavaScript registers listeners through DOM APIs such as `addEventListener`, while React components declare event props such as `onClick`. React coordinates its event handling with its component updates.

---

## Practice task

### Build a data transformation before rendering it

Write a JavaScript file that:

1. Defines an array of at least four book objects with `id`, `title`, `author`, and `isAvailable` properties.
2. Uses `filter` to keep only available books.
3. Uses `map` to create a new array of display labels such as `A Small World by Mina Rao`.
4. Uses `find` to locate one book by `id` and handles the case where no book is found.
5. Creates a new object with one changed property using object spread, leaving the original record unchanged.
6. Exports a helper function from one file and imports it into another.
7. Logs the results in the browser developer console.

Then render the available books in a React component with `map`. Give each rendered item a stable key based on its `id`. Compare the two versions and identify which parts are ordinary JavaScript and which parts involve JSX or React.

### Add asynchronous behavior

Create an async function that requests a JSON file from a development server or a test endpoint. Check `response.ok`, parse the JSON with `await response.json()`, and catch errors. In the browser Network panel, inspect the request and response.

### Self-assessment

You are ready to continue if you can explain each line of your examples, predict the result of `map` and `filter`, describe why `fetch` returns a promise, and distinguish browser APIs from JavaScript syntax. If one area feels unclear, revisit only that section and practice it rather than postponing React entirely.

---

## Related topics

- [001 - Introduction to React and Declarative UI](001-introduction-to-react-and-declarative-ui.md)
- [002 - How React Fits into the Web Platform](002-how-react-fits-into-the-web-platform.md)
- [003 - React, React DOM, and the Framework Ecosystem](003-react-react-dom-and-frameworks.md)
- [005 - Choose a React Project Setup](005-choose-a-react-project-setup.md)
- [006 - Project Files, Scripts, and the Development Server](006-project-files-scripts-and-dev-server.md)
- [007 - JSX Syntax and Markup](007-jsx-syntax-and-markup.md)
- [014 - Props and Passing Data](014-props-and-passing-data.md)
- [019 - Rendering Collections and Choosing Stable Keys](019-rendering-collections-and-stable-keys.md)
- [025 - Event Handlers and User Interactions](025-event-handlers-and-user-interactions.md)
- [037 - State with `useState`](037-state-with-usestate.md)
- [040 - Updating Object State Immutably](040-updating-object-state-immutably.md)
- [041 - Updating Array State Immutably](041-updating-array-state-immutably.md)
- [042 - Derived Values and Avoiding Duplicated State](042-derived-values-and-duplicated-state.md)
- [053 - Effect Dependencies, Closures, and Synchronization](053-effect-dependencies-and-closures.md)
- [073 - Client-Side Data Fetching, the `use` API, and Async Values](073-client-side-data-fetching-and-use-api.md)

---

## Official references

- [React Quick Start](https://react.dev/learn)
- [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- [MDN JavaScript Language Overview](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Language_overview)
- [MDN What Is JavaScript?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript)
- [MDN JavaScript Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions)
- [MDN Working with Objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects)
- [MDN Indexed Collections and Arrays](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections)
- [MDN JavaScript Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [MDN Using Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [MDN Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN Document Object Model](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model)
- [MDN DOM Scripting Introduction](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/DOM_scripting)
- [MDN Browser Developer Tools](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/What_are_browser_developer_tools)
- [HTML Living Standard](https://html.spec.whatwg.org/)
- [DOM Standard](https://dom.spec.whatwg.org/)

---
