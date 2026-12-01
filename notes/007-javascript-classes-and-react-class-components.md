# 007 - JavaScript Classes and React Class Components

**Course section:** JavaScript for React<br>
**Prerequisites:** Basic JavaScript functions, objects, and the React component structure from the earlier chapters.<br>
**Core idea:** JavaScript classes create objects from a reusable definition. React class components use that syntax too, and understanding it helps you read existing apps even though new React components are usually written as functions.

<hr>

<a href="006-javascript-patterns-for-react.md"><img align="left" src="nav/previous-javascript-patterns.svg" alt="&#8592; Previous: JavaScript patterns used in React"></a>
<a href="008-arrow-functions-in-react.md"><img align="right" src="nav/next-arrow-functions.svg" alt="Next: Arrow functions in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

JavaScript classes provide a familiar way to describe objects that share the same shape and behavior. React can use a class as a component when it extends React's `Component` base class and implements `render()`.

This syntax is useful when you read an older codebase, debug a class component, or maintain a project that already uses classes. React still supports class components, but its documentation recommends function components for new code. These notes use function components and Hooks in the main learning path.

---

## What you will learn

- Create a class, construct an instance, and assign instance properties.
- Use `this` to read properties and call methods on the current instance.
- Extend a class and call a parent constructor with `super()`.
- Recognize the structure of a React class component.
- Read class component props and state through `this.props` and `this.state`.
- Update class state with `this.setState()` instead of mutating it.
- Understand why class event handlers sometimes need binding.
- Choose function components for new work while still being able to read class components.

---

## A class describes objects

A class is a definition used to create objects with related data and methods. Use an uppercase name by convention. The `constructor()` method runs when code creates an instance with `new`.

~~~js
class Workshop {
  constructor(title, durationMinutes) {
    this.title = title;
    this.durationMinutes = durationMinutes;
  }

  describe() {
    return `${this.title} takes ${this.durationMinutes} minutes.`;
  }
}

const jsxWorkshop = new Workshop('JSX practice', 45);

console.log(jsxWorkshop.title);
console.log(jsxWorkshop.describe());
~~~

`jsxWorkshop` is an instance of `Workshop`. Each instance gets its own `title` and `durationMinutes` values. The `describe()` method is defined once on the class and can be called by each instance.

If a class does not need setup values, it can omit its constructor:

~~~js
class WelcomeMessage {
  show() {
    return 'Welcome to the course';
  }
}

const welcome = new WelcomeMessage();
~~~

Do not confuse a class with an object. A class defines how an instance is built; an object is one value created from that definition. For simple data that does not need shared methods or instances, a plain object is often more direct.

---

## Use `this` inside instance methods

Inside a class method, `this` refers to the instance on which the method was called. That is why `this.title` reads the title belonging to `jsxWorkshop` here:

~~~js
const message = jsxWorkshop.describe();
~~~

The call uses the instance before the dot, so the method knows which instance it should read. Extracting a method from its instance can lose that connection:

~~~js
const describeWorkshop = jsxWorkshop.describe;
describeWorkshop();
~~~

Class methods run in strict mode. The second call does not have the workshop instance as `this`, so reading `this.title` fails. This detail matters when a method is passed somewhere as a callback, including a React event prop.

---

## Extend a class and call `super()`

One class can build on another with `extends`. The child class receives the parent's methods and can add its own data or behavior.

~~~js
class OnlineWorkshop extends Workshop {
  constructor(title, durationMinutes, meetingPlatform) {
    super(title, durationMinutes);
    this.meetingPlatform = meetingPlatform;
  }

  describe() {
    return `${super.describe()} Join on ${this.meetingPlatform}.`;
  }
}

const onlineWorkshop = new OnlineWorkshop(
  'Components in practice',
  60,
  'the course meeting room'
);

console.log(onlineWorkshop.describe());
~~~

`OnlineWorkshop` inherits `describe()` and the properties initialized by `Workshop`. Its own `describe()` method replaces the inherited one for online workshops and calls the parent's version with `super.describe()`.

When a child class defines a constructor, it must call `super(...)` before using `this`. That runs the parent constructor and prepares the instance. Inheritance is useful to recognize, but do not create class hierarchies automatically. Composition and plain functions are often simpler for application code.

---

## A JavaScript class is not automatically a React component

