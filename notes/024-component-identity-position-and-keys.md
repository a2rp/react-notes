# 024 - Component Identity, Position, and Keys

> **Level:** Beginner to intermediate - **Stage:** Components and composition - **Prerequisites:** Topics 019-023
>
> **Core idea:** React associates state with a component's identity in the render tree. Component type and position determine which rendered instance continues across updates, while a stable `key` distinguishes siblings and can deliberately reset a subtree when its conceptual identity changes.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain how React associates state with a component in the render tree.
- Distinguish component type, tree position, and key.
- Understand why two instances of the same component have separate state.
- Predict when conditional rendering preserves or resets state.
- Use stable data keys to preserve the right state during list insertion, removal, and reordering.
- Explain why array indexes and generated random keys can attach state to the wrong item or remount everything.
- Use a changed key intentionally to reset a form or other component subtree.
- Recognize that removing a component destroys its local state, even if it returns later with the same key.
- Keep keys unique among siblings and understand that `key` is not passed as a normal prop.
- Diagnose state resets caused by nested component definitions, changing keys, or changing element types.
- Decide when state should be lifted or stored elsewhere so it survives unmounting.

---

## Prerequisites

Read topics 019-023 first. You should understand rendering lists, stable keys, component boundaries, state ownership, and one-way data flow.

Topic 019 introduces keys for collection rendering. This chapter explains the relationship between keys and state lifetime. Topics 037-043 cover state itself, and topic 061 describes React's render and commit process.

---

## Theory notes

### State belongs to an instance in the render tree

It is natural to imagine that a state variable lives inside the function component that declares it. A more useful mental model is that React stores the state and associates it with a particular component instance in the rendered tree.

The same component function can appear multiple times. Each appearance has its own state because each one occupies a separate position:

~~~jsx
import { useState } from "react";

function Counter({ label }) {
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {label}: {count}
    </button>
  );
}

function Scoreboard() {
  return (
    <section>
      <Counter label="Home" />
      <Counter label="Away" />
    </section>
  );
}
~~~

There is one `Counter` function, but `Scoreboard` renders two separate instances. The Home and Away counters do not share a count. Updating one instance does not update the other.

State is not stored in the JSX tag itself. React compares the new tree with the previous tree and decides which component instances continue, which are moved, which are added, and which are removed.

### Identity depends on type and position

At a given place in the tree, React can preserve state when it renders the same component type again. If React renders a different component type at that place, the previous instance is removed and the new one starts with fresh state.

~~~jsx
function ContactArea({ isCompany }) {
  return isCompany ? <CompanyForm /> : <PersonForm />;
}
~~~

`CompanyForm` and `PersonForm` are different component types. Switching between them removes one subtree and creates the other. State owned by the removed form is discarded.

The same rule applies to host element types. Replacing a `<div>` with a `<section>` at a position replaces that element and can reset the state of components nested below that changed branch:

~~~jsx
function ProfileFrame({ compact, children }) {
  return compact
    ? <section className="compact-frame">{children}</section>
    : <div className="wide-frame">{children}</div>;
}
~~~

If `children` contains stateful components, changing the wrapper type changes their path in the tree and may reset their state. Choose structure with state lifetime in mind, not only visual appearance.

### Conditional branches can preserve the same component

Changing a prop does not by itself create a new component identity. If a conditional renders the same component type at the same position, React can preserve its state:

~~~jsx
function Game({ isPaused }) {
  return isPaused
    ? <Counter label="Paused" />
    : <Counter label="Playing" />;
}
~~~

Both branches render `Counter` in the same position. Changing `isPaused` changes the label prop but keeps the counter state. If the product should start a fresh count when the game changes, make that change in identity explicit with a key, or move the relevant state to an owner that handles the transition deliberately.

The visual appearance of a component is not enough to determine identity. Ask what type is rendered at each position, whether that type remains there across updates, and whether an explicit key changes.

### An inserted conditional sibling can shift unkeyed positions

When several children of the same type are rendered without keys, React matches them by their order. Adding or removing a conditional child before them can make a later instance take the earlier instance's state:

~~~jsx
function Scoreboard({ showBonus }) {
  return (
    <section>
      {showBonus && <Counter label="Bonus" />}
      <Counter label="Main" />
    </section>
  );
}
~~~

If `showBonus` changes from `true` to `false`, the Main counter moves into the first child position. Without explicit identities, React may preserve the state previously associated with the Bonus counter at that position and remove the later one. This is surprising because the labels changed, but labels are just props and do not identify an instance.

If these counters should keep independent state, give each one a stable key within that parent:

~~~jsx
function Scoreboard({ showBonus }) {
  return (
    <section>
      {showBonus && <Counter key="bonus" label="Bonus" />}
      <Counter key="main" label="Main" />
    </section>
  );
}
~~~

Now the key identifies which counter is which even when the optional sibling appears or disappears. Use stable keys for meaningful identities; do not use labels that can change or array positions that can shift.

### A key gives siblings an explicit identity

In a collection, each rendered sibling needs a stable key so React can match it with the corresponding item in the previous render:

~~~jsx
function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map(task => (
        <TaskRow key={task.id} task={task} />
      ))}
    </ul>
  );
}
~~~

The key says which task a row represents. When tasks are inserted, removed, filtered, or reordered, React can match a row by its task identity instead of assuming that the row at array position 2 is still the same task as before.

Keys need to be unique among siblings under the same parent. They do not need to be globally unique across the entire application. Two separate lists may both contain a key such as `"task-1"` because each key is interpreted within its own sibling set.

Use the stable identifier that belongs to the data. Do not generate a new key during rendering:

~~~jsx
// Incorrect: a different key on every render makes each row a new instance.
{tasks.map(task => (
  <TaskRow key={Math.random()} task={task} />
))}
~~~

If data has no stable identifier, assign one when the item is created and store it with the item. A key must remain stable for as long as that item represents the same conceptual entity.

### Keys let state follow data when list order changes

Consider rows that keep temporary UI state, such as whether task details are expanded:

~~~jsx
import { useState } from "react";

function TaskRow({ task }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <li>
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {task.title}
      </button>
      {isExpanded && <p>{task.description}</p>}
    </li>
  );
}
~~~

With `key={task.id}`, the expanded state stays with the task when the list is reordered. With `key={index}`, state stays with the array slot instead. After sorting or inserting an item, one task can appear expanded even though the user expanded a different task before.

Indexes are safe only for a list whose items and order are fixed for their entire lifetime and which cannot be inserted, removed, filtered, or reordered. Stable data IDs are usually the safer default because lists often gain these operations later. Topic 019 examines key selection in more detail.

### Keys are local to the parent

A key distinguishes elements among siblings. It does not identify an element globally or make its state move between unrelated parent branches.

~~~jsx
function TwoLists({ primaryTasks, archivedTasks }) {
  return (
    <>
      <ul>
        {primaryTasks.map(task => (
          <TaskRow key={task.id} task={task} />
        ))}
      </ul>
      <ul>
        {archivedTasks.map(task => (
          <TaskRow key={task.id} task={task} />
        ))}
      </ul>
    </>
  );
}
~~~

The same task ID can be used in each list because the lists have separate parents. Moving a task from one list to the other generally removes its instance from one parent and creates an instance under the other parent. Its local component state does not automatically travel with it. Lift state to a common owner or store it with the task data if it must survive that move.

If two siblings accidentally use the same key, React cannot reliably determine which previous child each one represents. Fix duplicate keys at the data source or create a stable, unique sibling identifier. Do not silence the warning by appending the current array index when items can move.

### A key can intentionally reset a subtree

Keys are also useful outside lists. Giving a component a different key tells React that it represents a different instance, even when the component type and JSX position stay the same:

~~~jsx
import { useState } from "react";

function ProfileEditor({ profile }) {
  const [draftName, setDraftName] = useState(profile.name);

  return (
    <label>
      Name
      <input
        value={draftName}
        onChange={event => setDraftName(event.target.value)}
      />
    </label>
  );
}

function ProfilePage({ profile }) {
  return <ProfileEditor key={profile.id} profile={profile} />;
}
~~~

When `profile.id` changes, React removes the old `ProfileEditor` instance and mounts a new one. The draft initializes from the newly selected profile. This can be appropriate when switching entities must discard the old unsaved draft.

Changing a key resets the component and its entire descendant subtree. Local input values, open panels, refs, and Effect lifecycles inside that subtree restart. Only use this behavior when a new key really means a new conceptual instance. If the draft must be saved, preserved per profile, or confirmed before switching, handle that behavior in state owned above the keyed subtree.

### Decide whether to preserve or reset state

State preservation and reset are product decisions. For each transition, ask whether the user expects the previous state to remain:

| Transition | Common choice | Reason |
| --- | --- | --- |
| Reorder the same task rows | Preserve with stable item keys | Each row still represents the same task |
| Switch from one recipient's chat to another | Reset with the recipient ID as key, or keep drafts keyed by recipient | The old draft must not be sent to the wrong recipient |
| Toggle a label on the same counter | Preserve | The same counter remains, only its presentation changes |
| Replace a person form with a company form | Reset or store each form separately | The forms represent different data and state models |
| Filter an item out of the rendered list | Local row state is destroyed | The row unmounts when it is absent |

