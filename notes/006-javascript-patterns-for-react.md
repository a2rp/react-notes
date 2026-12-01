# 006 - JavaScript Patterns You Will Use in React

**Course section:** JavaScript for React<br>
**Prerequisites:** A basic React project and familiarity with variables, functions, objects, and arrays.<br>
**Core idea:** Modern React code is JavaScript. A few everyday JavaScript patterns make components, props, lists, and updates easier to read.

<hr>

<a href="005-upgrade-a-react-app.md"><img align="left" src="nav/previous-react-upgrade.svg" alt="&#8592; Previous: Upgrade React to version 19"></a>
<a href="007-javascript-classes-and-react-class-components.md"><img align="right" src="nav/next-javascript-classes.svg" alt="Next: JavaScript classes and React class components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

React does not replace JavaScript. A component is a JavaScript function, its props are JavaScript values, and JSX lets you describe the interface from those values. Modern React projects commonly use syntax introduced in ECMAScript 2015, also called ES6, along with later JavaScript features.

You do not need to memorize a list of language features before building an app. Learn the patterns you see in ordinary components: use `const` for values you do not reassign, pass functions to event props, select fields with destructuring, turn arrays into elements with `map`, and create updated objects with spread syntax.

This chapter focuses on function components and current React code. Class components still exist in older projects, but function components are the approach used in these notes.

---

## What you will learn

- Choose `const` or `let` for local variables and recognize `var` in older code.
- Read and write arrow functions used by components and callbacks.
- Destructure component props and give values a default.
- Filter and render arrays with `filter()` and `map()`.
- Use stable keys when creating repeated elements.
- Copy and update arrays or objects with spread syntax.
- Read named and default exports and their matching imports.
- Use conditional expressions and template strings in JSX.
- Recognize older class component syntax without using it for new lessons.

---

## Use `const` and `let` for local values

Use `const` when a variable name will keep referring to the same value. Use `let` when you need to assign a different value to that variable later.

~~~js
const pageTitle = 'Workshop schedule';
let currentPage = 1;

currentPage = 2;
~~~

Reassigning `pageTitle` would cause an error, while `currentPage` can be reassigned. In a component, most values are declared with `const`:

~~~jsx
function WelcomeMessage() {
  const name = 'Mina';

  return <h1>Welcome, {name}</h1>;
}
~~~

`const` prevents reassignment of the variable binding. It does not make an object or array immutable. For example, this is allowed by JavaScript, but it is usually the wrong way to update data used by React:

~~~js
const settings = { theme: 'light' };
settings.theme = 'dark';
~~~

Later chapters will explain why React state should be replaced with a new object or array when it changes. For now, use `const` by default and reach for `let` only when reassignment is necessary.

You may see `var` in older tutorials. Its function-level scope and redeclaration behavior can make code harder to follow. Prefer `const` and `let` in modern React projects.

---

## Write callbacks with arrow functions

An arrow function is a compact way to write a function expression. These two functions return the same value:

~~~js
function formatName(name) {
  return name.trim();
}

const formatNameWithArrow = (name) => {
  return name.trim();
};
~~~

When the function body has one expression, you can omit the braces and `return`:

~~~js
const formatName = (name) => name.trim();
~~~

Parentheses around one parameter are optional, but keeping them is common in React code because it is easy to add another parameter later. Use parentheses when there are no parameters or more than one:

~~~js
const getGreeting = () => 'Hello';
const add = (first, second) => first + second;
~~~

Function components are often arrow functions:

~~~jsx
const PageHeading = () => <h1>Workshop schedule</h1>;
~~~

They can also be ordinary function declarations. Both forms work as React components:

~~~jsx
function PageHeading() {
  return <h1>Workshop schedule</h1>;
}
~~~

Choose a style and keep it consistent within a project. A function declaration is often easy for beginners to read because the function name comes first. An arrow function is especially common for short callbacks.

### Pass a handler instead of calling it during rendering

An event prop such as `onClick` expects a function that React can call after the user clicks. Pass the function itself:

~~~jsx
function SaveButton() {
  function handleSave() {
    console.log('Save requested');
  }

  return <button onClick={handleSave}>Save</button>;
}
~~~

Do not add parentheses unless you intend to call the function immediately:

~~~jsx
<button onClick={handleSave}>Save</button>
~~~

This calls `handleSave` while React is rendering and passes its return value to `onClick`:

~~~jsx
<button onClick={handleSave()}>Save</button>
~~~