This is an ordinary JavaScript class:

~~~js
class Workshop {
  constructor(title) {
    this.title = title;
  }
}
~~~

React does not render it as a component by itself. A React class component must extend `Component` from React and provide a `render()` method:

~~~jsx
import { Component } from 'react';

class WorkshopHeading extends Component {
  render() {
    return <h1>{this.props.title}</h1>;
  }
}

export default WorkshopHeading;
~~~

React creates and manages the component instance. It calls `render()` to get the JSX for the current props and state. You do not call `render()` yourself. Keep `render()` focused on calculating the UI; do not fetch data, mutate values, or manually change the browser DOM there. Props are available as `this.props`, and the parent supplies them the same way it supplies props to a function component:

~~~jsx
<WorkshopHeading title="Build your first component" />
~~~

The class component above displays the value from `this.props.title`. It has no state, so there is no constructor to write.

---

## Read constructor props in a class component

Some class components need a constructor to set initial state or bind a method. React passes the props to it. Call `super(props)` before using `this`:

~~~jsx
import { Component } from 'react';

class WorkshopSummary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isExpanded: false,
    };
  }

  render() {
    return (
      <section>
        <h2>{this.props.title}</h2>
        {this.state.isExpanded && <p>{this.props.description}</p>}
      </section>
    );
  }
}
~~~

`super(props)` calls the parent `Component` constructor so the instance is initialized and `this.props` is available. In a constructor, assigning the initial `this.state` object is allowed. Outside the constructor, use `this.setState()` to request a state update.

Do not copy every prop into state. Props already belong to the parent and arrive through `this.props`. Copying them creates two values that can disagree when the parent changes its prop. Store only information that the component itself needs to remember.

---

## Update class component state with `setState()`

State is information React remembers between renders. In a class component, read it from `this.state` and request a change with `this.setState()`.

~~~jsx
import { Component } from 'react';

class SeatCounter extends Component {
  constructor(props) {
    super(props);
    this.state = {
      reservedSeats: 0,
    };
    this.handleReserve = this.handleReserve.bind(this);
  }

  handleReserve() {
    this.setState((previousState) => ({
      reservedSeats: previousState.reservedSeats + 1,
    }));
  }

  render() {
    const remainingSeats = this.props.capacity - this.state.reservedSeats;

    return (
      <section>
        <h2>{this.props.title}</h2>
        <p>{remainingSeats} seats remaining</p>
        <button
          onClick={this.handleReserve}
          disabled={remainingSeats === 0}
        >
          Reserve a seat
        </button>
      </section>
    );
  }
}

export default SeatCounter;
~~~

The `setState()` updater receives the pending state and returns the fields to update. Use this form when the next value depends on the previous value, such as increasing a counter. React queues the update and renders the component with the new state. Code immediately after `setState()` should not expect `this.state` to have changed already.

Class `setState()` shallowly merges the returned fields into the existing top-level state object. It does not merge nested objects for you. Do not mutate state directly:

~~~js
// Do not change state this way
this.state.reservedSeats += 1;
~~~

Changing state directly does not tell React to render the updated interface. Use `this.setState()` instead. The function component equivalent uses a setter returned by `useState`, which is covered in the Hooks section of the course.

---

## Understand class event handler binding

Class methods are not automatically bound to their instance. In the `SeatCounter` example, this constructor line binds the method once so `this` still refers to the component when React calls it after a click:

~~~js
this.handleReserve = this.handleReserve.bind(this);
~~~

Without the binding, `this.handleReserve` can lose the component instance when passed as a callback. You may see this pattern in older React code.

Many current React toolchains also support class fields with arrow functions, which keep the instance as `this`:

~~~jsx
class SeatCounter extends Component {
  state = { reservedSeats: 0 };

  handleReserve = () => {
    this.setState((previousState) => ({
      reservedSeats: previousState.reservedSeats + 1,
    }));
  };

  render() {
    return <button onClick={this.handleReserve}>Reserve a seat</button>;
  }
}
~~~

Class fields are modern JavaScript syntax supported by current project tooling. A codebase may use constructor binding, class fields, or another established pattern. Follow that project's setup when maintaining it. The click prop still receives a function reference; do not write `onClick={this.handleReserve()}` unless you intentionally want to call the method during rendering.

---

## Compare class components with function components

