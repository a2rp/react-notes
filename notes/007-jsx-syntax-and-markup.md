# 007 - JSX Syntax and Markup

> **Level:** Beginner · **Stage:** Foundations · **Prerequisites:** Topics 003-006
>
> **Core idea:** JSX is JavaScript syntax for describing a tree of UI elements. It looks like HTML, but it follows JavaScript and JSX rules, and a development tool transforms it before the browser runs the application.

## Learning objectives

By the end of this chapter, you should be able to:

- Explain what JSX is and how it relates to JavaScript, React, and the browser DOM.
- Read and write a JSX expression inside a function component.
- Group sibling markup into one returned JSX expression without adding an unnecessary DOM wrapper.
- Properly nest and close JSX tags, including self-closing elements.
- Distinguish built-in HTML/SVG tags from React component names.
- Convert common HTML attributes to their JSX forms, including `className` and `htmlFor`.
- Add comments and readable whitespace without accidentally creating text nodes.
- Recognize common JSX parse errors and fix them systematically.

---

## Prerequisites

Read topics 003-006 first. You should understand that React describes UI, React DOM renders a web UI into the browser DOM, and a project toolchain transforms JSX. You should also be able to read JavaScript functions, imports, return statements, and basic HTML elements.

Topic 008 focuses on JavaScript expressions, dynamic attributes, and escaping. Topic 009 covers JSX styles, event props, and DOM properties. Topic 010 studies Fragments and ways to return multiple elements. This chapter introduces the syntax needed to read those topics.

---

## Theory notes

### JSX is a syntax extension, not HTML and not React itself

JSX lets you write HTML-like markup inside JavaScript. React developers commonly use it to describe the elements a component should render, but JSX and React are separate concepts:

- **JavaScript** is the programming language used to define values, functions, and application logic.
- **JSX** is an optional syntax extension that represents markup-like element descriptions inside JavaScript source.
- **React** uses components and element descriptions to model UI.
- **React DOM** connects React's UI model to the browser DOM.
- **A compiler or build tool** transforms JSX into JavaScript the configured runtime can execute.

The browser does not understand JSX syntax by itself. A browser cannot execute a source file containing `<h1>Hello</h1>` in the middle of ordinary JavaScript unless a tool has transformed it first. Modern React project setups configure this step for you. Topic 006 explains how to identify the project toolchain that performs it.

JSX is optional. React elements can be created through JavaScript APIs without writing JSX, but JSX is concise and widely used in React projects. In everyday work, follow the syntax already used by the selected framework or build tool.

### A component can return JSX

A function component is a JavaScript function. Its return value can be a JSX expression that describes the UI for the current render.

~~~jsx
function Welcome() {
  return <h1>Welcome to React</h1>;
}
~~~

Here, `<h1>Welcome to React</h1>` is JSX. It is not a string containing HTML, and it does not imperatively create a browser node at the exact point where JavaScript reads the function. The toolchain transforms the JSX, React evaluates the component as part of rendering, and the renderer updates the browser DOM.

JSX expressions can be nested as children, assigned to variables, or returned by functions. Most application code places the UI description in the return value of a component so the relationship between the component and its rendered markup is easy to see.

### A return statement needs one expression

JavaScript functions return one expression at a time. This is invalid because the return contains two adjacent JSX elements with no expression connecting them:

~~~jsx
function Profile() {
  return (
    <h1>Ada Lovelace</h1>
    <p>Mathematician and writer</p>
  );
}
~~~

Group the siblings inside a single parent element:

~~~jsx
function Profile() {
  return (
    <section>
      <h1>Ada Lovelace</h1>
      <p>Mathematician and writer</p>
    </section>
  );
}
~~~

If an extra DOM element would have no semantic or styling purpose, a Fragment can group the siblings without adding a wrapper node:

~~~jsx
function Profile() {
  return (
    <>
      <h1>Ada Lovelace</h1>
      <p>Mathematician and writer</p>
    </>
  );
}
~~~

The short Fragment syntax `<>...</>` is introduced here; topic 010 covers Fragment behavior and other ways to return collections. A real parent such as `<main>`, `<section>`, or `<article>` is preferable when it correctly describes the content. Do not add a meaningless `<div>` just to make the parser accept the markup.

