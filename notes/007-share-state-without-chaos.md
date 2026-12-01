# 007 - Share State Without Chaos

**Level:** Beginner<br>
**Course section:** Core foundations<br>
**Prerequisites:** JavaScript functions, objects, arrays, JSX, and basic `useState`<br>
**Core idea:** Keep each piece of state in the smallest part of the UI that needs it. Move shared state to the right owner, organize complicated updates with a reducer, and use Context only when many distant components need the same value.

This chapter is self-contained. It starts with state ownership, then builds a workshop planner that coordinates a selected session and its registrations. You will see how props, `useReducer`, and Context solve different problems and how to choose the simplest combination.

The examples use JavaScript and modern function components. They do not use TypeScript or an external state library.

---

## What you will learn

By the end of this chapter, you should be able to:

- Choose which component should own a value.
- Share state between siblings by lifting it to their closest common parent.
- Pass information down and event handlers up through props.
- Use a reducer when related state changes need clear, coordinated rules.
- Use Context to provide a value to distant components in one part of the tree.
- Combine a reducer and Context without turning every value into global state.
- Recognize when a library or server-data tool is useful.

---

## Start a standalone practice app

If you already have a React app, use it. Otherwise, create one with Vite:

```bash
npm create vite@latest openbench-workshop-planner -- --template react
cd openbench-workshop-planner
npm install
npm run dev
```

Open the local address printed by Vite. Replace `src/App.jsx` with the workshop planner example in this chapter. Vite's `src/main.jsx` already mounts the app.

The examples use familiar ideas from the previous chapters: a component returns JSX, props carry values to children, and a state setter requests a render. A form input also keeps a small local draft. The examples explain the new state-sharing ideas as they appear.

---

## Start with the owner of a value

Every piece of state should have one clear owner: the component that holds the current value and decides how it changes. This is sometimes called the single source of truth.

It does not mean that all state belongs in one top-level component. Keep state near the components that use it:

| Situation | A good starting point |
| --- | --- |
| One input or disclosure uses a value | Keep it in that component. |
| Two siblings need the same changing value | Keep it in their closest common parent. |
| Many distant components need the same value | Consider Context at the nearest useful common ancestor. |
| Several related actions update one complex state shape | Consider a reducer. |
| Data comes from a server and needs caching or refetching | Consider a server-data tool or framework feature. |

The first three rows are about where information can be read. A reducer is about how update rules are organized. These are separate choices: you can lift state without a reducer, use a reducer in one component, or combine a reducer with Context.

---

## Share sibling state by lifting it up

Suppose a page has a session picker and a session detail panel. Choosing a session in the picker should update the detail panel. If each child stores its own selected session, the two parts can disagree.

Move the selected ID into their closest common parent:

```jsx
import { useState } from 'react';

const sessions = [
  { id: 'state-basics', title: 'State that fits the screen' },
  { id: 'forms', title: 'Build forms that behave well' },
  { id: 'testing', title: 'Test the user journey' },
];

export default function SessionPage() {
  const [selectedId, setSelectedId] = useState('state-basics');
  const selectedSession =
    sessions.find((session) => session.id === selectedId) ?? sessions[0];

  return (
    <main>
      <h1>Choose a workshop</h1>
      <SessionPicker
        sessions={sessions}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      <SessionDetails session={selectedSession} />
    </main>
  );
}

function SessionPicker({ sessions, selectedId, onSelect }) {
  return (
    <div role="group" aria-label="Workshop sessions">
      {sessions.map((session) => (
        <button
          key={session.id}
          type="button"
          aria-pressed={selectedId === session.id}
          onClick={() => onSelect(session.id)}
        >
          {session.title}
        </button>
      ))}
    </div>
  );
}

function SessionDetails({ session }) {
  return (
    <section>
      <h2>{session.title}</h2>
      <p>This panel always describes the session selected above.</p>
    </section>
  );
}
```

`SessionPage` owns `selectedId`. It passes the value down to the picker and the selected session down to the detail panel. The picker does not own a second copy of the selection. Its callback tells the parent what the person chose.