Both forms can render React interfaces. Their syntax for props and state is different:

| Concern | Class component | Function component |
| --- | --- | --- |
| Definition | `class Panel extends Component` | `function Panel()` or an arrow function |
| Props | `this.props.title` | A parameter such as `function Panel({ title })` |
| State | `this.state` and `this.setState()` | Hooks such as `useState()` |
| Event handler | A class method, often bound to the instance | A function declared in the component |
| Render output | Returned from a `render()` method | Returned from the component function |
| Hooks | Cannot call Hooks inside a class | Can use Hooks at the top level of the component |

For new components in this course, use function components. They work with Hooks and avoid class-specific `this`, constructors, and method binding. Class components remain supported, so being able to recognize their structure is useful when reading an existing codebase.

Do not rewrite a working class component only because you learned the function form. Change it when a migration or feature gives you a reason, and test its behavior as you go.

---

## Common class mistakes

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Calling a class without `new`. | A class constructor must be used to create an instance. | Use `new Workshop(...)` for an ordinary JavaScript class. React creates component instances itself. |
| Using `this` before `super()` in a child constructor. | The parent instance has not been initialized. | Call `super(props)` before reading or assigning through `this`. |
| Forgetting to bind a method passed as a callback. | The callback may not have the component instance as `this`. | Bind it in the constructor or use a class field arrow function. |
| Calling `render()` manually. | React manages when a component renders. | Let React call `render()` after an update. |
| Mutating `this.state` directly. | React is not notified that the UI should update. | Call `this.setState()` with the next values. |
| Reading state immediately after `setState()`. | The update is queued and may not be applied yet. | Use the updater function for calculations from previous state. |
| Treating every JavaScript class as a React component. | React only renders supported component types. | A class component extends React's `Component` and defines `render()`. |
| Starting every new React component as a class. | It adds syntax that modern React code does not need. | Use a function component for new code in this course. |

---

## Practice

First, create a plain JavaScript class named `LearningSession`.

1. Give it a constructor that receives `topic` and `minutes`.
2. Store those values on the instance with `this`.
3. Add a `summary()` method that returns a sentence containing both values.
4. Create two instances and call `summary()` on each.
5. Create an `OnlineLearningSession` that extends `LearningSession`, accepts a `platform`, calls `super(topic, minutes)`, and adds a `location()` method.

Then read the `SeatCounter` component above and trace what changes when its button is clicked. Identify its props, initial state, handler binding, state updater, and rendered output. Do not add this class to a new project unless you are intentionally practicing the older class component style.

---

## Quick self-check

1. What does a constructor do when an instance is created?
2. What does `this` refer to in `workshop.describe()`?
3. Why must a child class call `super()` before using `this` in its constructor?
4. What method must a React class component define to return its UI?
5. How do you read props and state in a class component?
6. Why does a class event handler sometimes need binding?
7. Why should you use the function form of `setState()` when the next value depends on the previous state?
8. Should a new React component in this course usually be a class or a function?

**Answers:** The constructor initializes a new instance. In `workshop.describe()`, `this` is the `workshop` instance. A child must call `super()` to initialize the parent class before it can use the instance. A React class component uses `render()`. Read props from `this.props` and state from `this.state`. Binding preserves the component instance as `this` when the method runs as a callback. The updater form calculates from the pending state and avoids relying on a value that may be stale. Use a function component for new work in this course.

---

## Summary

- A JavaScript class defines how to create objects with related data and methods.
- `new` creates an instance, and `constructor()` initializes it.
- `this` refers to the instance used to call a method; callback use can require binding.
- `extends` inherits behavior, and `super()` initializes or calls the parent class.
- A React class component extends `Component`, reads `this.props` and `this.state`, and returns JSX from `render()`.
- Use `this.setState()` rather than mutating state, and use its updater form when the new value depends on the previous one.
- React still supports class components, but function components are the recommended choice for new code.

You can now read the class syntax used by older React components and identify how it differs from the function components used in this course.

<hr>

<a href="006-javascript-patterns-for-react.md"><img align="left" src="nav/previous-javascript-patterns.svg" alt="&#8592; Previous: JavaScript patterns used in React"></a>
<a href="008-arrow-functions-in-react.md"><img align="right" src="nav/next-arrow-functions.svg" alt="Next: Arrow functions in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