Use an inline arrow when the handler needs an argument:

~~~jsx
function WorkshopButton({ workshop }) {
  function handleSelect(selectedWorkshop) {
    console.log(`Selected: ${selectedWorkshop.title}`);
  }

  return (
    <button onClick={() => handleSelect(workshop)}>
      View workshop
    </button>
  );
}
~~~

The inline arrow delays the call until the click and supplies the chosen workshop. State updates and event behavior will be covered in later chapters.

---

## Pick values from props with destructuring

Props are passed to a component as one object. You can read a property from that object with dot notation:

~~~jsx
function WorkshopCard(props) {
  return <h2>{props.title}</h2>;
}
~~~

Object destructuring creates local variables from selected properties:

~~~jsx
function WorkshopCard({ title, duration }) {
  return (
    <article>
      <h2>{title}</h2>
      <p>{duration} minutes</p>
    </article>
  );
}
~~~

The names inside `{}` must match the prop names. A default value is used when the prop is missing or `undefined`:

~~~jsx
function WorkshopCard({ title, duration = 30 }) {
  return (
    <article>
      <h2>{title}</h2>
      <p>{duration} minutes</p>
    </article>
  );
}
~~~

The parent can provide a different duration:

~~~jsx
<WorkshopCard title="React basics" duration={45} />
~~~

Destructuring works with arrays too. It is often useful when a Hook returns an array of related values:

~~~js
const [firstItem, secondItem] = ['Notebook', 'Pencil'];
~~~

You will see this form with `useState` in the state chapter. The variable names can be chosen by you, while the order corresponds to the array positions.

---

## Turn arrays into interface elements with `map()`

An array often represents repeated data such as products, messages, lessons, or navigation links. `map()` calls a function for each item and returns a new array containing the results.

~~~js
const topics = ['Components', 'Props', 'Events'];
const labels = topics.map((topic) => `Learn ${topic}`);

// labels is ['Learn Components', 'Learn Props', 'Learn Events']
~~~

In JSX, return an element for each item:

~~~jsx
function TopicList() {
  const topics = ['Components', 'Props', 'Events'];

  return (
    <ul>
      {topics.map((topic) => (
        <li key={topic}>{topic}</li>
      ))}
    </ul>
  );
}
~~~

React asks for a `key` on each repeated sibling so it can match an item when the list changes. Use a stable identifier from your data, such as `topic.id`:

~~~jsx
{topics.map((topic) => (
  <li key={topic.id}>{topic.title}</li>
))}
~~~

The key should be unique among those siblings and should stay associated with the same item. Avoid using the array position as a key when items can be inserted, removed, or reordered. The list chapter will explore keys and list behavior in more detail.

### Filter before rendering

`filter()` returns a new array containing only the items that pass a condition. It is useful for deriving what to display from existing data:

~~~jsx
function OpenWorkshopList({ workshops }) {
  const openWorkshops = workshops.filter(
    (workshop) => workshop.openSpots > 0
  );

  return (
    <ul>
      {openWorkshops.map((workshop) => (
        <li key={workshop.id}>{workshop.title}</li>
      ))}
    </ul>
  );
}
~~~

`filter()` does not change `workshops`, and neither does `map()`. Both return new arrays. This makes them useful for calculating what a component should show without changing the source data.

---

## Copy data with spread syntax

The spread syntax `...` expands the values of an array or object into a new array or object. In React, it is commonly used to make a copy before creating an updated value.

### Add or remove an array item

~~~js
const currentTopics = ['JSX', 'Components'];
const nextTopics = [...currentTopics, 'Props'];

const topicsWithoutJsx = currentTopics.filter((topic) => topic !== 'JSX');
~~~

`currentTopics` stays the same. `nextTopics` is a new array with the extra item, and `topicsWithoutJsx` is another new array without the selected item.

### Update one object property

~~~js
const profile = {
  name: 'Mina',
  city: 'Bengaluru',
};

const updatedProfile = {
  ...profile,
  city: 'Mysuru',
};
~~~

Properties written after the spread take precedence. Here, `updatedProfile.city` is `'Mysuru'`, while `profile.city` remains `'Bengaluru'`.

You can use `map()` and spread together to update one item in an array:

~~~js
const tasks = [
  { id: 1, title: 'Read JSX', done: false },
  { id: 2, title: 'Build a card', done: false },
];

