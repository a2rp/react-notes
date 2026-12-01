# 017 - JavaScript Expressions in JSX

**Course section:** Dynamic UI with JSX<br>
**Prerequisites:** JSX elements, JavaScript variables and functions, and basic conditional expressions.<br>
**Core idea:** Curly braces let JSX read a JavaScript expression and render its value. Use them to connect data to text and attributes, and keep the logic predictable and easy to read.

<hr>

<a href="016-jsx-in-react.md"><img align="left" src="nav/previous-jsx-expressions.svg" alt="&#8592; Previous: JSX in React"></a>
<a href="018-jsx-attributes-in-react.md"><img align="right" src="nav/next-jsx-attributes.svg" alt="Next: JSX attributes in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">

A React screen often combines fixed labels with values that change from one item to another. JSX expressions connect those values to the UI. This lesson uses a workshop listing to show how to calculate display text, format values, choose attributes, and handle missing or zero values without hiding bugs.

---

## What you will learn

- Recognize an expression and place it correctly in JSX.
- Render a variable, object property, calculation, and pure function result.
- Pass dynamic values to JSX attributes.
- Choose between a ternary, a guarded `&&`, and a value computed before `return`.
- Handle `0`, `false`, `null`, and `undefined` deliberately.
- Avoid running side effects while React renders a component.

---

## Curly braces evaluate JavaScript

Inside JSX, text is written directly and JavaScript values go inside curly braces:

```jsx
const workshopTitle = 'Build a weather dashboard';
const seatPrice = 250;

return (
  <section>
    <h1>{workshopTitle}</h1>
    <p>Price: {seatPrice} rupees</p>
    <p>With tax: {seatPrice * 1.18} rupees</p>
  </section>
);
```

The expressions evaluate before React displays the result. The first heading shows the value of `workshopTitle`; the last paragraph shows the multiplication result. JSX does not run JavaScript written as quoted text:

```jsx
<p>{seatPrice * 1.18}</p>
<p>seatPrice * 1.18</p>
```

The first paragraph displays a calculated number. The second displays the literal words `seatPrice * 1.18`.

An expression must produce a value. Variables, property access, arithmetic, comparisons, function calls, and conditional expressions all produce values. A statement such as `if` or `const` does not belong directly between JSX braces. Calculate more involved results before the `return` instead.

---

## Render values from objects

React data is often stored in objects. Render the specific property that belongs in the interface:

```jsx
const workshop = {
  title: 'Build a weather dashboard',
  instructor: 'Mira',
  seatPrice: 250,
};

return (
  <article>
    <h2>{workshop.title}</h2>
    <p>Instructor: {workshop.instructor}</p>
    <p>{workshop.seatPrice} rupees per person</p>
  </article>
);
```

`{workshop.title}` evaluates to a string, so it can be shown as text. `{workshop}` evaluates to the entire object, which React cannot display as a text child. Choose a property, convert the data to a display string, or pass the object as an attribute to a component that expects it.

Property access also helps with nested data, but check that each part exists before reading it. If `workshop.instructor` might be missing, provide a safe fallback:

```jsx
<p>Instructor: {workshop.instructor ?? 'To be announced'}</p>
```

---

## Use a helper for formatted values

Small calculations can stay in JSX. When a value needs clear formatting, give that work a named function:

```jsx
function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

const priceLabel = formatPrice(250);

return <p>{priceLabel} per person</p>;
```

You can also call a small formatting helper inside braces, such as `{formatPrice(workshop.seatPrice)}`. Keep helpers used during rendering predictable: the same input should produce the same output, and the helper should not change data, save a record, or make a network request.

When a line of JSX becomes difficult to scan, calculate the value above `return` and give it a name. For example, `const isFull = workshop.seatsLeft === 0` explains the condition better than repeating the comparison in several places.

---

## Put expressions in attributes

Curly braces also provide dynamic attribute values. Quotes mean fixed text; braces mean evaluate JavaScript:

```jsx
const cardClass = workshop.featured
  ? 'workshop-card workshop-card--featured'
  : 'workshop-card';

<article
  className={cardClass}
  data-workshop-id={workshop.id}
  aria-labelledby="workshop-title"
>
  <h2 id="workshop-title">{workshop.title}</h2>
</article>
```

`className={cardClass}` reads a variable. `aria-labelledby="workshop-title"` is a fixed string, so quotes are appropriate. Use a boolean expression for boolean attributes:

```jsx
<button disabled={workshop.seatsLeft === 0}>Reserve a place</button>
```

For event attributes, pass a function reference so React can call it after the event. `onClick={saveReservation}` passes the function. `onClick={saveReservation()}` calls it immediately while rendering. Event handling is a separate topic, but this distinction is useful whenever a JSX attribute expects a callback.

---

## Choose conditional output deliberately

Use a ternary when the UI should show one result or another:

```jsx
<p>
  {workshop.seatsLeft === 0
    ? 'This workshop is full'
    : `${workshop.seatsLeft} seats remain`}
</p>
```

Both sides of the ternary are expressions, so the result is a string. For a single optional element, `&&` can be concise:

```jsx
{workshop.featured && <p className="badge">Featured workshop</p>}
```

The right side appears only when `workshop.featured` is true. Make sure the left side is a boolean condition, not a number that can be zero:

```jsx
{workshop.seatsLeft && <p>Seats are available</p>}
```

If `seatsLeft` is `0`, JavaScript returns `0` from this expression, and React displays that zero. Write the intended comparison instead:

```jsx
{workshop.seatsLeft > 0 && <p>Seats are available</p>}
```

Use a ternary for an explicit empty state such as “No workshops yet”. Use `&&` when the desired false result is simply no element.

---

## Distinguish zero, false, and missing values

The result of an expression affects what the user sees:

| Expression result | Typical JSX output |
| --- | --- |
| A string | The text in the string. |
| A number, including `0` | The number as visible text. |
| `true`, `false`, `null`, or `undefined` | No visible text node. |
| A plain object | An error if used as a text child. |

Do not rely on `false` disappearing when a user needs an explanation. Show a clear message with a ternary:

```jsx
<p>{isRegistered ? 'You are registered' : 'Registration is not complete'}</p>
```

Choose `??` or `||` based on what counts as missing. Nullish coalescing `??` uses the fallback only for `null` or `undefined`, so it preserves valid values such as `0` and an empty string:

```jsx
const price = workshop.seatPrice ?? 0;
const description = workshop.description ?? 'Details are coming soon.';
```

Logical OR `||` uses the fallback for any falsy value, including `0`, `false`, and `''`. That can be useful when an empty label should count as missing, but it can accidentally replace a legitimate zero price. If zero is valid, use `??` or an explicit condition.

---

## Build a data-driven workshop card

Put this example in `src/App.jsx` in the React app from the setup chapters. It calculates the price and seat message before returning JSX, then uses expressions for the visible values and class name.

```jsx
import './App.css';

const workshop = {
  id: 'weather-dashboard',
  title: 'Build a weather dashboard',
  instructor: 'Mira',
  seatPrice: 0,
  seatsLeft: 2,
  featured: true,
  description: null,
};

function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

function formatAvailability(seatsLeft) {
  if (seatsLeft === 0) {
    return 'This workshop is full';
  }

  const seatWord = seatsLeft === 1 ? 'seat remains' : 'seats remain';
  return `${seatsLeft} ${seatWord}`;
}

export default function App() {
  const cardClass = workshop.featured
    ? 'workshop-card workshop-card--featured'
    : 'workshop-card';
  const priceLabel = formatPrice(workshop.seatPrice);
  const availability = formatAvailability(workshop.seatsLeft);
  const description = workshop.description ?? 'Workshop details are coming soon.';

  return (
    <main className="page">
      <article
        className={cardClass}
        data-workshop-id={workshop.id}
        aria-labelledby="workshop-title"
      >
        {workshop.featured && <p className="badge">Featured</p>}
        <h1 id="workshop-title">{workshop.title}</h1>
        <p>Hosted by {workshop.instructor}</p>
        <p>{priceLabel} per person</p>
        <p>{availability}</p>
        <p>{description}</p>
      </article>
    </main>
  );
}
```

