# 008 - Arrow Functions in React

**Course section:** JavaScript for React<br>
**Prerequisites:** Basic functions, JSX, props, and event handlers.<br>
**Core idea:** Arrow functions are concise function expressions used throughout React callbacks. Their `this` comes from the surrounding scope, so choose them with an understanding of what they do and do not bind.

<hr>

<a href="007-javascript-classes-and-react-class-components.md"><img align="left" src="nav/previous-javascript-classes.svg" alt="&#8592; Previous: JavaScript classes and React class components"></a>
<a href="009-javascript-variables-in-react.md"><img align="right" src="nav/next-javascript-variables.svg" alt="Next: JavaScript variables in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

You have already seen arrow functions in components, array callbacks, and click handlers. This chapter looks more closely at how to write them and when their behavior matters. The goal is to read common React code confidently, pass callbacks at the right time, and avoid surprises with `this`.

An arrow function is a function expression written with `=>`. It is not only a shorter spelling of every other function: it captures `this` from the surrounding code and has a few limits that make it a poor fit for some jobs.

---

## What you will learn

- Write arrow functions with zero, one, or several parameters.
- Choose between an expression body and a block body with `return`.
- Return an object literal or JSX without confusing its braces with a function body.
- Use arrow callbacks in React event props and array methods.
- Explain why a click handler should be passed rather than called during rendering.
- Understand lexical `this` and how it differs from an ordinary function's `this`.
- Recognize when an arrow function is not the right choice.

---

## Write an arrow function

The basic form assigns a function expression to a variable:

~~~js
const sayHello = function () {
  return 'Hello';
};

const sayHelloWithArrow = () => {
  return 'Hello';
};
~~~

The arrow version has the same result. It is still a function value that you can pass to another function or call later:

~~~js
sayHelloWithArrow();
~~~

Use parentheses for no parameters or for two or more parameters:

~~~js
const getMessage = () => 'Ready';
const addPrices = (firstPrice, secondPrice) => firstPrice + secondPrice;
~~~

Parentheses around a single parameter are optional:

~~~js
const formatTitle = (title) => title.trim();
const formatTitleShort = title => title.trim();
~~~

Both single-parameter examples work. Keeping parentheses is common in React code and makes adding a second parameter straightforward.

---

## Choose an expression body or a block body

If the function returns one expression, you can omit the braces and `return` keyword:

~~~js
const getSeatLabel = (count) => `${count} seats available`;
~~~

This is called an implicit return. The expression after `=>` becomes the result.

Use a block body when the function needs multiple statements. A block body needs an explicit `return` if it should produce a value:

~~~js
const getSeatLabel = (count) => {
  const noun = count === 1 ? 'seat' : 'seats';
  return `${count} ${noun} available`;
};
~~~

Without `return`, a block body returns `undefined`:

~~~js
const getSeatLabel = (count) => {
  const noun = count === 1 ? 'seat' : 'seats';
  `${count} ${noun} available`;
};
~~~

The last example calculates a string but does not return it. This mistake is common when changing a concise function into a block body.

---

## Return objects and JSX correctly

An object literal also uses braces. Wrap the object in parentheses so JavaScript knows it is the value to return, not the start of a function body:

~~~js
const makeWorkshop = (title, duration) => ({
  title,
  duration,
});
~~~

Without the parentheses, `{}` after the arrow begins a block and the function returns nothing unless it has a `return` statement.

JSX can be the expression body too. Parentheses make a multi-line JSX result easy to read:

~~~jsx
const WorkshopTitle = ({ title }) => (
  <h2>{title}</h2>
);
~~~

With a block body, write `return`:

~~~jsx
const WorkshopTitle = ({ title }) => {
  return <h2>{title}</h2>;
};
~~~

These forms are both valid function components. Choose the one that keeps the component easiest to read. If the component needs several calculations or conditions, a block body often makes those steps clearer.

---

## Use arrow functions for React callbacks

React event props receive a function. Pass a named function when no extra argument is needed:

~~~jsx
function SaveButton() {
  const handleSave = () => {
    console.log('Save requested');
  };

  return <button onClick={handleSave}>Save</button>;
}
~~~

React will call `handleSave` after the click. Do not call it as the component renders:

~~~jsx
<button onClick={handleSave()}>Save</button>
~~~

The parentheses run the function immediately and give its return value to `onClick`. That is not how to register a click handler.

### Pass a value to a handler

Use an arrow wrapper when the handler needs a value:

~~~jsx
function WorkshopRow({ workshop, onSelect }) {
  return (
    <button onClick={() => onSelect(workshop.id)}>
      View {workshop.title}
    </button>
  );
}
~~~

The wrapper is the function React receives. When the user clicks, it calls `onSelect` with the current workshop ID. This also makes the difference clear:

~~~jsx
<div>
  <button onClick={onSelect}>Select</button>
  <button onClick={() => onSelect(workshop.id)}>Select this workshop</button>
</div>
~~~

The first line passes a function directly. The second line passes a new function that supplies an argument later. Avoid this when you meant to wait for the click:

~~~jsx
<button onClick={onSelect(workshop.id)}>Select</button>
~~~

That expression calls `onSelect` during rendering.

---

## Use arrows with `map()` and `filter()`

Array methods accept callback functions. Arrow functions make simple transformations concise:

~~~js
const durations = [30, 45, 60];
const labels = durations.map((minutes) => `${minutes} minutes`);
const longSessions = durations.filter((minutes) => minutes >= 45);
~~~

In a component, `map()` can turn each data item into JSX:

~~~jsx
function WorkshopList({ workshops }) {
  return (
    <ul>
      {workshops.map((workshop) => (
        <li key={workshop.id}>{workshop.title}</li>
      ))}
    </ul>
  );
}
~~~

The arrow callback receives one workshop and returns one list item. `map()` returns the array of elements, and the key lets React identify each sibling item. Keep the callback short. If it needs a lot of logic, extract a named helper or calculate a value before returning the JSX.

---

## Understand lexical `this`

An ordinary function gets its `this` from how it is called. An arrow function does not create its own `this`; it uses `this` from the surrounding scope where the arrow was created. This is called lexical `this`.

The difference matters in class methods. An ordinary method's `this` depends on the call site:

~~~js
const workshop = {
  title: 'React basics',
  describe() {
    return this.title;
  },
};

workshop.describe();
~~~

Here the method call is made through `workshop`, so `this` is the workshop object. If you pass an unbound class method as a callback, the component instance can be lost. Chapter 007 showed constructor binding for this case.

An arrow created inside a class field captures the instance's `this`:

~~~js
class WorkshopCard {
  constructor(title) {
    this.title = title;
  }

  describe = () => this.title;
}
~~~

This pattern is why an arrow class field can be passed as a callback without a separate bind call. Class fields are covered in the previous chapter.

In a function component, you usually do not use `this`. The more common benefit is that an arrow callback can read values from the component's surrounding scope:

~~~jsx
function WorkshopButton({ workshop, onSelect }) {
  const workshopId = workshop.id;

  return (
    <button onClick={() => onSelect(workshopId)}>
      Select {workshop.title}
    </button>
  );
}
~~~

The arrow closes over `workshopId` and `onSelect`. When React calls it later, it can still use those values from the render in which the callback was created.

---

## Know when not to use an arrow

An arrow is a good choice for a short callback, but it is not a replacement for every function.

### Do not use an arrow as an object method when you need the object as `this`

An arrow takes `this` from its surrounding scope, not from the object that receives the method call:

~~~js
const workshop = {
  title: 'React basics',
  describe: () => this.title,
};
~~~

In this example, `this` is not the `workshop` object. Use method shorthand when the method needs its object's properties:

~~~js
const workshop = {
  title: 'React basics',
  describe() {
    return this.title;
  },
};
~~~

### Do not use an arrow as a constructor

Arrow functions cannot be called with `new`. Use a class or a regular constructor function when you need to create instances. In this course, use classes only when reading the existing class patterns described in chapter 007; function components are the normal choice for React UI.

### Do not add an inline arrow just for style

Inline callbacks are useful when a value needs to be passed. If a handler has no arguments and a clear name, pass the named function directly. A new inline function is created during each render, but that alone is not usually a reason to optimize a beginner component. First make the behavior clear, then measure performance before changing it.

---

## Complete React example

