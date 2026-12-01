# 021 - React Class Components and Lifecycle

**Course section:** Reading and maintaining existing React code<br>
**Prerequisites:** Components, props, state, and JavaScript classes. The earlier chapters on `JavaScript classes` (007-javascript-classes-and-react-class-components.md) and `function components` (020-react-components.md) provide useful background.<br>
**Core idea:** A class component is a JavaScript class that React creates and updates. Its lifecycle methods let existing code start work after mounting, respond to changed props or state, and clean up before it is removed. For new components, use function components and Hooks.

<hr>

<a href="020-react-components.md"><img align="left" src="nav/previous-react-class-components.svg" alt="&#8592; Previous: React components"></a>
<a href="022-passing-props-to-react-components.md"><img align="right" src="nav/next-react-props.svg" alt="Next: Passing props to React components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

You may open an existing React project and find a component written with `class`, `this.props`, and lifecycle methods. This chapter shows how to understand that code, update it safely, and clean up work such as timers or subscriptions. You will build a small session timer whose label can change and whose timer stops when the component is removed.

React still supports class components, but function components are the usual choice for new work. Learning the class form is useful for maintenance and debugging, not a requirement to build every new feature this way.

---

## What you will learn

- Recognize the required structure of a class component.
- Read props and state and update class state with `setState()`.
- Explain when mount, update, and unmount lifecycle methods run.
- Keep a timer in sync with a changing prop and clean it up safely.
- Spot lifecycle patterns that are unsafe or rarely needed in new code.
- Choose a function component for a new feature while maintaining an existing class when appropriate.

---

## Recognize a class component

A React class component extends React's `Component` base class and defines a `render()` method. React creates the instance and calls `render()` to calculate what should appear:

```jsx
import { Component } from 'react';

class SessionHeading extends Component {
  render() {
    return <h2>{this.props.title}</h2>;
  }
}

export default SessionHeading;
```

Use it like another component:

```jsx
<SessionHeading title="Design review" />
```

The parent passes `title` as a prop, and the class reads it with `this.props.title`. The component name starts with a capital letter so JSX treats `<SessionHeading />` as a React component rather than a browser element.

`render()` should describe the interface using the current props and state. It can run more than once, so keep it free of side effects such as starting timers, making requests, or manually changing the DOM. React decides when to render.

---

## Read and update class state

Class state is an object that holds values the component needs to remember. You can initialize it with a class field. When an update depends on the previous state, pass an updater function to `setState()`:

```jsx
import { Component } from 'react';

class SeatCounter extends Component {
  state = { reserved: 0 };

  reserveSeat = () => {
    this.setState((previousState) => ({
      reserved: previousState.reserved + 1,
    }));
  };

  render() {
    return (
      <section>
        <p>{this.state.reserved} seats reserved</p>
        <button type="button" onClick={this.reserveSeat}>
          Reserve a seat
        </button>
      </section>
    );
  }
}
```

The updater receives the pending state and returns the fields to change. Class `setState()` shallowly merges those fields into the current top-level state object. It schedules a render; it does not immediately replace `this.state` in the next line of code.

Do not mutate state directly:

```js
// Incorrect: this does not tell React to update the screen.
this.state.reserved += 1;
```

Use `this.setState()` instead. If state contains a nested object, create a new nested object when changing it. A class field with an arrow function, such as `reserveSeat` above, keeps the class instance as `this` when used as an event callback. Older components may bind regular methods in their constructor instead.

---

## Understand the three lifecycle moments

A component's lifecycle describes when React adds it to the screen, updates it, and removes it. The common class methods are:

| Moment | Method | Practical use |
| --- | --- | --- |
| After it is added | `componentDidMount()` | Start a subscription, timer, or other external connection. |
| After props or state change | `componentDidUpdate(previousProps, previousState)` | Respond to a specific change after comparing old and current values. |
| Before it is removed | `componentWillUnmount()` | Stop timers, unsubscribe, or release resources started by the component. |

The constructor is not a place for subscriptions or other side effects. Initialize state there only if the class needs a constructor, and call `super(props)` before using `this`. With class fields, many components do not need a constructor at all.

Lifecycle methods have separate jobs. `render()` calculates the UI. `componentDidMount()` and `componentDidUpdate()` run after React commits the UI. `componentWillUnmount()` is the cleanup point before the component disappears.

---

## Build a timer that follows its component

Create `src/App.jsx` in a React project and use the complete example below. The class starts one interval after mounting, resets the count when its session name changes, and clears the interval when removed. The function component is the parent that changes the name and shows or hides the class component.

```jsx
import { Component, useState } from 'react';

class SessionClock extends Component {
  state = { seconds: 0 };
  intervalId = null;

  componentDidMount() {
    this.intervalId = window.setInterval(() => {
      this.setState((previousState) => ({
        seconds: previousState.seconds + 1,
      }));
    }, 1000);
  }

  componentDidUpdate(previousProps) {
    if (previousProps.sessionName !== this.props.sessionName) {
      this.setState({ seconds: 0 });
    }
  }

  componentWillUnmount() {
    window.clearInterval(this.intervalId);
  }

  render() {
    return (
      <section>
        <h2>{this.props.sessionName}</h2>
        <p>Time in this session: {this.state.seconds} seconds</p>
      </section>
    );
  }
}

function App() {
  const [sessionName, setSessionName] = useState('Planning');
  const [isVisible, setIsVisible] = useState(true);

  function changeSession() {
    setSessionName((currentName) =>
      currentName === 'Planning' ? 'Review' : 'Planning'
    );
  }

  return (
    <main>
      <h1>Workshop session timer</h1>
      <button type="button" onClick={changeSession}>
        Change session
      </button>
      <button
        type="button"
        onClick={() => setIsVisible((visible) => !visible)}
      >
        {isVisible ? 'Stop timer' : 'Start timer'}
      </button>

      {isVisible ? (
        <SessionClock sessionName={sessionName} />
      ) : (
        <p>The timer is stopped because its component is not on screen.</p>
      )}
    </main>
  );
}

export default App;
```