### JSX tags must be correctly nested and closed

JSX requires balanced, properly nested tags. An opening tag must have a matching closing tag, and nested tags must close in reverse order from how they opened.

~~~jsx
<p>This paragraph has <strong>emphasized text</strong>.</p>
~~~

This is misnested and will fail to parse:

~~~jsx
<p>This paragraph has <strong>emphasized text</p></strong>
~~~

Some HTML elements have no children and are known as void elements. In JSX, write them as self-closing tags with a slash before `>`:

~~~jsx
<img src="/images/portrait.webp" alt="Portrait of Ada" />
<br />
<input type="email" />
~~~

Elements with children use both an opening and closing tag:

~~~jsx
<button type="button">Save changes</button>
~~~

In JSX, do not leave off a closing tag just because a browser's HTML parser would infer one. If an element has no children, close it explicitly. This makes boundaries clear to the JSX parser and to the next person reading the code.

### JSX nesting should still form meaningful HTML

Valid JSX syntax does not guarantee good or valid HTML semantics. Use elements according to their meaning and permitted content. For example, paragraphs should contain phrasing content, not a nested section or another paragraph. A button should not contain another interactive button.

Browsers may repair invalid HTML structures while parsing a document, so a UI that appears to work locally can still behave unexpectedly or cause server-rendered markup mismatches. Choose semantic elements for their role, not only for their default appearance. Topics 097-099 cover accessibility in greater depth.

### Built-in tags and React components use different capitalization

In normal JSX, lowercase names such as `<main>`, `<button>`, and `<svg>` refer to built-in host elements. A name that starts with an uppercase letter refers to a JavaScript variable, usually a React component.

~~~jsx
function Greeting() {
  return <p>Hello!</p>;
}

function Page() {
  return (
    <main>
      <Greeting />
    </main>
  );
}
~~~

`<Greeting />` uses the component function named `Greeting`. If you wrote `<greeting />`, JSX would treat the lowercase name as an intrinsic tag name rather than read the `Greeting` variable. Use PascalCase for component declarations and component tags.

Component tags can have children too:

~~~jsx
function Notice() {
  return <aside>Changes saved.</aside>;
}

function Page() {
  return (
    <Notice>
      This is child content supplied by the caller.
    </Notice>
  );
}
~~~

This example only demonstrates that component syntax can contain nested markup. Whether and how a component uses its children is part of its API, covered in topic 016.

### JSX attributes resemble HTML attributes, with important differences

JSX tags can have attributes before their closing angle bracket. The overall shape resembles HTML, but JSX attribute names and values follow JavaScript and React conventions.

~~~jsx
<img
  src="/images/portrait.webp"
  alt="Portrait of Ada"
  className="portrait"
/>
~~~

Static string values are usually surrounded by quotes. A JavaScript value can be supplied with braces, such as `src={imageUrl}`. Topic 008 explains the distinction, expressions, and safe value handling in detail.

Common HTML-to-JSX attribute changes include:

| HTML attribute | JSX form | Reason or note |
| --- | --- | --- |
| `class` | `className` | Avoids the JavaScript keyword and uses the DOM property convention |
| `for` on a label | `htmlFor` | Uses the corresponding DOM property name |
| `tabindex` | `tabIndex` | Uses camelCase property naming |
| `readonly` | `readOnly` | Uses camelCase property naming |
| `stroke-width` in SVG | `strokeWidth` | Many SVG props use camelCase in JSX |
| `aria-label` | `aria-label` | Keep the standard dashed form |
| `data-state` | `data-state` | Keep the standard dashed form |

The rule is not "rewrite every attribute." Many React DOM props use camelCase, while `aria-*` and `data-*` attributes retain their dashed spelling. Consult the React DOM component reference when an attribute is unfamiliar. Topic 009 covers additional DOM properties and event props.

### Text between tags is content; JavaScript uses braces

Text written directly between JSX tags becomes child content:

~~~jsx
<p>JSX describes a user interface.</p>
~~~

Curly braces let a JSX expression refer to JavaScript. This is a small preview of topic 008:

~~~jsx
function Greeting() {
  const name = 'Ada';

  return <p>Hello, {name}.</p>;
}
~~~

The braces contain a JavaScript expression. They are not part of the text that appears in the browser. A quote around an attribute value creates a literal string, while braces read a JavaScript value:

~~~jsx
<img alt="Portrait" src="/images/portrait.webp" />
~~~

Here `alt` and `src` receive string values. Dynamic values use JSX expression syntax, for example `src={imageUrl}`. Do not put braces inside quotes: `src="{imageUrl}"` is just the literal string `{imageUrl}`.

JSX does not treat a string containing HTML tags as markup. For example, a string child that contains `"<strong>Hello</strong>"` is rendered as text, not interpreted as a `<strong>` element. Raw HTML insertion is a separate, security-sensitive API and is outside the scope of this chapter.

### Use the right comment syntax

Outside JSX markup, use ordinary JavaScript comments:

~~~jsx
// This is a JavaScript comment.
function Heading() {
  return <h1>About this project</h1>;
}
~~~

Inside JSX children, use a JavaScript comment expression wrapped in braces:

~~~jsx
function Heading() {
  return (
    <section>
      {/* The heading identifies this section. */}
      <h1>About this project</h1>
    </section>
  );
}
~~~

HTML comment syntax such as `<!-- comment -->` cannot be placed directly inside JSX. The JSX parser sees it as invalid markup. Prefer removing unnecessary comments; when a comment helps explain the UI, use `{/* ... */}` between children.

### Whitespace in JSX is not source-code formatting

Indentation makes JSX easier to read, but the whitespace used to format source is not always copied literally into the rendered page. JSX transforms trim or normalize many line breaks and indentation around text. Put prose in a text node or component that clearly expresses the intended sentence.

When separate inline JSX pieces need a visible space, include the space intentionally. For example, when a sentence is split around a nested element:

~~~jsx
<p>Hello,{' '}<strong>{firstName}</strong>!</p>
~~~

The expression `{' '}` is a JavaScript string containing one space. In ordinary text, a literal space in the same text node is often simpler. Use `<br />` only when a line break is meaningful content, not as a tool for spacing or layout.

### Parentheses make multiline JSX easier to read

Parentheses are not mandatory around every JSX return value. They are a common style for multiline markup:

~~~jsx
function ArticleTitle() {
  return (
    <header>
      <p className="eyebrow">Getting started</p>
      <h1>Build your first interface</h1>
    </header>
  );
}
~~~

The opening parenthesis keeps the multiline expression visually connected to `return`. This also avoids a JavaScript automatic semicolon insertion pitfall: if a newline immediately follows `return`, JavaScript can treat the function as returning `undefined` before it reaches the JSX on the next line.

~~~jsx
function BrokenTitle() {
  return
    <h1>This is not returned</h1>;
}
~~~

Keep the returned expression on the same line as `return`, or use parentheses as in the earlier examples. A formatter can help maintain consistent indentation, but it cannot choose the right semantic element or fix an incorrect component structure for you.

### A complete markup example

This component combines a semantic element, nested content, JSX attributes, a component, and a text expression:

~~~jsx
function ContactCard() {
  const contactName = 'Ada Lovelace';

  return (
    <article className="contact-card">
      <img
        className="contact-card__portrait"
        src="/images/ada-lovelace.webp"
        alt="Portrait of Ada Lovelace"
      />
      <div className="contact-card__details">
        <h2>{contactName}</h2>
        <p>Mathematician and writer</p>
        <a href="mailto:ada@example.com">Send an email</a>
      </div>
    </article>
  );
}

export default function ContactsPage() {
  return (
    <main>
      <h1>Contacts</h1>
      <ContactCard />
    </main>
  );
}
~~~

Things to notice:

- `ContactsPage` and `ContactCard` start with uppercase letters because they are component names.
- `main`, `article`, `img`, `div`, `h2`, `p`, and `a` are lowercase host elements.
- The article is one root JSX element for `ContactCard`; its child elements are nested inside it.
- The image has meaningful alternative text because it conveys a portrait. If an image were decorative, its alternative text choice would be different.
- `className` is the JSX form used for CSS classes.
- `{contactName}` inserts a JavaScript value into the text content.
- The quote-delimited `href` is a literal string. URL validation and untrusted values require more care than this fixed example.