This is lifting state up:

1. Find the closest common parent of the components that need to coordinate.
2. Move the shared state to that parent.
3. Pass the current value to children as props.
4. Pass event handlers or callbacks to children that can change it.

In the example, `selectedId` is the source of truth. `selectedSession` is derived from the session list, so it does not need its own state variable.

### Controlled and uncontrolled child components

A child is controlled for a particular behavior when its parent supplies the value that determines that behavior. `SessionPicker` is controlled because its active button comes from `selectedId`.

A child is uncontrolled for a behavior when it manages that state internally. A small password visibility toggle used nowhere else could own its own `isVisible` state.

A component can be controlled for one value and uncontrolled for another. The terms describe where a particular piece of state lives, not a permanent category for the whole component.

Use controlled children when the parent needs to coordinate behavior or make a decision. Use local child state when the detail is private to that component and does not need to affect the rest of the screen.

---

## Keep props when they make data flow clear

Props are the normal way to pass values from a parent to a child. Passing a value through a few components is often clear and useful:

```jsx
<SessionCard
  session={session}
  isSelected={session.id === selectedId}
  onSelect={() => setSelectedId(session.id)}
/>
```

Passing props also makes a component's needs visible. A reviewer can see what data it receives and what callback it can invoke.

Prop drilling describes a value being passed through components that do not use it, only so a deeper component can receive it. A few layers are not automatically a problem. Consider these choices before adding Context:

- Keep passing props if it makes dependencies explicit and the path is short.
- Extract a component boundary so the component that owns the data can render the component that needs it.
- Pass JSX as `children` through layout components that do not need to inspect the data.
- Use Context if many components far apart in the same subtree need the same value.

For example, a layout can accept content instead of receiving data solely to pass it onward:

```jsx
function PageLayout({ children }) {
  return <main className="page-layout">{children}</main>;
}

function Page() {
  return (
    <PageLayout>
      <SessionList sessions={sessions} />
    </PageLayout>
  );
}
```

`PageLayout` does not need to know what sessions are. It just decides where its children appear.

---

## Use `useReducer` for coordinated update rules

`useState` works well when the next value can be set with a short, clear event handler. As related update rules spread across many handlers, it may become difficult to see every way the state can change.

`useReducer` moves those rules into one pure function. A reducer receives:

1. The current state.
2. An action describing what happened.

It returns the next state. The component calls `dispatch(action)` to request that transition.

```jsx
const [state, dispatch] = useReducer(reducer, initialState);
```

An action is usually an object with a descriptive `type` and any data needed for the update:

```jsx
dispatch({
  type: 'registration/added',
  registration: newRegistration,
});
```

The event handler describes what happened. The reducer decides how the state changes.

### Define the planner's state and reducer

The planner will remember the selected session and registrations. A registration belongs to one session:

```jsx
const sessions = [
  { id: 'state-basics', title: 'State that fits the screen' },
  { id: 'forms', title: 'Build forms that behave well' },
  { id: 'testing', title: 'Test the user journey' },
];

const initialPlannerState = {
  selectedSessionId: 'state-basics',
  registrations: [
    {
      id: 'rsvp-1',
      sessionId: 'state-basics',
      name: 'Mina',
    },
    {
      id: 'rsvp-2',
      sessionId: 'forms',
      name: 'Jon',
    },
  ],
};

function plannerReducer(state, action) {
  switch (action.type) {
    case 'session/selected':
      return {
        ...state,
        selectedSessionId: action.sessionId,
      };

    case 'registration/added':
      return {
        ...state,
        registrations: [...state.registrations, action.registration],
      };

    case 'registration/removed':
      return {
        ...state,
        registrations: state.registrations.filter(
          (registration) => registration.id !== action.registrationId,
        ),
      };

    case 'planner/reset':
      return initialPlannerState;

    default:
      throw new Error(`Unknown planner action: ${action.type}`);
  }
}
```

Each reducer branch returns a new state object. The add action creates a new registrations array, and the remove action returns a filtered array. The existing state is never changed in place.