Add these styles to `src/App.css` or adapt the class names to your existing stylesheet:

```css
.page {
  width: min(42rem, calc(100% - 2rem));
  margin: 2rem auto;
}

.workshop-card {
  padding: 1.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 1rem;
  background: #fff;
  color: #172033;
}

.workshop-card--featured {
  border-color: #2563eb;
}

.badge {
  color: #1d4ed8;
  font-weight: 700;
}
```

Run the app with `npm run dev` and open the local address from the terminal. The card should show a formatted zero price, “2 seats remain”, a featured label, and the fallback description. Change `seatPrice` to `250`, `seatsLeft` to `0`, and `featured` to `false`. The displayed values and class should update. The zero price remains zero because it is formatted directly instead of being replaced by a truthy fallback.

---

## Fix common expression mistakes

| Symptom | Cause | Better approach |
| --- | --- | --- |
| The page prints `0` before an optional message | A numeric value was used directly with `&&`. | Compare it first, such as `seatsLeft > 0 && ...`. |
| A variable name appears literally in the page | The braces were put inside quotes. | Use `title={workshop.title}` for a value, and quotes for fixed text. |
| React reports that an object is not a valid child | The whole object was placed between JSX tags. | Render a property or format the data into text. |
| A price of zero changes to a default price | `||` treats zero as missing. | Use `??` if only `null` and `undefined` mean missing. |
| A save or request runs as soon as the screen renders | A side-effecting function was called in a JSX expression. | Calculate display values during render; pass event handlers as function references. |
| A JSX expression has an `if` syntax error | `if` is a statement, not an expression. | Compute a variable before `return` or use a ternary for a small choice. |

---

## Practice

1. Change the workshop's instructor and render the name in a sentence.
2. Format the zero price, then try a positive price. Confirm that both are displayed as currency.
3. Make the seat message handle zero, one, and several seats with correct wording.
4. Add an optional `location` field. Use `??` to show “Location to be announced” when it is missing.
5. Add a conditional “Popular” label and test both values of `featured`.

Check your result by editing the values in the data object. You should not need to rewrite the JSX structure for each workshop.

---

## Quick self-check

1. What does `{workshop.title}` do inside an `<h1>`?
2. Why should a display helper avoid changing data or making a request?
3. What appears for `{0 && <p>Available</p>}`?
4. Which preserves a price of zero as a value, `??` or `||`?
5. What is the difference between `onClick={save}` and `onClick={save()}`?

**Answers:** It evaluates the property and renders its text. Rendering can happen more than once, so changing data or making a request there can cause repeated side effects. The expression evaluates to `0`, which React displays. `??` preserves zero. The first passes the function to be called later; the second calls it immediately while rendering.

---

## Summary

- Curly braces let JSX evaluate a JavaScript expression in content or an attribute value.
- Render useful values such as object properties, calculations, and pure formatting results.
- Calculate complex display values before `return` so JSX stays easy to scan.
- Use a ternary when both outcomes need content and a boolean `&&` condition for optional content.
- Compare numbers before using them with `&&`, because zero can appear on the page.
- Use `??` when only `null` and `undefined` mean missing; use `||` only when all falsy values should use the fallback.
- Do not run side effects while rendering or call an event handler instead of passing its function.

You can now connect changing JavaScript data to JSX and choose expressions that produce the interface you intend.

<hr>

<a href="016-jsx-in-react.md"><img align="left" src="nav/previous-jsx-expressions.svg" alt="&#8592; Previous: JSX in React"></a>
<a href="018-jsx-attributes-in-react.md"><img align="right" src="nav/next-jsx-attributes.svg" alt="Next: JSX attributes in React &#8594;"></a>
<p align="center"><strong>|</strong></p>
<hr clear="all">
