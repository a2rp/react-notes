# 015 - Destructuring Props and Default Values

> **Level:** Beginner - **Stage:** Foundations - **Prerequisites:** Topics 007-014
>
> **Core idea:** A function component receives one props object. JavaScript destructuring lets you select and rename its properties in the parameter list, while default values provide a fallback only when a property is missing or undefined.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain how destructuring a props parameter relates to the full props object.
- Select the properties a component uses without repeatedly writing props.
- Rename a prop into a clearer local variable.
- Destructure nested values safely and understand when nested patterns can throw.
- Collect remaining properties with the rest syntax and forward them selectively.
- Set defaults in a function component's parameter list.
- Distinguish missing and undefined values from null, false, zero, and empty strings.
- Choose between a destructuring default, nullish coalescing, and logical OR.
- Avoid mutating destructured objects and arrays or relying on unstable fallback objects.

---

## Prerequisites

Read topics 007-014 first. You should know how JSX passes values to components, that a function component receives a props object, and that props should be treated as read-only inputs.

This chapter focuses on JavaScript object destructuring as it is used with React props. Topic 016 develops nested JSX and the children prop. Topic 017 covers composition. Topics 020-021 discuss component boundaries and pure rendering. Topic 025 covers event handlers.

---

## Theory notes

### A component receives one props object

When React renders a function component, it supplies a single object containing the props passed in JSX:

~~~jsx
function UserCard(props) {
  return (
    <article>
      <h2>{props.name}</h2>
      <p>{props.role}</p>
    </article>
  );
}

function TeamPage() {
  return <UserCard name="Mina Patel" role="Designer" />;
}
~~~

The props object has properties named name and role. You can read each value with property access, such as props.name.

### Destructure the props parameter

Object destructuring selects named properties from an object and creates local variables with those names. It is common to do this directly in a component's parameter:

~~~jsx
function UserCard({ name, role }) {
  return (
    <article>
      <h2>{name}</h2>
      <p>{role}</p>
    </article>
  );
}
~~~

The braces inside the function's parentheses are JavaScript destructuring syntax. They are not a second React argument, and they are not JSX braces. This function still receives one object. The parameter pattern selects name and role from it.

The destructured version is equivalent to reading properties from props:

~~~jsx
function UserCard(props) {
  const name = props.name;
  const role = props.role;
  return <h2>{name}: {role}</h2>;
}
~~~

Choose the form that makes the component easiest to read. Destructuring is concise when a component uses several named props. Keeping the props object can be useful when the whole object is passed along or when a component deliberately handles properties dynamically.

### Prop names must match the properties passed by the parent

The names inside the destructuring pattern must match the names used at the JSX call site:

~~~jsx
function Notification({ message, severity }) {
  return (
    <aside className={"notice notice-" + severity}>
      {message}
    </aside>
  );
}

function SettingsPage() {
  return (
    <Notification
      message="Your preferences were saved."
      severity="success"
    />
  );
}
~~~

Here the parent passes message and severity, so the child selects those exact property names. If the child tries to read text instead of message, text is undefined unless the parent also passes a text prop.

Destructuring does not rename JSX attributes, validate values, or create missing data. It only reads properties from the object supplied to the function.

### Rename a property into a local name

JavaScript lets you bind a property to a different local variable name with the pattern propertyName: localName:

~~~jsx
function SearchResults({ query: searchTerm, results: matchingItems }) {
  return (
    <section>
      <h2>Results for {searchTerm}</h2>
      <p>{matchingItems.length} items found</p>
    </section>
  );
}

function SearchPage() {
  const currentQuery = "hooks";
  const items = [{ id: 1 }, { id: 2 }];

  return (
    <SearchResults
      query={currentQuery}
      results={items}
    />
  );
}
~~~

The child receives properties named query and results, then binds them locally as searchTerm and matchingItems. The parent still uses the public prop names query and results. A rename in destructuring does not change the prop API.

Use aliases when a short prop name would be unclear in the component body, or when it conflicts with another local name. Avoid unnecessary renaming because it makes the connection between the JSX attribute and local variable harder to follow.

### Destructure nested values carefully

A component can destructure a nested object property:

~~~jsx
function Avatar({ person: { name, imageUrl }, size }) {
  return (
    <img
      src={imageUrl}
      alt={name}
      width={size}
      height={size}
    />
  );
}
~~~

The pattern selects person, then selects name and imageUrl from that object. It creates local variables named name and imageUrl. It does not create a local variable named person.

Nested destructuring assumes that person exists and is not null. If the parent omits person or passes null, the component throws before its body can render. Use a safe fallback when the value is optional:

~~~jsx
const fallbackPerson = {
  name: "Guest",
  imageUrl: "/images/guest.png",
};

function Avatar({ person: personValue, size = 48 }) {
  const person = personValue ?? fallbackPerson;
  const { name, imageUrl } = person;

  return (
    <img
      src={imageUrl}
      alt={name}
      width={size}
      height={size}
    />
  );
}
~~~

The alias personValue preserves the value supplied by the parent. Nullish coalescing chooses the fallback when that value is null or undefined. It preserves other values, unlike logical OR. This component's intended input is an object or nullish value, so its caller should not pass unrelated types such as a number.

Nested destructuring is compact when the object is guaranteed to exist. For optional data, an explicit local fallback is usually easier to understand and debug.

### Destructure a nested property with an alias

Sometimes the component needs both the original object and one of its fields. Alias the nested value:

~~~jsx
function PersonSummary({ person: personData }) {
  const displayName = personData.name;

  return (
    <section>
      <h2>{displayName}</h2>
      <p>Account ID: {personData.id}</p>
    </section>
  );
}
~~~

The pattern person: personData means read the person property and bind it to a local variable named personData. As with any destructuring, this does not copy the object. personData refers to the same object value that the parent passed.

### Use the rest pattern for remaining props

The object rest pattern collects properties that were not selected earlier in the destructuring pattern:

~~~jsx
function TextField({ label, id, type = "text", ...inputProps }) {
  return (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        type={type}
        {...inputProps}
      />
    </label>
  );
}
~~~

If the parent renders TextField with label, id, type, placeholder, autoComplete, and required, then:

- label, id, and type are selected by name.
- inputProps contains the remaining values, such as placeholder, autoComplete, and required.
- The component forwards those remaining values to the input element.

The rest pattern must appear last in an object destructuring pattern. In JSX, the spread must appear where an attribute is allowed. Attributes written after a spread can override the same property from the spread object. In the example, id and type are removed from inputProps before they are forwarded, so the component controls their values.

Rest forwarding is useful for a wrapper around a native element. It can also leak unrelated custom props to the DOM if used without care. Accept and forward only values that make sense for the target element.

### Destructuring defaults handle missing and undefined props

Assign a default in the destructuring pattern to provide a fallback:

~~~jsx
function Avatar({ name, size = 100 }) {
  return (
    <img
      src="/images/avatar.png"
      alt={name}
      width={size}
      height={size}
    />
  );
}
~~~

If the parent omits size, size is 100 in the component. Passing size={undefined} also activates the default. The parent does not gain a size value, and the props object is not modified. The fallback is a local value used by this render.

Defaults can be applied to more than one prop:

~~~jsx
function Notice({
  tone = "info",
  isDismissible = false,
  title = "Notice",
}) {
  return (
    <aside className={"notice notice-" + tone}>
      <h2>{title}</h2>
      {isDismissible && <button type="button">Dismiss</button>}
    </aside>
  );
}
~~~

Each default is tied to one property. The component uses the supplied value when it exists, and the corresponding default when the value is missing or undefined.

### Defaults do not replace null, false, zero, or an empty string

JavaScript parameter defaults apply only when the value is undefined. An omitted property and an explicitly undefined property use the fallback. Other values are preserved:

~~~jsx
function CounterLabel({ count = 10 }) {
  return <p>Count: {count}</p>;
}

function Examples() {
  return (
    <>
      <CounterLabel />
      <CounterLabel count={undefined} />
      <CounterLabel count={null} />
      <CounterLabel count={0} />
    </>
  );
}
~~~

The first two labels use 10. The third receives null, and the fourth receives zero. Depending on the component's rendering logic, null may render as no visible child. It is still not replaced by the default.

The same rule preserves false and an empty string:

~~~jsx
function ToggleLabel({ isOn = true, label = "Untitled" }) {
  return <p>{label}: {isOn ? "on" : "off"}</p>;
}

function ToggleExamples() {
  return (
    <>
      <ToggleLabel isOn={false} label="" />
      <ToggleLabel />
    </>
  );
}
~~~

The first component receives false and an empty string. The defaults do not override intentional values merely because they are falsy.

### Destructuring defaults are JavaScript defaults

Function component defaults use JavaScript's parameter and destructuring syntax:

~~~jsx
function Greeting({ name = "Guest" }) {
  return <h1>Hello, {name}!</h1>;
}
~~~

This is a default for the local variable name while the component runs. It is not a special React mechanism. React still passes the same props object, and the component should still treat props as read-only.