The action names describe events in the past tense: a session was selected, a registration was added, a registration was removed. This makes logs and code review easier to understand.

Returning `initialPlannerState` for reset is safe here because this reducer never mutates that object. If your state contains data that might be modified outside the reducer, create a fresh initial value with a pure initializer function.

### Dispatch actions from the component

Here is the complete `src/App.jsx` for the planner:

```jsx
import { useReducer, useState } from 'react';

const sessions = [
  { id: 'state-basics', title: 'State that fits the screen' },
  { id: 'forms', title: 'Build forms that behave well' },
  { id: 'testing', title: 'Test the user journey' },
];

const initialPlannerState = {
  selectedSessionId: 'state-basics',
  registrations: [
    { id: 'rsvp-1', sessionId: 'state-basics', name: 'Mina' },
    { id: 'rsvp-2', sessionId: 'forms', name: 'Jon' },
  ],
};

function plannerReducer(state, action) {
  switch (action.type) {
    case 'session/selected':
      return {
        ...state,
        selectedSessionId: action.sessionId,
      };

    case 'registration/added':
      return {
        ...state,
        registrations: [...state.registrations, action.registration],
      };

    case 'registration/removed':
      return {
        ...state,
        registrations: state.registrations.filter(
          (registration) => registration.id !== action.registrationId,
        ),
      };

    case 'planner/reset':
      return initialPlannerState;

    default:
      throw new Error(`Unknown planner action: ${action.type}`);
  }
}

export default function App() {
  const [state, dispatch] = useReducer(
    plannerReducer,
    initialPlannerState,
  );
  const [nameDraft, setNameDraft] = useState('');

  const selectedSession =
    sessions.find(
      (session) => session.id === state.selectedSessionId,
    ) ?? sessions[0];

  const registrations = state.registrations.filter(
    (registration) => registration.sessionId === selectedSession.id,
  );

  function handleAddRegistration(event) {
    event.preventDefault();
    const name = nameDraft.trim();

    if (!name) {
      return;
    }

    dispatch({
      type: 'registration/added',
      registration: {
        id: crypto.randomUUID(),
        sessionId: selectedSession.id,
        name,
      },
    });

    setNameDraft('');
  }

  return (
    <main>
      <header>
        <p>OpenBench / Community workshops</p>
        <h1>Workshop planner</h1>
        <p>Choose a session and manage its attendee list.</p>
      </header>

      <section aria-labelledby="sessions-heading">
        <h2 id="sessions-heading">Sessions</h2>
        <div role="group" aria-label="Choose a workshop session">
          {sessions.map((session) => (
            <button
              key={session.id}
              type="button"
              aria-pressed={session.id === selectedSession.id}
              onClick={() =>
                dispatch({
                  type: 'session/selected',
                  sessionId: session.id,
                })
              }
            >
              {session.title}
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="selected-session-heading">
        <h2 id="selected-session-heading">{selectedSession.title}</h2>
        <p>
          {registrations.length}{' '}
          {registrations.length === 1 ? 'person is' : 'people are'} registered.
        </p>

        <form onSubmit={handleAddRegistration}>
          <label htmlFor="attendee-name">Attendee name</label>
          <input
            id="attendee-name"
            name="name"
            value={nameDraft}
            onChange={(event) => setNameDraft(event.target.value)}
            required
          />
          <button type="submit" disabled={!nameDraft.trim()}>
            Add registration
          </button>
        </form>

        {registrations.length === 0 ? (
          <p>No one has registered for this session yet.</p>
        ) : (
          <ul>
            {registrations.map((registration) => (
              <li key={registration.id}>
                {registration.name}{' '}
                <button
                  type="button"
                  aria-label={`Remove ${registration.name}`}
                  onClick={() =>
                    dispatch({
                      type: 'registration/removed',
                      registrationId: registration.id,
                    })
                  }
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        onClick={() => dispatch({ type: 'planner/reset' })}
      >
        Reset sample planner
      </button>
    </main>
  );
}
```

