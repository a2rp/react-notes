# 008 - JavaScript Expressions, Attributes, and Escaping in JSX

> **Level:** Beginner to intermediate · **Stage:** Foundations · **Prerequisites:** Topics 004 and 007
>
> **Core idea:** Curly braces let JSX read JavaScript values and expressions. Use them to render data and set dynamic props, while keeping values in the right context and treating raw HTML and untrusted URLs with care.

## Learning objectives

By the end of this chapter, you should be able to:

- Distinguish literal string attributes from JavaScript expressions in JSX.
- Use variables, property access, function calls, operators, and conditional expressions in JSX children and attributes.
- Explain why statements and declarations belong in JavaScript code rather than directly inside a JSX expression.
- Render strings, numbers, elements, and intentional empty values without trying to render plain objects.
- Use boolean attributes and dynamic class names with values of the correct type.
- Recognize the behavior of `&&`, including why a numeric zero can appear in the UI.
- Explain what React escapes when displaying text and why pre-encoding or raw HTML insertion can cause problems.
- Apply validation and trust boundaries to dynamic links and HTML content.

---

## Prerequisites

Read topic 007 first. You should understand how JSX tags are nested, how components return a JSX expression, and why JSX is transformed by the project toolchain. This chapter focuses on the JavaScript values placed inside JSX and on the difference between a string, an expression, and markup.

Topic 009 covers styles, event props, and more DOM property details. Topics 018-019 cover conditional rendering and rendering collections in greater depth. Topics 112-113 return to untrusted data, URL safety, HTML injection, and sanitization as application security topics.

---

## Theory notes

### Curly braces open a JavaScript expression inside JSX

In JSX, curly braces create a boundary between markup and JavaScript. Use them in two common places:

1. **Inside an element's children**, where an expression contributes rendered content.
2. **Immediately after an attribute's `=`**, where an expression supplies that prop's value.

~~~jsx
function Greeting() {
  const name = 'Ada';
  const imageUrl = '/images/ada.webp';

  return (
    <section>
      <h1>Hello, {name}!</h1>
      <img src={imageUrl} alt="Portrait of Ada" />
    </section>
  );
}
~~~

`{name}` reads a JavaScript variable and contributes its value as a child. `src={imageUrl}` reads a JavaScript value for the `src` prop. The braces do not appear in the resulting text or URL.

Curly braces are not a template interpolation feature that can be placed anywhere in a tag. They are valid where JSX expects a child expression or an attribute value. For example, `<{tag}>Title</{tag}>` is not valid JSX syntax. If a tag type needs to vary, choose the value in JavaScript first and use a capitalized variable as the element name:

~~~jsx
function PageTitle({ level, children }) {
  const Heading = level === 1 ? 'h1' : 'h2';

  return <Heading>{children}</Heading>;
}
~~~

Most components should use explicit markup for clarity. Choose a dynamic element only when the variation is part of the component's actual design.

### A quoted attribute is a literal string

Quotes make an attribute value a fixed string in the source:

~~~jsx
<img src="/images/ada.webp" alt="Portrait of Ada" />
~~~

Braces make the value a JavaScript expression:

~~~jsx
<img src={person.imageUrl} alt={person.imageDescription} />
~~~

This does not read a variable:

~~~jsx
<img src="{person.imageUrl}" alt="{person.imageDescription}" />
~~~

The quoted form passes literal text containing braces. A useful mental check is: if the value should come from a variable or calculation, use braces without wrapping those braces in quotes.

### Any JavaScript expression can supply a value

An expression is JavaScript that evaluates to a value. JSX can use simple values and calculations such as:

~~~jsx
function InvoiceLine({ product, quantity, unitPrice }) {
  const total = quantity * unitPrice;

  return (
    <p>
      {product}: {quantity} x ${unitPrice} = ${total}
    </p>
  );
}
~~~

Common expression forms include:

- A variable: `{name}`
- A property lookup: `{person.name}`
- An array index: `{items[0]}`
- A function call that returns a value: `{formatDate(date)}`
- An arithmetic expression: `{quantity * price}`
- A conditional expression: `{isReady ? 'Ready' : 'Loading'}`
- A logical expression: `{isFeatured && <Badge>Featured</Badge>}`

A template literal is also a JavaScript expression:

~~~jsx
<p>{`Hello, ${name}`}</p>
~~~

Keep the expression understandable. When the calculation becomes hard to read, compute a named value before the return:

~~~jsx
function InvoiceLine({ quantity, unitPrice }) {
  const total = quantity * unitPrice;
  const formattedTotal = total.toFixed(2);

  return <p>Total: ${formattedTotal}</p>;
}
~~~

Do not perform side effects while evaluating a JSX expression. Rendering should describe the UI for the current inputs, not send a request, mutate shared data, or update external state. Event handlers and Effects have their own jobs, covered in later topics.

### Curly braces contain an expression, not a statement block

JSX braces expect an expression that produces a value. They are not a place to declare a variable or write a multi-statement `if` block:

~~~jsx
// Invalid: declarations and statements cannot be placed directly here.
<p>{const label = 'Name'; label}</p>
~~~

Create values before the `return`:

~~~jsx
function UserGreeting({ user }) {
  let message;

  if (user) {
    message = `Welcome, ${user.name}`;
  } else {
    message = 'Welcome, guest';
  }

  return <p>{message}</p>;
}
~~~

For a short branch, an expression such as the conditional operator can live inside JSX. For complicated branches, ordinary `if` statements before the return are usually clearer. Topic 018 compares conditional rendering approaches.

### JSX children can be values, elements, or intentional empty nodes

React can render strings, numbers, React elements, and supported combinations such as arrays of renderable nodes as children. Values that represent no content, including `null`, `undefined`, and booleans, render no visible child.

~~~jsx
function Summary({ title, count, note, isPrivate }) {
  return (
    <section>
      <h2>{title}</h2>
      <p>Items: {count}</p>
      {note ? <p>{note}</p> : null}
      {isPrivate && <span>Private</span>}
    </section>
  );
}
~~~

A plain object is not itself a valid text child. This usually signals that you need to render a property or map the object's data to elements:

~~~jsx
const person = { name: 'Ada', role: 'Mathematician' };

// Incorrect: React cannot render an ordinary object as a child.
// <p>{person}</p>

// Render the field the user should see.
function PersonName() {
  return <p>{person.name}</p>;
}
~~~

For debugging, `JSON.stringify(value)` can display serialized data, but it is rarely a good final UI. Choose the fields and presentation appropriate to the user instead.

An object can be a valid value for a prop designed to receive an object. For example, the `style` prop receives a style object. In that case, the outer braces open a JavaScript expression and the inner braces create an object literal:

~~~jsx
<p style={{ color: 'rebeccapurple', fontWeight: 700 }}>
  Highlighted text
</p>
~~~

`{{ ... }}` is not a special double-brace syntax. It means "a JavaScript object literal inside a JSX expression." Topic 009 covers supported style values and when CSS classes are a better choice.

### `&&` returns an operand, not a boolean result

JavaScript's logical AND operator returns one of its operands. In JSX, this makes it a compact way to show something when a condition is true and otherwise return `false`, which React treats as an empty child:

~~~jsx
function Status({ isOnline }) {
  return <p>{isOnline && <span>Online</span>}</p>;
}
~~~

Be careful when the value on the left can be a number. When `messageCount` is `0`, the expression `messageCount && <p>New messages</p>` evaluates to `0`, and React renders that zero. It does not render an empty result.

~~~jsx
function MessageSummary({ messageCount }) {
  return (
    <section>
      {messageCount > 0 && <p>New messages: {messageCount}</p>}
    </section>
  );
}
~~~

The explicit comparison produces a boolean condition. Use a ternary if both outcomes should display content:

~~~jsx
<p>{messageCount === 1 ? '1 message' : `${messageCount} messages`}</p>
~~~