If state must survive removal, it cannot live only inside a component that disappears. Store it in a component that remains mounted, in the item data, or in an appropriate external store. A stable key helps React match existing siblings; it does not preserve a component that was unmounted in an earlier render.

### Filtering removes instances from the tree

Filtering a collection means some items no longer render. Their component instances unmount and their local state is destroyed:

~~~jsx
function FilteredTaskList({ tasks, query }) {
  const visibleTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ul>
      {visibleTasks.map(task => (
        <TaskRow key={task.id} task={task} />
      ))}
    </ul>
  );
}
~~~

If a task is hidden and then shown again, the same key lets React identify it relative to the current sibling list, but the old row instance is already gone. The row mounts again with initial local state. Keep persistent per-task state in a higher owner if the interface must remember it while the task is filtered out.

### A changing key can cause accidental remounts

The key must identify the conceptual entity, not a property that changes on each keystroke or render:

~~~jsx
function RenameForm({ name }) {
  return <NameInput key={name} initialName={name} />;
}
~~~

If `name` changes on every edit, the key changes on every edit. `NameInput` remounts and resets its local state or focus. A key based on an entity ID is appropriate when switching entities should reset the form; a key based on editable text is usually not.

Do not add a key that changes on every render just to make state refresh. Decide whether the value should be controlled by props, synchronized through the state owner, or reset only when the entity identity changes.

### `key` is a special React value, not a normal prop

React consumes `key` when it reconciles elements. The child cannot read it from its props:

~~~jsx
function TaskRow(props) {
  console.log(props.key); // undefined
  return <li>{props.task.title}</li>;
}

<TaskRow key={task.id} task={task} />
~~~

If the component needs the ID for a label, event, or API call, pass it separately:

~~~jsx
<TaskRow key={task.id} taskId={task.id} task={task} />
~~~

`key` is not rendered as an HTML attribute, and it cannot be used as a `data-*` value or queried from the DOM. React's special `key` prop and an application's domain `id` have related but different jobs.

### Use a keyed Fragment for a multi-node list item

If one data item needs to render several adjacent nodes without a wrapper element, use an explicitly keyed Fragment:

~~~jsx
import { Fragment } from "react";