Try switching sessions, adding a name, removing a registration, and resetting the planner. The `nameDraft` is local to the form because only that form needs its current text. The selected session and registrations are handled by the reducer because they form one coordinated planner state.

The session list and filtered registration list are calculated from the current state. They are not separately stored. The ID is created in the event handler, not in the reducer, so the reducer stays a predictable calculation. `crypto.randomUUID()` is available in current browsers on secure pages, including `localhost`; a real saved registration should use an ID from the server or database.

### Reducers must stay pure

A reducer must return the same result when given the same state and action. It must not:

- Change an object or array from the existing state.
- Make a network request.
- Start a timer.
- Generate a random ID.
- Read or write the DOM.
- Call a React state setter.

Those tasks belong in event handlers, Effects, or a server-data layer as appropriate. The reducer only describes the next state.

React may call reducers more than once in development Strict Mode to find accidental mutations or other side effects. Pure reducers remain correct under this check.

### When a reducer helps

Use `useReducer` when:

- Several handlers update the same related state.
- One user action needs to change multiple fields together.
- Update rules are becoming hard to find among event handlers.
- You want to inspect or test state transitions as pure functions.

Keep `useState` when updates are small and straightforward. A reducer adds action types and a switch statement, so it is not automatically better for one boolean or one text field. Both Hooks can be used in the same component.

---

## Use Context when props are crossing too many layers

Context lets a component provide a value to any descendant that asks for it. Intermediate components do not need to receive and forward that value.

For example, a current color theme may be needed by a header, a toolbar, and a preview nested under different layout components. Passing it through every component that sits between those parts can become repetitive. A theme context can provide it once to that subtree.

Context does not store state by itself. A provider can provide a constant, a prop, or a state value. If the value changes, it must be connected to state or another changing source.

### Create a context and a small custom Hook

Create `src/ThemeContext.jsx`:

```jsx
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');

  function toggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light',
    );
  }

  const value = { theme, toggleTheme };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error('useTheme must be used inside ThemeProvider.');
  }

  return context;
}
```

Wrap the part of the app that needs the theme in `src/App.jsx`:

```jsx
import { ThemeProvider, useTheme } from './ThemeContext.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <main>
        <h1>Workshop settings</h1>
        <ThemeButton />
        <ThemePreview />
      </main>
    </ThemeProvider>
  );
}

function ThemeButton() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button type="button" onClick={toggleTheme}>
      Use {theme === 'light' ? 'dark' : 'light'} appearance
    </button>
  );
}

function ThemePreview() {
  const { theme } = useTheme();

  return (
    <section data-theme={theme}>
      <h2>Preview</h2>
      <p>This distant child reads the current theme directly.</p>
    </section>
  );
}
```

`ThemeButton` and `ThemePreview` can read the nearest `ThemeContext` without receiving `theme` through their parents. Only descendants of `ThemeProvider` can read this value. If a component uses `useTheme` outside the provider, the custom Hook gives a clear error.

The custom Hook is optional, but it gives the context a friendly name and centralizes the missing-provider check. It also keeps components from needing to import the context object directly.

### Context follows the nearest provider

If a component has more than one provider of the same context above it, React uses the closest one. A nested provider can therefore give one subtree a different value without changing the rest of the app.

Context is scoped to a provider tree. It is not a process-wide global variable. Two separate `ThemeProvider` instances can hold independent theme state.

### Context updates its consumers

When a provider receives a different `value`, components reading that context are rendered again with the new value. In the example, changing `theme` changes the `value` object, so components calling `useTheme` receive the updated theme.

This is expected for shared state. If an app has very large parts of the tree subscribing to unrelated values, divide the state by purpose or frequency. Do not add memoization by default; first keep the provider scope sensible and measure a real performance concern.

For React 18 compatibility, use the `.Provider` form shown above. React 19 also allows the context object itself to be written as a provider.

---

## Combine a reducer with Context when both problems exist

Remember the distinction:

- A reducer organizes how a state value changes.
- Context makes a value available deep in a subtree.