### Choose values that match the prop

JSX expressions do not remove the need to respect a prop's expected type. The same syntax can supply values of different types, but the receiving component or browser property determines what is meaningful.

For a native boolean prop, use a boolean expression:

~~~jsx
<button disabled={isSaving}>Save</button>
~~~

This shorthand is also valid when the prop should always be true:

~~~jsx
<input required />
~~~

Do not write `disabled="false"` to mean false. A quoted value is a string, and HTML boolean attributes are enabled by their presence. Use `disabled={false}` or omit the prop when the button should be enabled.

For ordinary text attributes, pass a string. A number may be appropriate for numeric DOM props, while `aria-*` and `data-*` values are serialized as attribute values. Follow the specific element or component reference when the expected type is not obvious.

### Dynamic attributes and conditional values

Use expressions when an attribute depends on component data:

~~~jsx
function Avatar({ person, size }) {
  const imageSize = size === 'large' ? 96 : 48;

  return (
    <img
      src={person.imageUrl}
      alt={`Portrait of ${person.name}`}
      width={imageSize}
      height={imageSize}
    />
  );
}
~~~

An attribute value can be selected conditionally. A common example is a class name:

~~~jsx
function SaveButton({ isSaving }) {
  const className = isSaving ? 'button button--busy' : 'button';

  return (
    <button className={className} disabled={isSaving}>
      {isSaving ? 'Saving...' : 'Save'}
    </button>
  );
}
~~~

The braces contain normal JavaScript expressions. Use descriptive names when an expression is repeated or when a long inline calculation makes the markup difficult to scan.

### Passing a function is different from calling a function

Some props expect a function value, such as an event handler. Pass the function reference when the component should call it later:

~~~jsx
<button onClick={handleSave}>Save</button>
~~~

Here `handleSave` is evaluated as a function value and passed to the prop. Writing `onClick={handleSave()}` calls the function during render and passes its return value instead. That is usually a mistake for event props. Topic 009 introduces JSX event props, and topic 025 covers event handling.

This distinction also applies to custom component props. Read the component's API to learn whether it expects a value, a callback, or a callback result.

### Spread attributes copy object properties into props

JSX supports spreading an object into attributes:

~~~jsx
const buttonProps = {
  type: 'button',
  disabled: false
};

function ContinueButton() {
  return <button {...buttonProps}>Continue</button>;
}
~~~

The spread copies the object's enumerable properties into props. Later attributes with the same name override earlier values:

~~~jsx
function BusyButton({ isBusy }) {
  return <Button {...buttonProps} disabled={isBusy} />;
}
~~~

In this example, the explicit `disabled` value wins over `buttonProps.disabled`. If the spread comes after an explicit attribute, the spread can override it:

~~~jsx
function ButtonWithDefaults({ isBusy }) {
  return <Button disabled={isBusy} {...buttonProps} />;
}
~~~

Use spreads when forwarding a well-defined set of props or reducing genuinely repetitive code. Avoid spreading an arbitrary object onto a DOM element: it can pass unintended values, leak data into markup, or produce confusing warnings. Prefer selecting and naming the props a component actually needs.

### JavaScript strings are not raw HTML

When a string is rendered as a child, React treats it as text rather than parsing it as HTML markup:

~~~jsx
function UserComment({ comment }) {
  return <p>{comment}</p>;
}
~~~

If `comment` contains characters such as `<` and `>`, the browser displays those characters as text. It does not turn a string like `"<img src=x onerror=alert(1)>"` into an image element. React handles the necessary text escaping when it renders values into the DOM.

Do not manually HTML-encode ordinary values before passing them to JSX. If a value is `"Ada & Co."`, render `{value}`. Pre-converting it to `"Ada &amp; Co."` makes the entity text appear to the user instead of the intended ampersand because React is rendering the string as text, not parsing it as HTML.

