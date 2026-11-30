# 006 - State and Immutable Updates

> **Level:** Beginner - **Section:** State and browser interaction - **Prerequisites:** Chapters 001-005 and basic JavaScript objects and arrays
>
> **Goal:** Store values that change in a React component, update them safely, and render the interface from the latest state.

## What you will learn

- When a value belongs in React state and how to create it with useState.
- Why state behaves like a snapshot and updates are not immediate assignments.
- How to update objects and arrays without mutating them.
- When to use an updater function based on the previous state.
- How to derive display values instead of storing duplicates.
- How to avoid the state patterns that cause stale UI and hard-to-find bugs.

---

## 1. Use state for values that change the screen

A regular variable is recreated when a component renders, and changing it does not tell React to render again. Use the useState Hook for a value that must survive renders and whose change should update the interface:

~~~jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  function handleIncrement() {
    setCount(count + 1);
  }

  return (
    <section>
      <p>Count: {count}</p>
      <button type="button" onClick={handleIncrement}>
        Add one
      </button>
    </section>
  );
}
~~~

The Hook returns the current value for this render and a setter. Calling the setter asks React to render the component again with the new value. Do not assign to the state variable directly. Use state for values that affect the UI, such as input values, selected tabs, open panels, and items in a list.

Call Hooks at the top level of a component, in the same order on every render. Do not call useState inside a condition, loop, event handler, or nested function. Chapter 009 explains custom Hooks and other Hook rules.

---

## 2. State is a snapshot for each render

Every render receives its own state values and creates handlers that read those values. Calling a setter does not change the state variable in the currently running handler; it requests a future render:

~~~jsx
function handleIncrement() {
  setCount(count + 1);
  console.log(count); // The value from this render, before the next render.
}
~~~

Avoid code that expects the variable to change immediately after the setter. React processes the update and then calls the component again. The next render and its event handlers receive the updated value.

When several updates depend on the previous value, pass an updater function:

~~~jsx
function handleAddThree() {
  setCount((currentCount) => currentCount + 1);
  setCount((currentCount) => currentCount + 1);
  setCount((currentCount) => currentCount + 1);
}
~~~

Each updater receives the pending value from the previous update, so this adds three. If you call **setCount(count + 1)** three times in one handler, all three expressions use the same snapshot and request the same next value. Use a direct value for a replacement you already know; use an updater when the next value depends on the previous one.

Updater functions must be pure: calculate and return the next value without changing the current value or causing side effects. Do not send a request, generate a random ID, or change another variable inside an updater. Perform actions in the event handler and pass the resulting value into the updater if needed.

---

## 3. Choose state that is small and has one source of truth

Before storing a value, ask whether it changes over time and whether the UI needs to update when it changes. Props, constants, and calculations do not need state when they already provide the value.

Do not store a value that can be calculated from existing props or state. Derive it during render:

~~~jsx
function TaskSummary({ tasks }) {
  const completedCount = tasks.filter((task) => task.completed).length;
  const remainingCount = tasks.length - completedCount;

  return <p>{remainingCount} tasks remaining</p>;
}
~~~

If completedCount or remainingCount were also stored in state, every task update would need to keep several values synchronized. Calculating them from tasks keeps one source of truth.

Use separate state variables for independent values. Group values into an object when they describe one entity and are normally updated together, such as a profile. Avoid one giant state object for unrelated UI details. If multiple components need to coordinate around a changing value, put it in their closest common owner; chapter 007 covers that pattern.

The initial argument to useState is used to create the initial state. It does not keep syncing the state to a prop on later renders. If a value should always follow a prop, render from the prop. If it should become editable local data, initialize state intentionally and define how later changes are handled.

For an expensive initial calculation, pass an initializer function:

~~~jsx
import { useState } from "react";

const initialItemsJson = '[{"id":"read-1","title":"Read the React guide"}]';

function createInitialItems() {
  return JSON.parse(initialItemsJson);
}

function ItemManager() {
  const [items, setItems] = useState(createInitialItems);
  // ...
}
~~~

Passing the function lets React call it to initialize the state. Writing **useState(createInitialItems())** calls the function during every render even though React only uses the result as the initial value. Keep an initializer pure and use this pattern only when the initial calculation is actually expensive.

---

## 4. Replace an object instead of mutating it