If many distant descendants need both the planner state and the ability to dispatch actions, a provider can combine them. The reducer and initial state from the planner example can be reused.

To keep the example modules clear, move `initialPlannerState` and `plannerReducer` out of `App.jsx` into `src/plannerState.js`, and export both there. Then create `src/PlannerContext.jsx`:

```jsx
import { createContext, useContext, useReducer } from 'react';
import { initialPlannerState, plannerReducer } from './plannerState.js';

const PlannerStateContext = createContext(null);
const PlannerDispatchContext = createContext(null);

export function PlannerProvider({ children }) {
  const [state, dispatch] = useReducer(
    plannerReducer,
    initialPlannerState,
  );

  return (
    <PlannerStateContext.Provider value={state}>
      <PlannerDispatchContext.Provider value={dispatch}>
        {children}
      </PlannerDispatchContext.Provider>
    </PlannerStateContext.Provider>
  );
}

export function usePlannerState() {
  const state = useContext(PlannerStateContext);

  if (state === null) {
    throw new Error('usePlannerState must be used inside PlannerProvider.');
  }

  return state;
}

export function usePlannerDispatch() {
  const dispatch = useContext(PlannerDispatchContext);

  if (dispatch === null) {
    throw new Error('usePlannerDispatch must be used inside PlannerProvider.');
  }

  return dispatch;
}
```

Wrap the relevant screen:

```jsx
<PlannerProvider>
  <PlannerPage />
</PlannerProvider>
```

A nested component can read only the state:

```jsx
function RegistrationCount() {
  const state = usePlannerState();
  const count = state.registrations.length;

  return <p>{count} registrations across all sessions.</p>;
}
```

Another nested component can dispatch an action:

```jsx
function ResetPlannerButton() {
  const dispatch = usePlannerDispatch();

  return (
    <button
      type="button"
      onClick={() => dispatch({ type: 'planner/reset' })}
    >
      Reset planner
    </button>
  );
}
```

The state and dispatch contexts are separate. The reducer's `dispatch` function has a stable identity, so components that subscribe only to dispatch do not need a new context value just because the state changed. Components that read state still update when the state value changes.

For a small screen, keeping the reducer and passing props is often simpler. Add a provider when the shared state really is needed by distant parts of the same subtree.

---

## Choose among props, reducers, and Context

These tools solve different parts of state management:

| Tool | Helps with | Does not automatically solve |
| --- | --- | --- |
| Props and callbacks | Clear parent-to-child data flow and child-to-parent events | Passing a needed value through many unrelated layers |
| Lifting state | Coordinating components with one shared owner | Organizing a large number of update rules |
| `useReducer` | Keeping related transition rules together | Making state available to distant components |
| Context | Providing a value to descendants without forwarding props | Defining good update rules or caching server data |
| External state library | App-specific needs such as complex subscriptions, persistence, or tooling | Replacing good state design or eliminating the need to understand React state |

You can use more than one. A common pattern is a reducer inside a context provider. You can also use a reducer in one component with ordinary props, or use Context for a theme with a single `useState`.

---

## Know when a separate library is useful

Start with React state. Consider another tool when a concrete app need is not handled comfortably by local state, props, reducers, and Context.

Examples:

- A large shared client-side workflow needs specialized subscriptions or debugging tools.
- State must persist across reloads or synchronize across browser tabs.
- Many components need selective access to a shared store with explicit middleware or history.
- The app needs caching, refetching, deduplication, and invalidation for server data.

Server data and local UI state are different jobs. A query or data-fetching library can manage server caching; putting every API response in a global UI store does not automatically provide good caching behavior. Framework loaders may also handle data requirements at a route level.

For a beginner project, adding Redux, Zustand, or another library before you have this need creates more concepts and setup to maintain. Learn the built-in tools first, then choose a library because it solves a specific problem.

---

## Common mistakes

### Putting every state value at the top of the app

This creates long prop paths and causes unrelated parts of the app to depend on state they never use. Keep local state near its users and lift only the pieces that must be shared.

### Keeping duplicate copies in sibling components