For static source text, JSX supports standard character references such as `&lt;`, `&gt;`, and `&amp;`. For a literal brace in a text position, use a string expression such as `{'{'}` or `{'}'}`. Choose a form that makes it clear whether the intended result is a character, a JavaScript value, or an actual JSX element.

Escaping ordinary child text is a useful protection, but it is not a universal sanitizer. It does not decide whether a URL is trustworthy, validate business data, sanitize a SQL query, or make arbitrary CSS safe. Keep each value in the right context and apply the validation required by that context.

### Dynamic URLs need an application policy

A dynamic `href` or `src` is a destination, not just a visible text string. If it comes from users, an external API, or another untrusted source, decide which URL forms your application permits and validate it before rendering or navigating. For example, a feature may allow only same-origin paths or only `https:` links to a known set of hosts.

Do not assume curly braces validate a URL. They only pass a JavaScript value to a prop. The policy should account for relative paths, protocols, allowed destinations, and the feature's needs. Topics 112-113 cover untrusted data and security controls in more detail.

### Raw HTML is a deliberate escape hatch

`dangerouslySetInnerHTML` asks React to set a DOM node's raw HTML content:

~~~jsx
function TrustedMarkup({ sanitizedHtml }) {
  return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />;
}
~~~

The name is a warning. Untrusted or unsanitized HTML can introduce cross-site scripting vulnerabilities. Do not pass user-provided strings or arbitrary API responses to this prop. Only use it when the application has a clear requirement and a well-reviewed trust or sanitization strategy. React also does not allow normal `children` and `dangerouslySetInnerHTML` to define the same node's content at once.

For ordinary content, render text and JSX elements instead of building HTML strings. Topic 113 covers HTML injection, sanitization, and Trusted Types in greater detail.

### A complete example combining values and conditions

~~~jsx
function ProductSummary({ product }) {
  const priceLabel = `$${product.price.toFixed(2)}`;
  const isAvailable = product.stock > 0;

  return (
    <article className={isAvailable ? 'product' : 'product product--unavailable'}>
      <h2>{product.name}</h2>
      <p>Price: {priceLabel}</p>
      {isAvailable ? (
        <p>In stock: {product.stock}</p>
      ) : (
        <p>Currently unavailable</p>
      )}
      <button type="button" disabled={!isAvailable}>
        Add to cart
      </button>
    </article>
  );
}
~~~

This example keeps calculations outside the markup, uses a conditional expression for mutually exclusive content, and passes a boolean to `disabled`. It assumes `product` and its fields have already been validated for the application's data contract. A JSX expression does not check whether a value exists or has the intended type.

---

## Example walkthrough: render a user-provided name safely

Assume a component receives a display name from an application data source:

~~~jsx
function WelcomeMessage({ name }) {
  const displayName = typeof name === 'string' ? name.trim() || 'guest' : 'guest';

  return <p>Welcome, {displayName}!</p>;
}
~~~

The expression checks that the value is a string before trimming it, then uses a fallback for missing or blank names. The value is rendered as text. If the name contains HTML-looking characters, React still treats the child as text rather than parsing it as markup.

Now suppose the component also renders a link:

~~~jsx
function ProfileLink({ name }) {
  return <a href="/profiles/ada">{name}</a>;
}
~~~

The `name` becomes visible text, while `href` controls navigation. They are different contexts. If a destination comes from an untrusted source, apply the URL policy described above before passing it to `href`. React's JSX escaping protects the text child from being interpreted as HTML, but it does not choose which destinations the application should allow.

Finally, avoid turning markup into a string to render dynamic emphasis. This JavaScript value is only a string, not JSX markup:

~~~jsx
const html = `<strong>${name}</strong>`;
~~~

Describe the structure with JSX instead:

~~~jsx
function EmphasizedWelcome({ name }) {
  return <p>Welcome, <strong>{name}</strong>!</p>;
}
~~~

The JSX element preserves the desired structure and keeps `name` as text. No raw HTML insertion is needed.

---

## Common mistakes and useful corrections

