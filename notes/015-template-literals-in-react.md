# 015 - Template Literals in React

**Course section:** JavaScript for React<br>
**Prerequisites:** JavaScript strings and variables, JSX expressions, and basic conditional expressions.<br>
**Core idea:** Template literals use backticks to create strings with embedded JavaScript expressions and line breaks, making dynamic text easier to read.

<hr>

<a href="014-ternary-operator-in-react.md"><img align="left" src="nav/previous-template-ternary.svg" alt="&#8592; Previous: Ternary operator in React"></a>
<a href="016-jsx-in-react.md"><img align="right" src="nav/next-jsx-in-react.svg" alt="Next: JSX in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A component often needs to turn values into a readable label, status, or class name. Joining many pieces with `+` works, but the spaces and punctuation become easy to miss. Template literals let you write the final string in a natural order and insert values where they belong.

Chapter 006 introduced the basic syntax. This chapter applies it to component output, conditional class names, multi-line text, and small formatting tasks. It also shows when JSX itself is clearer than building a string.

---

## What you will learn

- Create a template literal with backticks and insert expressions with `${...}`.
- Choose between JSX braces and a template literal for dynamic content.
- Build readable labels, summaries, and conditional class names.
- Understand how line breaks and spaces become part of a string.
- Avoid accidentally displaying `undefined`, `false`, or markup as text.
- Decide when a helper function or JSX elements are clearer than a long string.

---

## Write a template literal

A template literal is a JavaScript string written between backticks. Insert a JavaScript expression by wrapping it in `${` and `}`:

```js
const title = "React for beginners";
const message = `Now enrolling: ${title}`;

console.log(message); // Now enrolling: React for beginners
```

The characters outside `${...}` become string text. The expression inside is evaluated, then its result is converted to text and placed at that position.

Single and double quotes still create ordinary strings. They do not evaluate `${...}`.

---

## Insert values and expressions

You can insert a variable or a calculation. Any expression that produces a value can go inside `${...}`:

```js
const price = 24;
const quantity = 3;

const orderLine = `${quantity} notebooks cost $${price * quantity}.`;

console.log(orderLine); // 3 notebooks cost $72.
```

The first `${...}` inserts `quantity`. The second calculates `price * quantity` before converting the result to text. The dollar sign before the expression is literal text.

You can insert a function result too. Keep placeholders short; calculate multi-step values in a named variable or helper first:

```js
const seatsLabel = `${seatsRemaining} seats remaining`;
const registrationMessage = `Status: ${statusLabel}`;
```

This makes the sentence and the logic easier to review separately.

---

## Use strings and JSX in the right places

Inside JSX, curly braces already let you insert a JavaScript expression. For one value, use plain JSX braces. Use a template literal when the whole value needs to be assembled as a string:

```jsx
function MemberGreeting({ memberName }) {
  const greeting = `Welcome, ${memberName}.`;

  return (
    <p>
      {greeting} Your profile name is <strong>{memberName}</strong>.
    </p>
  );
}
```

The `{memberName}` expression inserts one value directly. The `<strong>` tag is an actual JSX element. React displays markup-shaped text inside an ordinary string as text, so do not use `dangerouslySetInnerHTML` to turn a template string into markup.

---

## Build useful labels and class names

Template literals are useful for labels and conditional class names. Keep the base class and add the optional class only when needed:

```jsx
const cardClassName = `workshop-card${
  isFeatured ? " workshop-card--featured" : ""
}`;
```

The leading space separates the optional class from the base class. When `isFeatured` is false, the result is just `workshop-card`.

Use it as `<article className={cardClassName}>`. Do not interpolate a boolean directly: it becomes the text `true` or `false`, not a useful class name.

---

## Build a workshop card

This component turns workshop data into a card. It creates a seat label, a registration label, and a conditional class name with template literals.

**File: `src/App.jsx`**