If two children each store their own selected session, they can disagree. Move the shared selection to their common parent and pass it down.

### Adding Context just because a prop is passed through two components

Props can make dependencies easier to understand. Use Context when passing a value through many intermediate components becomes repetitive or the same distant value is needed in several places.

### Treating a reducer like an event handler

A reducer must not perform side effects. Generate IDs, prevent default browser behavior, and make requests in event handlers or the appropriate data layer. Dispatch plain action data for the reducer to process.

### Mutating state in the reducer

Do not use `push`, assign to an existing object, or change a nested array. Return a new object and new arrays for the changed paths.

### Making actions vague

An action such as `{ type: 'update' }` does not explain what happened. Prefer descriptive actions such as `{ type: 'registration/removed', registrationId }`.

### Silently accepting misspelled action types

A default reducer branch that throws can reveal a typo during development:

```jsx
default:
  throw new Error(`Unknown action: ${action.type}`);
```

If a reducer intentionally receives actions from a broader protocol, returning the current state for unknown actions may be appropriate. Choose deliberately rather than accidentally hiding mistakes.

### Using one huge Context for every changing value

If unrelated parts of an app share one provider value, a change to any part of that value notifies every consumer of that context. Keep provider scope and context purpose focused.

### Forgetting the provider

`useContext` reads the nearest provider above the calling component. A provider returned by that same component is below the call, so it cannot provide a value to itself:

```jsx
function Incorrect() {
  const value = useContext(SomeContext);

  return (
    <SomeContext.Provider value="inside">
      {value}
    </SomeContext.Provider>
  );
}
```

Put the provider above the component that reads it, or split the provider and consumer into separate components.

---

## Practice

Extend the planner:

1. Add a maximum capacity to each session. Disable adding a registration when the selected session is full.
2. Add a `registration/renamed` reducer action and an edit control for one attendee.
3. Add a session search field. Keep the search text local to the picker if only that picker uses it.
4. Move the registration count into a small child component and pass it as a prop. Then decide whether Context is actually needed.
5. Wrap the planner in a provider and move the reducer state into that provider only if multiple distant components need it.
6. Write a direct call to `plannerReducer` for one add action and check the returned state without rendering React.

For each new piece of data, decide its owner first. For each new action, describe one user event and the exact state transition it should cause.

---

## Quick questions

### How do two sibling components share state?

Their closest common parent owns the state and passes the current value and callbacks to each child.

### When should I use `useReducer` instead of `useState`?

Use a reducer when related update rules are spread across several handlers or one event needs a clear coordinated transition. Keep `useState` for simple independent values.

### Does `useReducer` make state global?

No. It stores state in the component that calls the Hook. A parent can pass its state down, or a Context provider can expose it to descendants.

### Is Context a replacement for props?

No. Props are explicit and often the simplest choice. Context is useful when many distant descendants need the same value and forwarding it through intermediate components becomes cumbersome.

### Should all forms use Context?

No. A draft used only by one form should usually stay in that form. Share a form value only when another component needs to coordinate with it.

### Should server responses go into Context?

Not automatically. Context provides values to components; it does not by itself add request caching, retries, refetching, or invalidation. Choose a server-data tool or framework feature when those behaviors are needed.

---

## Summary

- Give every changing value one clear owner.
- Keep state local until another component needs to coordinate with it.
- Lift shared sibling state to the closest common parent and pass it as props.
- Use `useReducer` to organize related state transitions, not to make state global.
- Use Context to provide values to distant descendants, not to avoid every prop.
- Combine a reducer and Context only when the app needs both organized transitions and deep access.
- Choose an external library when a concrete project need justifies its extra concepts.

The next chapter covers refs for focus, scrolling, and other tasks that need a handle to a DOM element without making that element's value part of the rendered state.

---

## Official references

- [Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
- [`useReducer` reference](https://react.dev/reference/react/useReducer)
- [Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)
- [`useContext` reference](https://react.dev/reference/react/useContext)
- [`createContext` reference](https://react.dev/reference/react/createContext)