Do not treat this sample as a requirement to use `div` wrappers or a particular CSS naming scheme. Choose markup and classes that match the feature and the project's conventions.

### JSX is transformed by the project's toolchain

The JSX compiler reads the JSX syntax and emits JavaScript calls understood by the configured runtime. Modern React tooling commonly uses the automatic JSX runtime, so source files generally do not need to import React just to write JSX. Other project configurations or JSX runtimes can differ.

The transformed output is an implementation detail. In application code, write the JSX your team can maintain rather than manually writing compiler output. When the tool reports a JSX parse error, identify the source file and line, then check tag boundaries, return grouping, quotes, braces, and the file's JSX support.

File extensions such as `.jsx` and `.tsx` are common conventions that tell editors and tools to expect JSX syntax. Some configurations also allow JSX in `.js` or other files. The selected toolchain determines supported extensions; use the project's existing convention.

### Converting HTML markup to JSX

When moving a small piece of HTML into a component, use a deliberate conversion pass:

1. **Choose a meaningful root.** Wrap sibling elements in one semantic element or a Fragment.
2. **Close every element.** Add closing tags for elements with children and `/>` for void elements.
3. **Nest tags correctly.** Make sure inner elements close before their parents.
4. **Rename JSX attributes.** Common changes include `class` to `className` and label `for` to `htmlFor`; retain `aria-*` and `data-*` spelling.
5. **Check attribute values.** Put literal strings in quotes and JavaScript expressions in braces.
6. **Use component capitalization.** Custom React component identifiers begin with an uppercase letter.
7. **Review semantics and accessibility.** Add labels, meaningful alternative text, and appropriate elements based on what the content does.
8. **Run the project's checks.** Let its JSX compiler, linter, and tests identify remaining syntax or project-specific issues.

For example, a small HTML form fragment:

~~~html
<div class="email-field">
  <label for="email">Email</label>
  <input id="email" type="email" required>
</div>
~~~

becomes JSX with the React DOM prop names and explicit void-element closure:

~~~jsx
<div className="email-field">
  <label htmlFor="email">Email</label>
  <input id="email" type="email" required />
</div>
~~~

The `id` and `htmlFor` values must match so the label is associated with the input. The `required` boolean attribute communicates that the field is required; input behavior and validation are covered in later form topics.

An HTML-to-JSX converter can help with large mechanical changes, but it cannot decide whether a heading hierarchy, button, link, label, or image alternative is appropriate. Review converted code as application code.

---

## Example walkthrough: build a small page structure

Start with the content you want to describe:

- A page has one main region.
- The main region has a heading.
- A contact card contains a name, role, and email link.

Translate that content into a component tree:

~~~jsx
function ContactCard() {
  return (
    <article>
      <h2>Ada Lovelace</h2>
      <p>Mathematician and writer</p>
      <a href="mailto:ada@example.com">Email Ada</a>
    </article>
  );
}

export default function ContactsPage() {
  return (
    <main>
      <h1>Contacts</h1>
      <ContactCard />
    </main>
  );
}
~~~

Read it from the outside in. `ContactsPage` describes the page. Its `<main>` contains the page heading and the `ContactCard` component. The card describes one article. HTML-like built-in tags are lowercase, while React component tags use the component's capitalized JavaScript name.

Now extend the card with a class and a static image:

~~~jsx
function ContactCard() {
  return (
    <article className="contact-card">
      <img
        className="contact-card__portrait"
        src="/images/ada-lovelace.webp"
        alt="Portrait of Ada Lovelace"
      />
      <h2>Ada Lovelace</h2>
      <p>Mathematician and writer</p>
    </article>
  );
}
~~~

If the JSX fails to compile, check that the component's root is grouped, the `img` closes with `/>`, all quotes are paired, and `className` is spelled correctly. If it compiles but the image is missing, inspect the browser's Network panel and confirm the URL matches the tool's asset path rules. Topic 006 explains imported assets versus public files.

---

## Common mistakes and useful corrections