const updatedTasks = tasks.map((task) =>
  task.id === 1 ? { ...task, done: true } : task
);
~~~

The matching task becomes a new object. The other task can keep its existing object because it did not change.

Spread makes a shallow copy. If an object contains another object, the nested object is still shared until you copy it too. For example, to update a nested city, copy both levels:

~~~js
const updatedAccount = {
  ...account,
  address: {
    ...account.address,
    city: 'Mysuru',
  },
};
~~~

Do not use spread as a promise of a deep copy. This matters when updating React state, which will be covered later.

---

## Split code into modules

An ES module lets one file share values with another. A component file commonly exports a component, and another file imports it where it is used.

### Default export

`WorkshopCard.jsx`:

~~~jsx
export default function WorkshopCard({ title }) {
  return <article>{title}</article>;
}
~~~

`App.jsx`:

~~~jsx
import WorkshopCard from './WorkshopCard.jsx';

function App() {
  return <WorkshopCard title="React basics" />;
}

export default App;
~~~

A module can have one default export. The importing file chooses the local name for a default export, though using the original component name makes code easier to follow.

### Named exports

`workshopData.js`:

~~~js
export const beginnerWorkshop = {
  id: 'react-basics',
  title: 'React basics',
};

export function formatDuration(minutes) {
  return `${minutes} minutes`;
}
~~~

Import named exports with matching names inside braces:

~~~js
import { beginnerWorkshop, formatDuration } from './workshopData.js';
~~~

You can rename a named import with `as`:

~~~js
import { beginnerWorkshop as firstWorkshop } from './workshopData.js';
~~~

Use a relative path such as `./WorkshopCard.jsx` for a nearby file. The path and filename capitalization must match. Keep component files focused, and export a value only when another module needs it.

---

## Choose what JSX displays

JSX allows JavaScript expressions inside braces. The ternary operator chooses one of two expressions:

~~~jsx
function RegistrationStatus({ isOpen }) {
  return (
    <p>
      {isOpen ? 'Registration is open' : 'Registration is closed'}
    </p>
  );
}
~~~

Use a ternary when both outcomes matter. For one optional element, `&&` can be shorter:

~~~jsx
function WorkshopNotice({ isFull }) {
  return (
    <section>
      <h2>Workshop</h2>
      {isFull && <p>There are no open spots.</p>}
    </section>
  );
}
~~~

Be careful with numeric values on the left of `&&`. If the value is `0`, React displays the `0` rather than hiding it:

~~~jsx
{openSpots && <p>Spots are available</p>}
~~~

If `openSpots` is zero, the result is `0`. Use an explicit comparison:

~~~jsx
{openSpots > 0 && <p>Spots are available</p>}
~~~

Use a normal `if` statement when the logic has several steps or would make the JSX difficult to read. Conditional rendering gets a fuller treatment in its own lesson.

---

## Build strings with template literals

Template literals use backticks and `${...}` to place an expression inside a string:

~~~js
const attendeeName = 'Mina';
const message = `Welcome, ${attendeeName}!`;
~~~

They are useful for readable text in a component:

~~~jsx
function SeatCount({ openSpots }) {
  return <p>{`${openSpots} seats are available`}</p>;
}
~~~

The same expression can be written with concatenation, but it is harder to scan as the string grows:

~~~js
const message = 'Welcome, ' + attendeeName + '!';
~~~

Template literals can span multiple lines, but for JSX interfaces, use JSX elements to create structure rather than putting markup inside a string.

---

## Recognize class components in older code

Older React projects may define components as JavaScript classes:

~~~jsx
import { Component } from 'react';

class OldWelcome extends Component {
  render() {
    return <h1>Welcome</h1>;
  }
}
~~~

You may need to read or maintain a class component, but these notes use function components. A class component uses different patterns for props, state, and lifecycle methods. Do not convert a class just because you encounter one; understand how the existing app works and follow the project's migration plan.

---

## A complete component using these patterns

This component receives workshop data, keeps only workshops with open seats, and renders one card per result. It combines prop defaults, arrow callbacks, destructuring, `filter()`, `map()`, stable keys, a ternary, and a template literal.