Objects in state should be treated as read-only. Make a new object that copies the existing fields and overrides the field that changed:

~~~jsx
import { useState } from "react";

function ProfileEditor() {
  const [profile, setProfile] = useState({
    name: "Asha",
    city: "Bengaluru",
  });

  function handleCityChange(event) {
    const nextCity = event.currentTarget.value;
    setProfile((currentProfile) => ({
      ...currentProfile,
      city: nextCity,
    }));
  }

  return (
    <label>
      City
      <input value={profile.city} onChange={handleCityChange} />
    </label>
  );
}
~~~

The spread copies the existing top-level fields, then the later city property replaces the old city. A state setter replaces the whole state value; it does not automatically merge object fields. Without the spread, setting only city would discard name.

Do not mutate and then pass the same object back:

~~~jsx
// Avoid: this changes the existing object.
profile.city = "Mysuru";
setProfile(profile);
~~~

Mutation changes an existing value instead of creating the next value. It can make updates hard to detect, share changes unexpectedly, and leave React without a new reference to render. Build a new object with object spread or an explicit copy.

---

## 5. Copy each level when updating nested data

Object spread is shallow. Copying the outer object does not copy objects nested inside it. If you copy only the outer profile and then mutate **currentProfile.address.city**, you still change the nested object shared with the previous state. Copy each object along the path to the changed field. For example:

~~~jsx
import { useState } from "react";

function AddressEditor() {
  const [profile, setProfile] = useState({
    name: "Asha",
    address: {
      city: "Bengaluru",
      postalCode: "560001",
    },
  });

  function handleAddressChange(nextCity) {
    setProfile((currentProfile) => ({
      ...currentProfile,
      address: {
        ...currentProfile.address,
        city: nextCity,
      },
    }));
  }

  return (
    <label>
      City
      <input
        value={profile.address.city}
        onChange={(event) => handleAddressChange(event.currentTarget.value)}
      />
    </label>
  );
}
~~~

For deeply nested data, repeated copying can become hard to follow. Keep state shaped around the UI's needs, split independent data into focused state variables, or use a reducer when related transitions need a central description. Chapter 007 covers reducers and broader state ownership. A library such as Immer can help with complex immutable updates, but understand the plain object and array update first.

---

## 6. Update arrays by creating a new array

Array methods such as push, pop, splice, sort, and reverse change the existing array. Do not use them to mutate an array stored in state. Use methods that return a new array or copy before sorting:

| Goal | Immutable pattern |
| --- | --- |
| Add an item | **setItems((current) => [...current, newItem])** |
| Remove matching items | **setItems((current) => current.filter((item) => item.id !== id))** |
| Update matching items | **setItems((current) => current.map(...))** |
| Sort a copy | **[...items].sort(compareItems)** |
| Replace the whole collection | **setItems(nextItems)** |

For example, update one item while preserving the others:

~~~jsx
function handleToggle(taskId) {
  setTasks((currentTasks) =>
    currentTasks.map((task) =>
      task.id === taskId
        ? { ...task, completed: !task.completed }
        : task,
    ),
  );
}
~~~

The map returns a new array. The changed task is a new object, and the other task objects are reused because they were not changed. For a removal, filter out the matching ID:

~~~jsx
function handleRemove(taskId) {
  setTasks((currentTasks) =>
    currentTasks.filter((task) => task.id !== taskId),
  );
}
~~~

For an addition, create the new item in the event handler, then append it with a functional update:

~~~jsx
function handleAdd(title) {
  const newTask = {
    id: crypto.randomUUID(),
    title,
    completed: false,
  };

  setTasks((currentTasks) => [...currentTasks, newTask]);
}
~~~

Generate the ID when creating the item, not during rendering or inside the updater. If the target browsers or environment do not provide crypto.randomUUID, use the ID generator already supported by the project.

---

## 7. Keep arrays and objects from changing behind React's back

A new outer array is not enough if you then mutate one of its existing objects. Copy the changed item as well. For example, this is unsafe even though it creates a new array:

~~~jsx
const nextTasks = [...tasks];
nextTasks[0].completed = true; // Mutates an object from tasks.
setTasks(nextTasks);
~~~

Use map and object spread to copy the array and the changed object:

~~~jsx
setTasks((currentTasks) =>
  currentTasks.map((task) =>
    task.id === taskId ? { ...task, completed: true } : task,
  ),
);
~~~

Treat state values as immutable from the point of view of your component. The practical rule is: make a new object or array for every changed level, leave unchanged values alone, then pass the new top-level value to the setter.

---

## 8. Keep state updates in the event that causes them

Use the event handler to decide what action occurred, then update state from that handler. Use an updater function when the next value is based on the previous one:

~~~jsx
function handleAddOne() {
  setCount((currentCount) => currentCount + 1);
}

function handleReset() {
  setCount(0);
}
~~~

Do not set derived state during render to force another render. Calculate derived values directly from current props and state. Do not call a setter unconditionally while rendering; it can create a render loop. Use an Effect only when synchronizing with an external system, such as a browser API or network subscription. Chapter 009 explains Effects.

---

## 9. Common mistakes and their fixes

| Mistake | Better approach |
| --- | --- |
| Changing a local variable and expecting the UI to update | Use state for a changing value that should render. |
| Assigning directly to a state variable | Call its setter with the next value. |
| Expecting the state variable to change immediately after a setter | Remember that the handler sees its render's snapshot. |
| Repeating a direct update that depends on the same old state | Use an updater function that receives the pending value. |
| Mutating an object and setting it again | Create a new object with the changed fields. |
| Assuming object state automatically merges | Copy the existing fields and return the complete next object. |
| Copying only the outer object before changing a nested object | Copy every object along the path to the changed field. |
| Using push or splice on a state array | Use spread, filter, or map to create the next array. |
| Sorting a state array in place | Copy it first, then sort the copy. |
| Storing values that can be calculated from other state | Derive them during render to avoid synchronization bugs. |
| Generating IDs inside render or an updater function | Generate the ID when the user creates the item. |
| Calling a state setter unconditionally during render | Update state in response to an event or a justified Effect. |

---

## 10. Practice: build a reading list

Create a reading list with items that have an ID, title, and read flag. Use state for the collection and implement handlers to:

1. Add a new item without mutating the current array.
2. Mark one item read or unread by copying that item.
3. Remove one item by filtering on its ID.
4. Show the total number of items and the number still unread by deriving both counts from the array.
5. Confirm that adding one item does not change the values captured by the current render's handlers until React renders again.

Render the list with the stable item ID as the key, following chapter 003. Keep update functions pure and create new IDs in the add handler.

---

## Questions beginners often ask

### Why does changing a variable not update React?

React renders from props and state. A regular local variable is recreated on the next render, and assigning to it does not request a render. State persists across renders and its setter requests an update.

### Why does logging state right after a setter show the old value?

The handler is still using the snapshot from the render that created it. A setter queues a future render; it does not rewrite that handler's local value.

### When should I use an updater function?

Use one when the next value depends on the previous state, especially when multiple updates may be queued. For a known replacement, passing the value directly is fine.

### Does object spread copy nested objects too?

No. Spread copies one level. Copy every nested object or array that you change.

### Does useState update an object by merging its fields?

No. The next object replaces the previous object. Use spread or another explicit copy to preserve the fields you want to keep.

### If I initialize state from a prop, will it follow that prop forever?

No. The initial value is used when that component's state is first created. If the display should always reflect the current prop, use the prop directly instead of duplicating it into state.

---

## Key points

- State persists between renders, and its setter requests a render with a new snapshot.
- Use updater functions when a next value depends on the previous value.
- Treat arrays and objects in state as immutable and copy every changed level.
- State setters replace objects; they do not merge fields for you.
- Derive values that can be calculated from existing state instead of storing duplicates.
- Keep state update functions pure and put user-triggered work in event handlers.

## Related chapters

- Previous: [005 - Forms, Validation, and File Uploads](005-forms-and-validation.md)
- Next: [007 - Sharing State, Reducers, and Context](007-sharing-state-reducers-and-context.md)
- Related: [003 - Conditional Rendering, Lists, and Keys](003-conditional-rendering-lists-and-keys.md)
- Related: [009 - Effects and Custom Hooks](009-effects-and-custom-hooks.md)

## Official references

- [State: A Component's Memory](https://react.dev/learn/state-a-components-memory)
- [State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [Updating Objects in State](https://react.dev/learn/updating-objects-in-state)
- [Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)