| Mistake | Why it fails or misleads | Correction |
| --- | --- | --- |
| Returning adjacent sibling tags | They form multiple JSX expressions rather than one returned expression | Wrap the siblings in a semantic parent or Fragment |
| Leaving off a closing tag | JSX requires explicit tag boundaries | Close normal elements or self-close void elements |
| Using `<img>` without a slash | JSX does not accept an unclosed void tag | Write `<img />` |
| Closing nested tags in the wrong order | JSX requires properly nested markup | Close inner tags before outer tags |
| Writing `class="card"` | The JSX form for a class attribute is `className` | Use `className="card"` |
| Writing `for="email"` on a label | The usual JSX prop is `htmlFor` | Use `<label htmlFor="email">` |
| Changing `aria-label` to `ariaLabel` | ARIA attributes keep their standard dashed spelling | Keep `aria-label`; also retain `data-*` names |
| Writing `<contactCard />` for a React component | Lowercase JSX names are treated as host tag names | Name and use the component `ContactCard` |
| Putting a JavaScript value inside quotes | Quotes create a literal string, not an expression | Use braces, such as `alt={description}` |
| Putting braces inside a quoted value | `"{name}"` is just literal text | Use `title={name}` when a JavaScript value is intended |
| Using `<!-- comment -->` inside JSX | HTML comment syntax is not JSX syntax | Use `{/* comment */}` between JSX children |
| Putting markup on the line after `return` | JavaScript can insert a semicolon after `return` | Keep the expression after `return` or wrap a multiline expression in parentheses |
| Assuming JSX is supported by every `.js` file | JSX parsing depends on the toolchain and file configuration | Follow the project's file-extension convention and compiler setup |
| Assuming a JSX string is parsed as HTML | Ordinary string children are text, not markup | Render actual JSX elements or use a carefully reviewed HTML API only when required |
| Using `<br />` to create layout spacing | A line break is content, not a spacing system | Use CSS for layout and spacing; use a break only for meaningful content breaks |
| Choosing tags only for their default visual style | Visual appearance does not determine semantic meaning | Choose elements based on content and interaction, then style them with CSS |

---

## Q&A review

### 1. What does JSX stand for and what does it do?

JSX is a JavaScript syntax extension used to describe markup-like UI structures in JavaScript source. A tool transforms it into JavaScript that the configured runtime can process.

### 2. Is JSX the same as HTML?

No. JSX resembles HTML, but it follows JavaScript syntax and JSX-specific rules. It requires explicitly closed and correctly nested tags, uses JavaScript expressions in braces, and uses React DOM prop conventions such as `className`.

### 3. Is JSX the same thing as React?

No. JSX is syntax. React is a library for describing and rendering UI with components. They are commonly used together, but neither term means the other.

### 4. Can React be used without JSX?

Yes. JSX is optional. React elements can be described using JavaScript APIs, but JSX is a convenient and widely adopted syntax for most React source code.

### 5. Does the browser execute JSX directly?

No. The browser needs JavaScript it can execute. A compiler or build tool transforms JSX before the browser runs the application.

### 6. Why can a component not return two adjacent JSX tags?

The function's return statement needs one expression. Adjacent JSX tags are not one expression by themselves. Put them inside a parent element or Fragment, or use an array when deliberately working with a collection and its key requirements.

### 7. Does the parent have to be a `div`?

No. Use the semantic parent that fits the content, such as `main`, `section`, or `article`. If no extra DOM element is appropriate, use a Fragment.

### 8. What is a Fragment?

A Fragment groups sibling JSX elements without adding a wrapper DOM element. Its short form is `<>...</>`. Topic 010 covers Fragments and grouped return values in detail.

### 9. Why does JSX require tags to be closed?

The JSX syntax uses explicit boundaries so the compiler can parse the element tree reliably. Close elements with children using a matching closing tag and self-close elements with no children.

### 10. What is the difference between `<input />` and `<Input />`?

In typical JSX, lowercase `<input />` describes a built-in browser element. Uppercase `<Input />` refers to a JavaScript variable, normally a React component named `Input`.

### 11. Why is `className` used instead of `class`?