When the page opens, `SessionClock` mounts and starts an interval. Each tick uses the previous state to add one second, which requests a render with the new count. When you choose **Change session**, the parent passes a different `sessionName`. The class compares that new prop with `previousProps` and resets the count.

When you choose **Stop timer**, the parent removes `SessionClock` from the rendered tree. React calls `componentWillUnmount()`, which clears the interval. Choosing **Start timer** creates a new instance and starts a fresh timer. A variable such as `intervalId` belongs on the class instance, not in state, because it is needed for cleanup but does not affect the displayed UI.

The `if` in `componentDidUpdate()` is essential. Calling `setState()` there causes another update. The prop comparison makes that second update stop at the condition instead of resetting state forever. Do not call `setState()` unconditionally in `componentDidUpdate()`.

---

## Keep setup and cleanup together

If a class starts work after mounting, plan its cleanup at the same time:

- A timer started with `setInterval()` needs `clearInterval()`.
- A DOM event listener added with `addEventListener()` needs `removeEventListener()` using the same function.
- A subscription needs its matching unsubscribe or disconnect operation.
- A request that supports cancellation should be cancelled or ignored when the component is removed or its request inputs change.

Development Strict Mode can mount, clean up, and mount a component again to reveal missing cleanup. This is a development check, not a reason to add flags that hide the problem. A correct setup and cleanup pair can safely run more than once.

If an external connection depends on a prop, compare that prop in `componentDidUpdate()`. When it changes, close the old connection and set up the new one. Also close the active connection in `componentWillUnmount()`. Only make a request or call `setState()` after a comparison confirms that something relevant changed.

---

## Class components and function components

| Class component | Function component |
| --- | --- |
| Extends `Component` and returns UI from `render()`. | Is a JavaScript function that returns JSX. |
| Reads values through `this.props` and `this.state`. | Receives props as parameters and stores state with Hooks. |
| Uses lifecycle methods for external synchronization and cleanup. | Usually uses an Effect for external synchronization and cleanup. |
| Can implement a React error boundary. | A function cannot itself implement an error boundary with Hooks. |

For a new component, use the function form and the Hooks taught in the course. When maintaining an existing class, small focused changes are often easier to review than rewriting the component first. A class error boundary is still a useful special case: it can show a fallback UI when a descendant throws during rendering. You may encounter `static getDerivedStateFromError()` and `componentDidCatch()` in one.

---

## Lifecycle patterns to treat carefully

- `componentDidUpdate()` does not run after the first render. Use `componentDidMount()` for work that begins after the initial mount.
- Compare `previousProps` or `previousState` before doing work in `componentDidUpdate()`. Without a guard, state changes can cause an update loop.
- Avoid setting state just to copy props into state. Usually render from the prop directly. Duplicated values can get out of sync.
- Avoid `forceUpdate()`. React should normally render in response to changed props or state.
- Treat `UNSAFE_componentWillMount()`, `UNSAFE_componentWillReceiveProps()`, and `UNSAFE_componentWillUpdate()` as legacy APIs to recognize, not patterns to copy into new code.
- `getDerivedStateFromProps()` is an uncommon advanced method. Do not use it as a routine way to mirror props into state.
- Do not start timers, subscriptions, or requests in `render()` or the constructor.

---

## Practice

Use the timer example and make these changes:

1. Add a third session name and make the **Change session** button cycle through all three names. The timer should reset each time the name changes.
2. Add a pause button. Store whether the timer is running in the class state, and make the interval behavior respond to that state without creating duplicate intervals.
3. Hide and show the clock several times. Confirm that one second is added once per second after every restart, not once for every earlier mount.

**Check your result:** The displayed session name changes, its counter resets to zero, and hiding the component stops its timer. Showing it again starts one new timer. No timer should continue after the component is removed.

---

## Quick self-check

1. Which method must a class component define to return its UI?
2. When does `componentDidMount()` run?
3. Why does the timer example store `intervalId` as an instance field instead of state?
4. Why must a `componentDidUpdate()` state change be guarded by a comparison?
5. What should `componentWillUnmount()` do when a component started a timer?
6. Which component style should you normally choose for new React code?

**Answers:** A class component defines `render()`. `componentDidMount()` runs after React adds it to the screen. The interval identifier is needed for cleanup but does not change the UI. A comparison prevents an update loop. `componentWillUnmount()` clears the timer. Use a function component with Hooks for new code.

---

## Summary

- Class components extend React's `Component`, read props and state from `this`, and return UI from `render()`.
- `setState()` requests an update; use its updater form when the next value depends on the previous state.
- `componentDidMount()` starts work after mounting, `componentDidUpdate()` responds to guarded changes, and `componentWillUnmount()` cleans up.
- Keep side effects out of `render()` and pair every timer, subscription, or listener with cleanup.
- Class components remain useful to recognize and maintain, while function components are the default for new work.

You can now trace the lifecycle of an existing class component and safely maintain its external work without adding the class pattern to new features by default.

<hr>

<a href="020-react-components.md"><img align="left" src="nav/previous-react-class-components.svg" alt="&#8592; Previous: React components"></a>
<a href="022-passing-props-to-react-components.md"><img align="right" src="nav/next-react-props.svg" alt="Next: Passing props to React components &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