For a function component, prefer parameter defaults for this pattern. Do not confuse them with defaults for class components or older examples that assign a static defaultProps property. Class components have their own API, but they are outside this chapter.

### Defaults can be written after destructuring too

You can destructure first and then choose a fallback:

~~~jsx
function Avatar(props) {
  const { name, size } = props;
  const effectiveSize = size === undefined ? 100 : size;

  return (
    <img
      src="/images/avatar.png"
      alt={name}
      width={effectiveSize}
      height={effectiveSize}
    />
  );
}
~~~

This is equivalent in intent to setting size = 100 in the destructuring pattern. It can be useful when the fallback rule needs more explanation or several steps. For a simple fallback, putting the default in the parameter is easier to scan.

Do not write a default by mutating props:

~~~jsx
function BadAvatar(props) {
  props.size = 100;
  return <img width={props.size} height={props.size} alt="" />;
}
~~~

Instead, derive a local value or destructure with a default. The parent owns the prop object.

### Choose the fallback operator intentionally

Use a destructuring default when only missing or undefined values should use a fallback:

~~~jsx
function PageSize({ size = 20 }) {
  return <p>Show {size} rows</p>;
}
~~~

Use nullish coalescing when both null and undefined should use a fallback:

~~~jsx
function PageSize({ size }) {
  const effectiveSize = size ?? 20;
  return <p>Show {effectiveSize} rows</p>;
}
~~~

Logical OR uses the fallback for every falsy value, including zero, false, and an empty string:

~~~jsx
function PageSize({ size }) {
  const effectiveSize = size || 20;
  return <p>Show {effectiveSize} rows</p>;
}
~~~

For numeric values, this could replace a meaningful zero with 20. For boolean settings, it could replace false with true. Use || only when all falsy values are intentionally treated as absent. For most optional values where zero or false is valid, use a destructuring default or ??.

### Default objects, arrays, and functions

Defaults can be objects, arrays, or functions, but make their behavior intentional:

~~~jsx
const defaultFilters = ["active"];

function ResultList({ filters = defaultFilters }) {
  const activeFilters = filters.filter(Boolean);
  return <p>Filters: {activeFilters.join(", ")}</p>;
}
~~~

The default array is defined once at module scope and is read without mutation. Never push into it or change its properties from the component.

A default expression written inline is evaluated when the parameter default is used:

~~~jsx
function ResultList({ filters = [] }) {
  return <p>Filter count: {filters.length}</p>;
}
~~~

For ordinary rendering, a fresh empty array may be perfectly adequate. If that default value is passed to a memoized child or participates in an identity-sensitive calculation, a new array each render may matter. In that case, consider a stable module-level default and keep it read-only. Performance techniques such as memoization are covered later in the roadmap.

Be cautious with default callbacks:

~~~jsx
function SaveButton({ onSave = () => {} }) {
  return <button type="button" onClick={onSave}>Save</button>;
}
~~~

A no-op callback prevents a crash, but it can also hide a missing required behavior. Provide such a fallback only when doing nothing is a valid and documented behavior. Otherwise, require the parent to pass the callback so a wiring mistake is visible.

Default expressions should be safe to evaluate during rendering. Do not use them to mutate external data, log as a required action, access the DOM, or start network work.

### Destructuring is shallow

Destructuring selects a value from an object. It does not clone nested objects or arrays:

~~~jsx
function UserPanel({ user }) {
  const { name, preferences } = user;
  return <h2>{name} prefers {preferences.theme}</h2>;
}
~~~

preferences still refers to the nested object supplied through user. Treat it as read-only. If the component needs a changed value, create a new value or ask the data owner to update its state. Topic 040 explains immutable object updates.

The rest pattern is shallow too. It collects the remaining property values into a new object, but nested values inside that object are still the original references.

### Keep the component's public prop names clear

Destructuring changes local bindings, not the public interface. The JSX call site is still the API other components use:

~~~jsx
function ProfileHeader({ person: profile }) {
  return <h1>{profile.displayName}</h1>;
}

function AccountPage({ currentPerson }) {
  return <ProfileHeader person={currentPerson} />;
}
~~~

The child accepts person, then calls its local value profile. A reader must look at both places to understand that mapping. Use aliases where they solve a real clarity or naming problem, not just to make every local name different.

---

## Example walkthrough

### Build a configurable profile card

~~~jsx
const guestProfile = {
  name: "Guest",
  role: "Visitor",
  imageUrl: "/images/guest.png",
};