```jsx
const workshops = [
  {
    id: "react-state",
    title: "Build a useful state update",
    durationMinutes: 75,
    seatsRemaining: 1,
    isFeatured: true,
    isOpen: true,
  },
  {
    id: "accessible-forms",
    title: "Create an accessible sign-up form",
    durationMinutes: 50,
    seatsRemaining: 0,
    isFeatured: false,
    isOpen: false,
  },
];

function WorkshopCard({ workshop }) {
  const seatWord = workshop.seatsRemaining === 1 ? "seat" : "seats";
  const seatMessage = `${workshop.seatsRemaining} ${seatWord} remaining`;
  const cardClassName = `workshop-card${
    workshop.isFeatured ? " workshop-card--featured" : ""
  }`;
  const registrationLabel = workshop.isOpen
    ? `Register for ${workshop.title}`
    : `Registration closed for ${workshop.title}`;

  return (
    <article className={cardClassName}>
      <h2>{workshop.title}</h2>
      <p>{`Duration: ${workshop.durationMinutes} minutes`}</p>
      <p>{seatMessage}</p>
      <button type="button" disabled={!workshop.isOpen}>
        {registrationLabel}
      </button>
    </article>
  );
}

export default function App() {
  return (
    <main>
      <h1>Upcoming workshops</h1>
      <div>
        {workshops.map((workshop) => (
          <WorkshopCard key={workshop.id} workshop={workshop} />
        ))}
      </div>
    </main>
  );
}
```

Place the code in `src/App.jsx` and run the Vite development server. The first card says “1 seat remaining”; the second says “0 seats remaining”. The second card gets no featured modifier and its registration button is disabled. Each card uses the same component, while the strings change with its data.

The ternary that creates `registrationLabel` chooses between two complete strings. The class-name ternary chooses either a modifier with its leading space or an empty string. Both results are then inserted as ordinary values in JSX.

---

## Write multi-line text carefully

Backticks can include line breaks in the source:

```js
const emailBody = `Hi ${memberName},

Your workshop starts at ${startTime}.
Please arrive a few minutes early.`;
```

Line breaks and indentation inside the backticks become part of the string. Normal HTML text collapses line breaks, so use `<pre>` or CSS `white-space: pre-line` when those breaks must remain visible. For a multi-part interface, use JSX elements instead of embedding markup in a string.

---

## Avoid common interpolation mistakes

| Mistake | What happens | Better approach |
| --- | --- | --- |
| Using quotes instead of backticks | `${name}` stays literal text | Use backticks when interpolation is needed |
| Forgetting spaces around a placeholder | Words can run together | Include spaces in the string, such as `Hello ${name}` |
| Interpolating a missing value | The output may contain `undefined` | Provide a meaningful fallback first |
| Interpolating a boolean into `className` | The class can become `true` or `false` | Choose the intended class text with a condition |
| Expecting markup text to become JSX | React displays it as text | Write actual JSX elements |
| Putting complex calculations in `${...}` | The string becomes difficult to read | Calculate the value separately |

Tagged templates also exist, but React components rarely need to define their own. Learn them when a library you use requires one.

---

## Practice

1. Create a greeting that includes a member's name and workshop title.
2. Calculate `price * quantity` and insert the total into an order summary.
3. Add an optional `workshop-card--popular` class. Check the class string when the flag is true and false.
4. Write a multi-line reminder and preserve its line breaks with `white-space: pre-line`.

You are ready to continue when you can choose between JSX and a template literal and predict the resulting string.

---

## Quick self-check

1. Which characters start and end a template literal?
2. What does `${price * quantity}` do inside one?
3. What does JSX render when a string contains text such as `<strong>`?
4. Do line breaks inside a template literal automatically create separate React elements?

**Answers:** Backticks start and end it. The expression is evaluated and its result is inserted as text. React shows the characters as text; write JSX to create elements. No, line breaks are characters in a string; React elements must be written as JSX.

---

## Summary

- Template literals use backticks and `${expression}` placeholders.
- Placeholders can contain variables, calculations, function calls, or a short conditional expression.
- JSX braces already insert JavaScript values. Use a template literal when composing a string is useful.
- Use a conditional expression to add an optional class name.
- Line breaks become part of a template string, but do not create separate React elements.
- React renders a string as text. Write JSX when the interface needs actual elements.
- Keep complicated formatting in a named value or helper so the component stays readable.

You can now create readable dynamic strings for React interfaces and choose when JSX is a better fit.

<hr>

<a href="014-ternary-operator-in-react.md"><img align="left" src="nav/previous-template-ternary.svg" alt="&#8592; Previous: Ternary operator in React"></a>
<a href="016-jsx-in-react.md"><img align="right" src="nav/next-jsx-in-react.svg" alt="Next: JSX in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