function Glossary({ entries }) {
  return (
    <dl>
      {entries.map(entry => (
        <Fragment key={entry.id}>
          <dt>{entry.term}</dt>
          <dd>{entry.definition}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
~~~

The short Fragment syntax `<>...</>` cannot accept a key. Import `Fragment` from React and use `<Fragment key={...}>` when the repeated item needs to return multiple siblings. The Fragment does not add a wrapper element to the DOM.

### Defining a component inside another component changes its identity

Declare component functions at module scope rather than creating a new component function during another component's render:

~~~jsx
import { useState } from "react";

function Parent() {
  function TextField() {
    const [value, setValue] = useState("");
    return <input value={value} onChange={event => setValue(event.target.value)} />;
  }

  return <TextField />;
}
~~~

Each render of `Parent` creates a new `TextField` function object. React sees a different component type, removes the previous instance, and mounts a new one. This can reset the input and its state on every parent update.

Move the component definition outside and pass changing values through props:

~~~jsx
import { useState } from "react";

function TextField() {
  const [value, setValue] = useState("");
  return <input value={value} onChange={event => setValue(event.target.value)} />;
}

function Parent() {
  return <TextField />;
}
~~~

If a helper only returns a value and does not need to be a component, use a regular function. If it returns UI and needs its own component identity, define it at module scope or in a stable module boundary. Topic 013 covers component definitions; topic 021 explains predictable rendering.

### Identity controls Effect and ref lifetimes too

When a component unmounts because its identity changes, its Effects clean up, refs detach, and a new instance initializes when it mounts again. A remount may therefore reconnect subscriptions, reset an animation, close an open dialog, or lose focus in addition to resetting state.

Do not debug state alone. If a component unexpectedly remounts, inspect:

- Whether its component type changed.
- Whether it moved to a different parent or tree position.
- Whether its key changed or became duplicated.
- Whether a component function is defined inside another component.
- Whether a conditional removed it for at least one render.
- Whether filtering or a data update removed its item from the rendered list.

React DevTools can help inspect the component tree, but the identity rules explain why a local value was preserved or discarded.

---

## Example walkthrough

### Keep editor state with the correct task

Each task row has an expanded state. The list can be reordered, so the task's stable ID is the correct key:

~~~jsx
import { useState } from "react";

function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map(task => (
        <TaskRow key={task.id} task={task} />
      ))}
    </ul>
  );
}

function TaskRow({ task }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <li>
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {task.title}
      </button>
      {isExpanded && <p>{task.description}</p>}
    </li>
  );
}
~~~

When a task moves to a new array position, React can match the row by its stable ID and keep that task's expanded state. If the task is removed from `tasks`, its row unmounts and its state is discarded. These two behaviors are compatible: a key preserves identity across changes to the current sibling list, but it does not archive a removed component.

### Reset a form when switching between entities

Suppose an editor stores a local draft. Switching from one account to another should start a new draft for the new account:

~~~jsx
import { useState } from "react";

function AccountSettings({ account }) {
  return (
    <AccountForm
      key={account.id}
      account={account}
    />
  );
}

function AccountForm({ account }) {
  const [displayName, setDisplayName] = useState(account.displayName);

  return (
    <label>
      Display name
      <input
        value={displayName}
        onChange={event => setDisplayName(event.target.value)}
      />
    </label>
  );
}
~~~

When `account.id` changes, the key changes and React initializes a new `AccountForm`. This is appropriate only if changing accounts should discard or save the old draft elsewhere. If users should be able to switch back and recover each draft, store drafts by account ID in an owner that stays mounted.

### Preserve state while changing presentation

If the same counter should keep its count when its label changes, keep the component type and position stable:

~~~jsx
function CounterScreen({ isPaused }) {
  const label = isPaused ? "Paused" : "Playing";
  return <Counter label={label} />;
}
~~~

Do not add `key={label}` here unless a label change represents a new counter and a reset is intended. Keys are a state-lifetime tool, not a general way to tell React that props changed.

---

## Common mistakes and debugging

### Using an array index for reorderable items

**Problem:** Local row state follows the array position and appears on the wrong item after insertion, deletion, or sorting.

**Fix:** Use a stable ID from the item. Use an index only when the collection is permanently static and never changes order or membership.

### Generating a key during render

**Problem:** Every render produces new keys, so React treats every item as new and remounts its subtree.

**Fix:** Generate and store IDs when the data item is created. Reuse that ID for every render of that item.

### Expecting the same key to preserve a removed component

**Problem:** A filtered row disappears, then returns with its previous local state expected to still exist.

**Fix:** Once unmounted, local state is destroyed. Keep state in a component that remains mounted or store it with the item if it must survive filtering.

### Changing the key when a label or input value changes

**Problem:** The component remounts while typing or changing presentation, causing input, focus, or nested state to reset.

**Fix:** Use the stable identity of the entity. Use a changing key only when the conceptual instance should reset.

### Giving two siblings the same key

**Problem:** React cannot unambiguously match duplicate sibling identities.

**Fix:** Ensure each key is unique among the items rendered under that parent. Fix IDs at the data source if possible.

### Assuming keys are globally unique

**Problem:** IDs are needlessly rewritten because another list elsewhere in the app uses the same values.

**Fix:** Keys only need to be unique among siblings in the same parent.

### Expecting a child to receive `key` as a prop

**Problem:** `props.key` is undefined inside the component.

**Fix:** Pass a separate prop such as `taskId` when the component needs the domain ID.

### Defining a stateful component inside its parent

**Problem:** An input or panel resets after any parent render because its component function has a new identity.

**Fix:** Move the component definition to module scope and pass values through props.

### Replacing a component type in a conditional and expecting state to persist

**Problem:** Switching from one component type to another discards the previous component's state.

**Fix:** If they represent the same stateful instance, keep one component type and vary its props. If they represent different instances, reset intentionally or lift state to a shared owner.

### Adding keys to force every update to remount

**Problem:** The UI loses state, focus, and Effect connections even when the entity has not changed.

**Fix:** Keep keys stable across ordinary updates. Do not use keys as a substitute for state updates or prop synchronization.

### Putting a key on the wrong element

**Problem:** The outer item returned by `map()` has no key because the key is placed on a nested child.

**Fix:** Put the key on the top-level element or keyed Fragment that represents each mapped item.

### Confusing `key` with a DOM ID

**Problem:** Code expects the key to appear in the DOM or be usable as a label target.

**Fix:** Use `id` or `data-*` for DOM-facing needs. `key` is a special React reconciliation value.

### Expecting a key to move state between different parents

**Problem:** An item is moved to a different list and its local state is expected to follow automatically.

**Fix:** Keys are local to a parent. Lift persistent state above both lists or store it in the item data.

---

## Q&A review

### 1. Where does React store component state?

React stores it and associates it with a component instance in the render tree, not inside the JSX tag itself.

### 2. What determines whether a component instance is the same one after an update?

Its component type and place in the tree, together with an explicit key when one is supplied.

### 3. Why do two instances of the same component have separate state?

They occupy different positions in the tree, so React tracks them as separate instances.

### 4. Does changing a prop reset local state?

No. A prop change normally updates the same instance. State resets when the identity changes or the component is removed and mounted again.

### 5. What happens when a conditional switches between two component types?

React removes the old type and creates the new one at that position, so the old subtree's local state is discarded.

### 6. What does a key do in a list?

It identifies an item among its siblings so React can match that item across renders when order or membership changes.

### 7. Do keys need to be unique across the whole application?

No. They need to be unique among siblings under the same parent.

### 8. Why is an array index often a bad key?

After insertions, removals, or reordering, the same index can refer to a different item and cause local state to follow the slot instead of the data.

### 9. Is an index key ever acceptable?

It can be acceptable for a collection that is static for its entire lifetime and cannot be reordered, inserted into, or filtered.

### 10. Why should I not use `Math.random()` as a key?

The key changes on every render, so React remounts the component and loses its local state and DOM state.

### 11. Does a key preserve state after an item is filtered out?

No. Filtering removes the component from the tree and destroys its local state. Store state higher in the tree if it must survive.

### 12. Can I use a key to reset a form when the selected record changes?

Yes. Use a stable record ID as the key when switching records should create a fresh form subtree.

### 13. Does changing a key reset only the keyed component's own state?

No. It removes and recreates the component and its descendant subtree, resetting descendant state and lifecycle as well.

### 14. Is `key` available in `props`?

No. React consumes it. Pass the ID separately if the component needs to read it.

### 15. Does the `key` appear as an HTML attribute?

No. It is used by React during reconciliation and is not emitted as a DOM attribute.

### 16. Can a keyed Fragment group several nodes in a list?

Yes. Use the imported `Fragment` component with a key. The short `<>...</>` syntax cannot receive a key.

### 17. Why can a nested component definition reset state?

The parent creates a new function object on each render, so React sees a different component type and replaces the old instance.

### 18. Will the same key preserve state if an item moves to a different parent?

Usually not. Keys are local to a parent, and moving to another parent removes the old instance and creates a new one.

### 19. What should I do if an item's local state must survive removal?

Store the persistent state in a component that stays mounted, in a keyed state map owned by a parent, or in the item data.

### 20. Should I add a key whenever I want props to refresh local state?

No. Choose a key only when the conceptual identity changes and a reset is correct. Otherwise use controlled props or explicit state updates.

---

## Practice task

Build a reorderable list of editable shopping items.

1. Give each item a stable ID when it is created and store that ID in the item data.
2. Render each item as a stateful row with an expanded details section.
3. Reorder the items and verify each expanded state stays with the same item.
4. Temporarily filter an item out and back in. Observe that local row state is destroyed on removal.
5. If expanded state must survive filtering, move it to the list owner and store it by item ID.
6. Add an editor that resets when the selected item's ID changes by keying it with that ID.
7. Change the item's title while editing and verify the key remains stable.
8. Define a child component inside a parent as a diagnostic experiment, observe the reset, then move it to module scope.
9. Use a keyed Fragment if each item renders multiple adjacent nodes without a wrapper.
10. Confirm that no sibling keys are duplicated and no index or random value is used for a changing collection.

The task is complete when state stays with the correct item across reorder operations, resets only on intentional identity changes, and persistent state is owned outside components that may unmount.

---

## Related topics

- [019 - Rendering collections and choosing stable keys](019-rendering-collections-and-stable-keys.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [022 - Designing reusable component APIs](022-designing-reusable-component-apis.md)
- [023 - Thinking in React: from a design to a component tree](023-thinking-in-react-and-component-trees.md)
- [037 - State with useState](037-state-with-usestate.md)
- [038 - State as a render snapshot](038-state-as-a-render-snapshot.md)
- [039 - Queued updates, batching, and functional updates](039-queued-batched-and-functional-updates.md)
- [041 - Updating array state immutably](041-updating-array-state-immutably.md)
- [043 - Lifting state up and sharing data](043-lifting-state-up-and-sharing-data.md)
- [061 - Rendering and committing](061-rendering-and-committing.md)
- [097 - Semantic HTML and accessible React components](097-semantic-html-and-accessible-components.md)

---

## Official references

- [React: Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
- [React: Rendering Lists](https://react.dev/learn/rendering-lists)
- [React: Fragment](https://react.dev/reference/react/Fragment)
- [React: useState](https://react.dev/reference/react/useState)