function ProfileCard({
  person = guestProfile,
  size = 72,
  tone = "light",
  onOpen,
}) {
  const { name, role, imageUrl } = person;

  return (
    <article className={"profile-card profile-card-" + tone}>
      <img
        src={imageUrl}
        alt=""
        width={size}
        height={size}
      />
      <div>
        <h2>{name}</h2>
        <p>{role}</p>
        <button type="button" onClick={onOpen}>
          View profile
        </button>
      </div>
    </article>
  );
}

function TeamPage({ member, onOpenProfile }) {
  return (
    <ProfileCard
      person={member}
      size={96}
      tone="dark"
      onOpen={onOpenProfile}
    />
  );
}
~~~

Read this component in order:

1. ProfileCard receives one object containing person, size, tone, and onOpen.
2. Destructuring selects those four properties as local variables.
3. The defaults apply only when person, size, or tone is missing or undefined. The callback has no default because the component expects its parent to supply the behavior.
4. The person object is destructured inside the component to select name, role, and imageUrl.
5. The component uses the values in its markup and passes the callback to the button event.
6. TeamPage uses the public prop names person, size, tone, and onOpen. Its own member and onOpenProfile values are mapped to those names at the call site.

The empty image alternative text is appropriate only if the adjacent name makes the image decorative. If the image communicates information that is not available elsewhere, provide useful alternative text.

### Rename fields and collect remaining input props

~~~jsx
function SearchInput({
  value: searchText,
  onChange: handleSearchChange,
  label,
  id,
  ...inputProps
}) {
  return (
    <label htmlFor={id}>
      {label}
      <input
        {...inputProps}
        id={id}
        type="search"
        value={searchText}
        onChange={handleSearchChange}
      />
    </label>
  );
}

function ArticleSearch({ query, updateQuery }) {
  return (
    <SearchInput
      id="article-search"
      label="Search articles"
      value={query}
      onChange={updateQuery}
      placeholder="Enter a topic"
      autoComplete="off"
    />
  );
}
~~~

SearchInput renames value to searchText and onChange to handleSearchChange for use inside its body. It removes label, id, value, and onChange from the remaining inputProps object. The spread forwards placeholder and autoComplete. The explicit id, type, value, and onChange attributes appear afterward, so they control the final input props.

In a real search field, the parent should provide an onChange handler that updates query. Topic 025 explains event handling, and later form topics cover controlled fields.

---

## Common mistakes and debugging

### Treating destructuring as a second component argument

**Problem:** A component is written as function Card(name, size), as if React passed each prop as a separate argument.

**Fix:** React supplies one props object. Use function Card({ name, size }) or read props.name and props.size.

### Using the wrong property name

**Problem:** The parent passes title, but the child destructures heading and gets undefined.

**Fix:** Make the prop name match at the JSX call site, or use an explicit alias such as title: heading.

### Forgetting the braces inside the parameter

**Problem:** A component uses function Card(name) and then expects name to be a prop field.

**Fix:** Use function Card({ name }) for a destructured prop or function Card(props) for the full object.

### Confusing a property name with its local alias

**Problem:** The pattern person: profile is read as if the parent should pass a prop named profile.

**Fix:** The parent must pass person. profile is only the local variable name inside the child.

### Nested destructuring an optional object

**Problem:** The parameter directly reads name from person even though person may be missing or null.

**Fix:** Provide a meaningful default for person or apply an explicit nullish fallback before reading nested fields.

### Expecting a default to replace null or false

**Problem:** A boolean prop defaults to true, but the parent passes false and expects the fallback.

**Fix:** A JavaScript default only handles undefined. Use ?? if both null and undefined need a fallback, or add explicit validation for other values.

### Using logical OR for a value where zero is meaningful

**Problem:** The expression size || 100 changes a supplied size of zero to 100.

**Fix:** Use size ?? 100 when only null and undefined should use the fallback, or use the destructuring default when only undefined should.

### Expecting a destructured object to be a clone

**Problem:** A component destructures preferences and mutates preferences.theme.

**Fix:** Destructuring reads a reference. Do not mutate received objects. Make a new value or update the owning state through its owner.

### Putting another property after the rest pattern

**Problem:** A destructuring pattern places a named property after ...rest.

**Fix:** The rest pattern must be last in an object destructuring pattern.

### Forwarding component-only props to a DOM node

**Problem:** A value such as variant or isCompact remains inside the rest object and gets spread onto a native element.

**Fix:** Destructure and consume component-only props before forwarding the rest. Forward only values suitable for the target DOM element.

### Letting a spread override an intentional value

**Problem:** A spread appears after an explicit id, className, or type and replaces it unexpectedly.