React DOM's JSX prop convention uses the DOM property name `className`. It is passed through the component prop system and results in a CSS class on the rendered element.

### 12. Why is a label's `for` attribute written `htmlFor`?

`htmlFor` is the JSX prop corresponding to the DOM property used to associate a label with an element. Its value should match the labeled form control's `id`.

### 13. Should I camelCase `aria-label` and `data-state`?

No. Keep the standard dashed names for `aria-*` and `data-*` attributes. Many other React DOM props use camelCase.

### 14. How do I include a variable in JSX text?

Put a JavaScript expression inside curly braces, such as `<h1>Hello, {name}</h1>`. Topic 008 covers expressions and attribute values more deeply.

### 15. What does `src="{imageUrl}"` mean?

It is a literal string containing braces. To read the JavaScript variable, use `src={imageUrl}` without quotation marks around the braces.

### 16. How do I write a comment between JSX elements?

Use a JavaScript comment inside a JSX expression: `{/* explanation */}`. Ordinary JavaScript comments work outside the JSX markup, but HTML comments do not work directly inside JSX.

### 17. Does indentation in JSX determine the rendered layout?

No. Indentation is for source readability. Whitespace around JSX text is normalized in many cases. Use CSS for layout, and represent meaningful text spacing or line breaks explicitly.

### 18. Why use parentheses around a multiline return value?

Parentheses make the returned expression easy to read and avoid a newline immediately after `return`, where JavaScript's automatic semicolon insertion could cause the function to return `undefined`.

### 19. Is a string containing `<strong>` rendered as a strong element?

No. A string child is text. JSX element syntax such as `<strong>Important</strong>` describes an element. Rendering raw HTML is a separate and security-sensitive operation.

### 20. Does valid JSX guarantee accessible or valid HTML?

No. JSX parsing checks syntax, not whether the chosen elements are semantically suitable, accessible, or valid in that nesting context. Review labels, alternative text, heading structure, keyboard interactions, and element semantics.

### 21. Must the file extension be `.jsx`?

No. `.jsx` is common for JavaScript files containing JSX and `.tsx` is common for TypeScript with JSX, but toolchains can support other extensions. Follow the project configuration.

### 22. Should I learn the generated output of the JSX compiler?

Understand that transformation happens, but usually do not write the generated calls by hand. Work in JSX source and inspect compiled output only when debugging a toolchain issue.

---

## Practice task

Create a small `ProfileCard` component in the project's existing style. Do not change the build tool or add a new dependency.

1. Return one semantic root element that represents a profile card.
2. Include a heading, a short description, a link, and an image with appropriate alternative text.
3. Add a CSS class to the root and image using `className`.
4. Use a Fragment only if you need to group siblings without a meaningful wrapper.
5. Add one short JSX comment only if it explains a non-obvious choice.
6. Run the project's development server or relevant check and fix all JSX errors.
7. Inspect the browser DOM and verify that the result has the intended element structure and content.

You have completed the exercise when you can explain which names refer to built-in tags, which refer to React components, and why every tag is nested and closed as written.

---

## Related topics

- [006 - Project files, scripts, and the development server](006-project-files-scripts-and-dev-server.md)
- [008 - JavaScript expressions, attributes, and escaping in JSX](008-jsx-expressions-attributes-and-escaping.md)
- [009 - JSX styles, event props, and DOM properties](009-jsx-styles-events-and-dom-properties.md)
- [010 - Fragments and returning multiple elements](010-fragments-and-multiple-elements.md)
- [013 - Function components and component naming](013-function-components-and-naming.md)
- [014 - Props and passing data](014-props-and-passing-data.md)
- [016 - The children prop and nested content](016-children-prop-and-nested-content.md)
- [097 - Semantic HTML and accessible React components](097-semantic-html-and-accessible-components.md)

---

## Official references

- [React: Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx)
- [React: JavaScript in JSX with Curly Braces](https://react.dev/learn/javascript-in-jsx-with-curly-braces)
- [React: Quick Start](https://react.dev/learn)
- [React: React DOM components](https://react.dev/reference/react-dom/components)
- [React: Fragments](https://react.dev/reference/react/Fragment)

---