This component shows sessions and gives each row a callback for selecting its session. It uses a function component, an arrow for `map()`, and a wrapper arrow to pass the session ID on click.

~~~jsx
const sessions = [
  { id: 'jsx', title: 'Practice JSX', minutes: 30 },
  { id: 'props', title: 'Pass component props', minutes: 45 },
];

function SessionList({ items, onSelect }) {
  return (
    <ul>
      {items.map((session) => (
        <li key={session.id}>
          <span>{session.title} ({session.minutes} minutes)</span>
          <button onClick={() => onSelect(session.id)}>
            Open
          </button>
        </li>
      ))}
    </ul>
  );
}

function App() {
  const handleSelect = (sessionId) => {
    console.log(`Open session: ${sessionId}`);
  };

  return <SessionList items={sessions} onSelect={handleSelect} />;
}
~~~

The data is declared outside the component because it is a fixed example. `SessionList` receives its array and callback through props. Each button's arrow waits for a click before calling the callback with that row's ID.

---

## Common mistakes

| Mistake | Better approach |
| --- | --- |
| Using `{}` for a function body and forgetting `return`. | Use an expression body or add an explicit `return`. |
| Returning an object with `() => { value: 1 }`. | Wrap the object expression in parentheses: `() => ({ value: 1 })`. |
| Writing `onClick={save()}` when the call should wait. | Pass `onClick={save}` or wrap arguments in `onClick={() => save(id)}`. |
| Assuming an arrow's `this` becomes the object that calls it. | Remember that arrows capture `this` from their surrounding scope. |
| Using an arrow as an object method that reads `this.value`. | Use method shorthand or a regular function for that method. |
| Replacing every named function with an inline arrow. | Prefer the clearest form and extract complex callbacks. |

---

## Practice

Create a `ReminderList` component with a `reminders` prop. Each reminder has an `id`, `label`, and `minutesLeft`.

1. Use an arrow callback with `map()` to render one list item per reminder.
2. Add the stable reminder ID as the key.
3. Add an `onOpen` prop and pass its reminder ID when the button is clicked.
4. Confirm the callback does not run just because the component rendered.
5. Write a `formatTime` arrow function that returns `"1 minute"` for one minute and `"N minutes"` for other values. Use a block body and explicit return.
6. Write an arrow function that returns an object with `id` and `label`, using parentheses around the object literal.
7. In your own words, explain why an arrow function assigned inside a class field can use the class instance as `this`.

Test with zero, one, and several reminders. Click different buttons and check that each click sends the matching reminder ID.

---

## Quick self-check

1. What does an arrow function return when it has a concise expression body?
2. When does a block-bodied arrow need a `return` statement?
3. Why do parentheses help when an arrow returns an object literal?
4. What does `onClick={handleSave}` do compared with `onClick={handleSave()}`?
5. Does an arrow function create its own `this`?
6. Which function form is suitable for an object method that reads `this.title`?
7. Can an arrow function be used with `new`?

**Answers:** A concise expression body returns that expression. A block body needs an explicit `return` to return a value. Parentheses distinguish an object expression from the braces that start a function body. Passing `handleSave` registers it for the click; `handleSave()` calls it during render. No, an arrow captures `this` from its surrounding scope. Use method shorthand or a regular function. No, arrows cannot be constructors.

---

## Summary

- Arrow functions are function expressions used often for short React callbacks.
- A concise expression body returns implicitly; a block body needs `return` to produce a value.
- Wrap an object literal in parentheses when returning it directly from an arrow.
- Pass event handlers as functions. Use an arrow wrapper when the handler needs an argument.
- Arrows capture `this` from the surrounding scope instead of getting it from the call site.
- Use ordinary methods when an object's method should use that object as `this`.
- Arrows cannot be constructors, and an inline callback is not automatically a performance problem.

You can now choose an arrow function intentionally, read common React callback patterns, and avoid calling handlers too early.

<hr>

<a href="007-javascript-classes-and-react-class-components.md"><img align="left" src="nav/previous-javascript-classes.svg" alt="&#8592; Previous: JavaScript classes and React class components"></a>
<a href="009-javascript-variables-in-react.md"><img align="right" src="nav/next-javascript-variables.svg" alt="Next: JavaScript variables in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