**Fix:** Remember that later JSX attributes win. Put controlled attributes after the spread when they must take precedence.

### Providing a silent no-op default for a required callback

**Problem:** A missing onSave prop becomes a no-op function, so a broken parent-child connection goes unnoticed.

**Fix:** Add a fallback only when doing nothing is a legitimate behavior. Otherwise, make the parent provide the callback.

---

## Q&A review

### 1. What does props destructuring do?

It selects properties from the one props object React passes to a function component and binds them to local variables.

### 2. Is function Card({ title }) a two-argument component?

No. It has one parameter, and the braces are an object destructuring pattern.

### 3. How do I read a prop without destructuring?

Accept the object as props and access a field such as props.title.

### 4. How do I rename a prop locally?

Use a pattern such as title: heading. The parent still passes title, and the component uses heading.

### 5. Does destructuring rename the public prop?

No. It changes only the local variable name in the component.

### 6. When does a destructuring default apply?

When the property is missing or its value is undefined.

### 7. Does size = 100 replace size={null}?

No. Null is supplied as-is. A parameter default does not replace it.

### 8. Does a default replace false, zero, or an empty string?

No. Those values are not undefined, so JavaScript preserves them.

### 9. When should I use nullish coalescing?

Use ?? when both null and undefined should fall back, but false, zero, and an empty string should be preserved.

### 10. When should I use logical OR?

Only when every falsy value, including false, zero, an empty string, null, and undefined, should use the fallback.

### 11. What does the rest pattern collect?

It creates an object with the properties that were not selected earlier in the destructuring pattern.

### 12. Can the rest pattern appear before another field?

No. It must be last in an object destructuring pattern.

### 13. Does nested destructuring create a safe fallback object?

No. It assumes the nested object exists. Provide a fallback or check the value before reading its fields.

### 14. Does destructuring clone an object or array?

No. It binds local variables to the same values. Nested objects and arrays remain shared references.

### 15. Should a component mutate a destructured array?

No. Destructuring does not change the read-only nature of props. Treat received arrays and objects as immutable inputs.

### 16. Can a parameter default be an object or array?

Yes. Use a meaningful value and do not mutate it. A module-level constant can provide a stable shared default when object identity matters.

### 17. Should every callback have an empty-function default?

No. A no-op can hide a missing required behavior. Add it only when silently doing nothing is valid.

### 18. How is a destructuring default different from a React feature?

It is standard JavaScript parameter syntax. It provides a local fallback and does not modify the props object.

### 19. In what order should a JSX spread and explicit attributes appear?

Put the spread before explicit values that must take precedence, because later attributes override earlier ones with the same name.

### 20. Does the component's default become visible to its parent?

No. The default is a local value used by the component. The parent still has whatever value it supplied or omitted.

---

## Practice task

Create a reusable Notification component with destructured props, defaults, aliases, and a rest pattern.

1. Accept a required message prop and a tone prop that defaults to "info".
2. Accept a dismissible prop that defaults to false. Passing false must keep the dismiss button hidden.
3. Accept a title prop and alias it locally as heading.
4. Accept an optional details object with a safe fallback. Render its author field only when it exists.
5. Accept an onDismiss callback without silently masking it if the parent forgets a required handler.
6. Collect remaining appropriate div props with a rest pattern and forward them to the outer aside element.
7. Destructure and consume all component-only props before forwarding the remaining DOM props.
8. Verify the behavior when tone is omitted, undefined, null, and an empty string.
9. Verify that destructuring does not mutate the details object.
10. Keep the component's JSX call site clear enough to show its public prop names.

You have completed the task when the defaults apply only in the intended cases, aliases are easy to trace, optional nested data cannot cause a crash, and no component-only prop leaks onto the DOM.

---

## Related topics

- [013 - Function components and component naming](013-function-components-and-naming.md)
- [014 - Props and passing data](014-props-and-passing-data.md)
- [016 - The children prop and nested content](016-children-prop-and-nested-content.md)
- [017 - Composition, containment, and reusable layouts](017-composition-containment-and-layouts.md)
- [020 - Component boundaries and responsibility](020-component-boundaries-and-responsibility.md)
- [021 - Pure components and predictable rendering](021-pure-components-and-predictable-rendering.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [040 - Updating object state immutably](040-updating-object-state-immutably.md)

---

## Official references

- [React: Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [React: Components and Hooks must be pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)
- [React: Unknown Prop Warning](https://react.dev/warnings/unknown-prop)
- [React: Updating Objects in State](https://react.dev/learn/updating-objects-in-state)

---