| Mistake | Why it causes trouble | Better approach |
| --- | --- | --- |
| Writing `title="{title}"` | Quotes create the literal string `{title}` | Use `title={title}` for a JavaScript value |
| Writing `{if (ready) ...}` | Curly braces expect an expression, not an `if` statement | Compute a value before `return` or use a conditional expression |
| Rendering `{person}` as a child | A plain object is not a renderable text child | Render a field such as `{person.name}` or build elements from the data |
| Using `count && <Badge />` when count can be zero | The expression evaluates to `0`, which React renders | Use `count > 0 && <Badge />` |
| Writing `disabled="false"` | A string is not a false boolean value | Use `disabled={false}` or omit the prop |
| Calling an event function during render | `handleSave()` runs immediately instead of supplying a callback | Pass `handleSave`; event details are covered later |
| Repeating a long calculation inside markup | It makes the UI structure hard to scan and may repeat work | Compute a named value before the `return` |
| Passing arbitrary props with `{...data}` | Unrelated or unsafe properties can reach a DOM element | Pick only the props the component needs |
| Assuming `{value}` sanitizes every type of input | Escaping a text node is not URL or HTML validation | Validate values for their destination and use the correct trust boundary |
| Pre-encoding dynamic text as HTML entities | JSX renders the encoded string literally as text | Pass the original string and let React render text |
| Building a string of tags and inserting it as ordinary children | React displays the string rather than parsing it as markup | Create JSX elements for structure |
| Passing unsanitized data to `dangerouslySetInnerHTML` | Raw HTML can execute attacker-controlled markup or scripts | Avoid raw HTML or use a reviewed sanitization strategy |
| Treating a dynamic `href` as automatically trusted | A syntactically valid string can still point to an unsafe or unwanted destination | Validate against the product's URL allow-list or protocol policy |
| Assuming a JSX expression proves the input has the right type | Expressions evaluate values but do not enforce the app's data contract | Validate data at the boundary and type it where appropriate |

---

## Q&A review

### 1. Where can JavaScript curly braces appear in JSX?

Use them around an expression in a child position or immediately after `=` for an attribute value. They do not turn every part of a JSX tag into a JavaScript template.

### 2. What is the difference between `alt="description"` and `alt={description}`?

The quoted form passes the literal string `description`. The braced form reads the JavaScript variable named `description` and passes its value.

### 3. Is `alt="{description}"` dynamic?

No. It is a literal string containing curly braces. Write `alt={description}` to read the variable.

### 4. Can I write an `if` statement inside JSX braces?

No. JSX braces contain an expression. Write the `if` statement before the return and insert the computed result, or use a conditional expression for a small branch.

### 5. Can I call a helper function inside braces?

Yes, if it returns an appropriate renderable value and does not cause a side effect during rendering. For example, `{formatDate(date)}` can display a formatted string.

### 6. Why should rendering expressions avoid side effects?

Rendering describes UI from current data. React may render more than once while preparing or updating UI, so a render-time side effect can happen unexpectedly or more than once. Use the appropriate event or synchronization mechanism instead.

### 7. What values can be rendered as children?

Strings, numbers, React elements, and supported combinations of nodes can be rendered. `null`, `undefined`, and boolean values render no visible child. A plain object cannot be rendered directly as a child.

### 8. Why does `0 && <Badge />` display zero?

JavaScript's `&&` returns the left operand when it is falsy. If the left operand is `0`, the whole expression is `0`. React renders the number, so make the condition explicit, such as `count > 0 && <Badge />`.

### 9. How do I render a different value for each side of a condition?

Use a conditional expression such as `{isReady ? 'Ready' : 'Loading'}`. Use an `if` statement before the return when the branch is complex.

### 10. What does `style={{ color: 'red' }}` mean?

The outer braces enter JavaScript from JSX. The inner braces create a JavaScript object. The `style` prop expects a style object. Topic 009 explains style values and CSS alternatives.

### 11. Does `disabled="false"` disable a button?