~~~jsx
export default function WorkshopList({ workshops = [] }) {
  const openWorkshops = workshops.filter(
    (workshop) => workshop.openSpots > 0
  );

  return (
    <section>
      <h2>Open workshops</h2>

      {openWorkshops.length > 0 ? (
        <ul>
          {openWorkshops.map(({ id, title, openSpots }) => (
            <li key={id}>
              <h3>{title}</h3>
              <p>{`${openSpots} seats available`}</p>
              <button onClick={() => console.log(`Selected ${title}`)}>
                View details
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No workshops are open right now.</p>
      )}
    </section>
  );
}
~~~

Example data for a parent component:

~~~js
const workshops = [
  { id: 'react-start', title: 'React from the beginning', openSpots: 4 },
  { id: 'jsx-practice', title: 'Practice with JSX', openSpots: 0 },
];
~~~

The second item is filtered out because it has no open seats. If the input is an empty array, the component shows the empty message. In a real app, the button would call a function provided by the parent to open a detail view or navigate to a page.

---

## Common mistakes to avoid

| Mistake | Better approach |
| --- | --- |
| Reassigning a value declared with `const`. | Use `let` only when the variable itself must be reassigned. |
| Mutating an array with `push()` and then expecting React to notice. | Create the next array with spread, `map()`, or `filter()`. |
| Writing `onClick={handleSave()}` for a click handler. | Pass `onClick={handleSave}` or use an arrow to supply arguments. |
| Rendering `items.map(...)` without a key. | Give each sibling a stable key from the data. |
| Using an array position as a key in a list that can change order. | Use a stable item identifier. |
| Assuming object spread deeply copies nested data. | Copy each nested level that you need to change. |
| Mixing up `import Thing` and `import { Thing }`. | Match default imports without braces and named imports with braces. |
| Using `count && <p>...</p>` when `count` can be zero. | Compare explicitly, for example `count > 0 && ...`. |

---

## Practice

Create a component named `BookList` that receives a `books` prop. Each book has `id`, `title`, `author`, and `available` fields.

1. Give `books` a default empty array in the component's props.
2. Use `filter()` to keep only available books.
3. Use a ternary to show either the list or a message when no books are available.
4. Use `map()` to create one list item per book and use its `id` as the key.
5. Destructure `id`, `title`, and `author` in the `map()` callback.
6. Show the title and author in each item.
7. Add a button whose click handler receives that book, without calling the handler during rendering.
8. In a separate JavaScript file, export a sample book array and import it into the app.
9. Create a copied array with one more book using spread syntax. Confirm that the original array still has its original length.

Check your work by passing an empty array, a list with no available books, and a list with multiple available books. The component should render the right message or list in each case, and the browser console should have no missing-key warning.

---

## Quick self-check

1. When should you use `let` instead of `const`?
2. Why does `onClick={save()}` usually cause a problem?
3. What does `map()` return?
4. Why should a list key come from a stable item identifier?
5. Does `{ ...profile }` deeply copy nested objects?
6. How do you import a named export?
7. What does a ternary expression provide?
8. What happens if `count` is `0` in `{count && <p>Items</p>}`?

**Answers:** Use `let` when you need to reassign the variable. `save()` calls the function during rendering instead of passing a handler for the click. `map()` returns a new array containing the callback results. A stable identifier keeps each key attached to the same item when a list changes. Object spread makes a shallow copy. Import a named export with braces, such as `import { formatDate } from './dates.js'`. A ternary chooses between two expressions. With a left operand of zero, the expression evaluates to `0`, which React renders.

---

## Summary

- Modern React code is JavaScript, and a small set of syntax patterns appears often.
- Use `const` by default and `let` when reassignment is needed. Avoid `var` in new code.
- Arrow functions are common for components and callbacks. Pass event handlers instead of calling them during render.
- Destructure props to make the values a component uses clear.
- Use `filter()` to select data and `map()` to render repeated elements with stable keys.
- Use spread syntax to create updated arrays or objects. Remember that it makes a shallow copy.
- Use imports and exports to divide an app into files, and match named or default export syntax.
- Use ternaries for two outcomes, explicit boolean conditions with `&&`, and template literals for interpolated strings.
- Function components are the approach used in this course; class components are patterns you may encounter in older apps.

You can now recognize and use the JavaScript patterns found in everyday React code. Next, learn how JavaScript classes work and how to read them in existing React apps.

<hr>

<a href="005-upgrade-a-react-app.md"><img align="left" src="nav/previous-react-upgrade.svg" alt="&#8592; Previous: Upgrade React to version 19"></a>
<a href="007-javascript-classes-and-react-class-components.md"><img align="right" src="nav/next-javascript-classes.svg" alt="Next: JavaScript classes and React class components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