It supplies a string, not the boolean `false`. Use `disabled={false}` or omit the prop. For a true boolean value, `<button disabled />` is valid shorthand.

### 12. What is the difference between `onClick={save}` and `onClick={save()}`?

`onClick={save}` passes a function for React to call when the event happens. `onClick={save()}` calls the function during render and passes its result.

### 13. What does `{...props}` do?

It spreads an object's properties into a JSX element's props. Explicit props written later override properties from the spread. Use it carefully and avoid forwarding arbitrary objects to DOM nodes.

### 14. Does React parse a string child as HTML?

No. A string child is rendered as text. A value containing `<strong>` does not become a `<strong>` element just because the characters look like markup.

### 15. Should I HTML-encode data before putting it in JSX?

Usually no. Pass ordinary data as a value. React renders text safely in the DOM; manually encoded entities in a dynamic string are displayed as literal entity text rather than decoded markup.

### 16. Does JSX escaping make every untrusted value safe?

No. Escaping a text child does not validate a URL, CSS value, server query, or raw HTML string. Each data sink needs the validation or sanitization appropriate to it.

### 17. When is `dangerouslySetInnerHTML` appropriate?

Only when the application must render raw HTML and has a clear, reviewed trust strategy. Unsanitized user-controlled HTML can cause XSS. Prefer ordinary JSX and text children when they meet the requirement.

### 18. Why does an external link need validation if JSX escapes values?

Text escaping prevents markup interpretation in a text context. It does not decide whether a destination is allowed by the product. Validate untrusted URLs according to the application's protocol and destination policy.

### 19. Can a JavaScript expression create an element name like `<{tag}>`?

No. JSX tag syntax does not interpolate a variable in that position. Select a value in JavaScript and use a capitalized variable name as a tag, such as `<Heading />`.

### 20. What should I do if a value is missing or malformed?

Validate data at the application boundary and choose an intentional UI fallback. Optional chaining and a default can protect a local access, but they do not replace validation of the data contract.

---

## Practice task

Create a `UserCard` component using the existing project conventions. Use representative test data rather than a new library.

1. Render a person's name, role, and message count from a JavaScript object.
2. Add a conditional badge only when the count is greater than zero, and verify that a zero count does not appear by itself.
3. Pass a boolean to a `disabled` prop rather than a string.
4. Derive a class name from a boolean using a clear conditional expression.
5. Display a test string containing `<` and `>` as ordinary text and confirm that it is not parsed as markup.
6. Add a dynamic profile link only after choosing and documenting which URLs the component is allowed to receive.
7. Keep all calculations with multiple steps above the `return` statement.
8. Run the project's development workflow and inspect the rendered DOM and console.

You have completed the task when you can explain the value and type passed by each expression, identify which values are rendered as text, and state which data still needs validation for its context.

---

## Related topics

- [007 - JSX syntax and markup](007-jsx-syntax-and-markup.md)
- [009 - JSX styles, event props, and DOM properties](009-jsx-styles-events-and-dom-properties.md)
- [018 - Conditional rendering patterns](018-conditional-rendering-patterns.md)
- [019 - Rendering collections and choosing stable keys](019-rendering-collections-and-stable-keys.md)
- [025 - Event handlers and user interactions](025-event-handlers-and-user-interactions.md)
- [097 - Semantic HTML and accessible React components](097-semantic-html-and-accessible-components.md)
- [112 - Security basics: escaping, URLs, and untrusted data](112-security-and-untrusted-data.md)
- [113 - HTML injection, sanitization, and Trusted Types](113-html-injection-and-trusted-types.md)

---

## Official references

- [React: JavaScript in JSX with Curly Braces](https://react.dev/learn/javascript-in-jsx-with-curly-braces)
- [React: Conditional Rendering](https://react.dev/learn/conditional-rendering)
- [React: Common DOM Components and Props](https://react.dev/reference/react-dom/components/common)
- [React: React DOM Components](https://react.dev/reference/react-dom/components)
- [React: Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx)

---
