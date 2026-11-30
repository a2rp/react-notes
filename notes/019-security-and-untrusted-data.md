# 019 - Security and Untrusted Data

> **Level:** Beginner - **Section:** Organize and ship an application - **Prerequisites:** Chapters 002-018 and basic HTTP concepts
>
> **Goal:** Render user-controlled data safely in React and understand which security checks must happen on the server.

## What you will learn

- What counts as untrusted input and how cross-site scripting (XSS) can affect users.
- Why normal JSX text is safer than injecting raw HTML.
- How to handle user-provided URLs, rich text, form input, and uploaded files.
- Why client-side checks, hidden buttons, and route guards are not authorization.
- How to keep secrets and session data out of browser code.
- What the React UI must know about CSRF, CORS, error messages, and dependencies.

---

## 1. Treat data from outside your code as untrusted

Untrusted data is any value your application does not fully control. It includes:

- Text from a form, profile, comment, or uploaded file.
- URL path segments, query parameters, and fragments.
- API responses, even when the request went to your own backend.
- Content imported from another service, a database, or a Markdown editor.
- Values sent to a Server Function or API endpoint by a browser.

Data does not become safe because it came from a logged-in user, was stored in your database, or passed through a React prop. It remains untrusted when it is rendered, used as a URL, used in a query, or sent to another service.

The key question is: **What will interpret this value?** A plain-text node, HTML parser, URL loader, SQL engine, shell, and CSS parser each interpret input differently. Use the safe API and validation rules for the destination. Do not try to make every input safe with one generic `escape()` function.

---

## 2. Render ordinary text through JSX

For ordinary user text, render it as text. React escapes text content and ordinary attribute values so strings are displayed as data instead of being interpreted as markup.

~~~jsx
function Comment({ comment }) {
  return <p>{comment.text}</p>;
}
~~~

If `comment.text` contains characters that look like HTML, this renders them as visible text. Do not manually HTML-encode the value before putting it in JSX. Double encoding can make normal content display incorrectly.

Keep element names, attribute names, and event handlers in your source code. Do not build JSX by turning user strings into component names, event handler code, or arbitrary DOM attributes. A string from a user should not decide which code the browser executes.

React's normal escaping is valuable protection, but it does not make every possible use of a string safe. URLs, raw HTML, CSS, and server queries need their own controls.

---

## 3. Treat raw HTML as a high-risk exception

`dangerouslySetInnerHTML` bypasses React's normal text rendering and writes raw HTML to the DOM. Passing an untrusted comment or API response to it can create an XSS vulnerability.

~~~jsx
function UnsafeComment({ comment }) {
  // Do not do this with user-controlled HTML.
  return <div dangerouslySetInnerHTML={{ __html: comment.html }} />;
}
~~~

If the product must display user-authored rich HTML, use a maintained HTML sanitizer configured for the content you allow. Keep the sanitizer updated, sanitize as close as practical to the point where HTML is rendered, and do not modify sanitized HTML afterward in a way that reintroduces unsafe markup.

~~~jsx
import DOMPurify from "dompurify";

function safeMarkup(untrustedHtml) {
  return { __html: DOMPurify.sanitize(untrustedHtml) };
}

function RichComment({ comment }) {
  const markup = safeMarkup(comment.html);
  return <div dangerouslySetInnerHTML={markup} />;
}
~~~

This is an example of the pattern, not a complete rich-text security policy. Install and configure a sanitizer that is supported in the runtime where sanitization occurs. For server rendering, follow the sanitizer's server-side guidance rather than assuming a browser-only package works in Node. If the product only needs bold text, links, or paragraphs, consider storing structured data or Markdown and rendering known React elements instead of accepting arbitrary HTML.

Do not use regular expressions or a list of forbidden words as an HTML sanitizer. Browsers parse complex HTML, and a hand-written filter can miss executable markup. A sanitizer is also not a reason to accept every tag or attribute; allow only the formatting the product actually needs.

---

## 4. Validate URLs before using untrusted values as links

An `href` or `src` value is not just displayed text. The browser can interpret the URL scheme and navigate to or load a resource. Do not assume normal JSX escaping makes an arbitrary user-provided URL safe.

For a feature that accepts absolute external links, parse the URL and allow only the schemes the product supports. For example, this helper accepts HTTPS links:

~~~js
function getSafeExternalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
~~~

~~~jsx
function ProfileLink({ website }) {
  const href = getSafeExternalUrl(website);

  if (!href) {
    return null;
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      Visit website
    </a>
  );
}
~~~

The allowed schemes and hosts depend on the feature. A list of trusted partner sites should also check the parsed hostname against an allowlist. For internal navigation, use known route paths and encode individual query parameter values with `URLSearchParams` or the router's API. Encoding a URL parameter is not the same as validating a complete URL.

If a user can supply a redirect destination such as `returnTo`, allow only expected local paths or known hosts. Otherwise, your app may send a person to a convincing but unrelated site after login.

---

## 5. Validate input for the business rule, on both sides

Browser validation makes forms easier to use. HTML attributes such as `required`, `type="email"`, `min`, and `maxLength` can give immediate feedback. Client-side JavaScript can also show a field-specific message before submission.

~~~jsx
function SignupEmailField({ email, onEmailChange }) {
  return (
    <label>
      Email address
      <input
        type="email"
        name="email"
        autoComplete="email"
        required
        maxLength={254}
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
      />
    </label>
  );
}
~~~

Client-side validation can be disabled or bypassed. The server must validate every request again before saving or acting on its data. Check the expected type, length, allowed values, numeric ranges, and relationships between fields. Reject values that do not satisfy the actual business rule, and return a useful field error without exposing internal details.

Validation is different from output encoding and authorization:

| Check | Purpose | Example |
| --- | --- | --- |
| Validation | Decide whether input has an allowed shape or meaning | A quantity is an integer from 1 to 20 |
| Output encoding or sanitization | Keep data safe for the context where it is displayed | Render a comment as text or sanitize allowed rich HTML |
| Authorization | Decide whether this user may perform this action on this resource | Confirm the current user can edit this profile ID |

Validation helps reject unexpected input, but it does not replace safe rendering. A valid-looking string can still be dangerous when used in the wrong context.

---

## 6. Enforce authentication and authorization on the server

**Authentication** establishes who the user is. **Authorization** checks what that user is allowed to do. React can hide an edit button or redirect someone away from a page, but browser code is under the user's control. Those UI choices are for experience, not access control.

Every API endpoint and Server Function that reads private data or changes data must enforce the relevant checks on the server:

1. Validate the request shape and values.
2. Identify the current authenticated user from trusted server-side session data.
3. Check that user is authorized for this action and this specific resource.
4. Perform the operation only after the checks pass.
5. Return only data the user is allowed to receive.

~~~js
async function updateProfile(input, request) {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Check the submitted fields." };
  }

  const user = await getAuthenticatedUser(request);
  if (!user || user.id !== parsed.data.profileId) {
    return { ok: false, message: "You cannot update this profile." };
  }

  await database.profiles.update(parsed.data.profileId, {
    displayName: parsed.data.displayName,
  });

  return { ok: true };
}
~~~

The schema, session lookup, database, and response format are placeholders for the project's server stack. The important part is that validation and permission checks happen in code the client cannot skip. Never authorize an update only because the UI hid the button or because the client sent the user's ID.

---

## 7. Keep secrets out of browser code

Anything included in a client-side JavaScript bundle can be inspected by users. Do not put database passwords, private API keys, signing keys, or server credentials in React source code or in client-exposed environment variables.

In Vite, variables prefixed with `VITE_` are exposed to client-side code after bundling. A public API base URL can be configured this way; a private API key cannot safely be kept there. Other tools use different prefixes and rules, so check the framework's documentation.

~~~env
# Safe to expose if it is meant to be public configuration.
VITE_PUBLIC_API_BASE_URL=https://api.example.com

# Do not use a client-exposed variable for a secret.
# VITE_DATABASE_PASSWORD=...
~~~

Keep local `.env` files out of Git, provide a `.env.example` with placeholder names when helpful, and configure actual secrets in the deployment platform or server environment. If a secret is committed or shipped to a browser bundle, removing the line does not make the old value safe again. Revoke or rotate the exposed secret and check where it was published.

Do not store credentials or session identifiers in `localStorage` just because it is convenient. Any script running in the page can read that storage, so an XSS bug can expose its contents. Use the authentication approach supported by the backend and framework. If authentication uses cookies, configure them securely and add the necessary CSRF protections for state-changing requests.

---

## 8. Understand CSRF and CORS at the UI boundary

**Cross-site request forgery (CSRF)** is a risk when a browser automatically attaches a user's authentication credentials, such as cookies, to a request an attacker caused the browser to send. The server must protect state-changing operations using its framework's CSRF support or another suitable server-side defense. Secure cookie attributes such as `SameSite`, origin checks, and anti-CSRF tokens can be parts of a defense, depending on the architecture.

Make sure that:

- A `GET` request only reads data and does not change account or application state.
- Cookie-authenticated mutations use the CSRF protections required by the server framework.
- A hidden button is not treated as a substitute for server-side permission checks.
- The browser cannot make an unintended state change simply by visiting a URL.

**Cross-origin resource sharing (CORS)** controls which browser origins may read certain cross-origin responses. CORS is not authentication or authorization. An API still needs to check every request, including requests made outside a browser or by a script that is not restricted by browser CORS rules.

The React component should display the server's success or safe validation error. The server owns session validation, CSRF defense, CORS policy, and access control.

---

## 9. Handle files and external content as untrusted

A filename, file extension, MIME type sent by a browser, and file contents are all user-controlled. If an app accepts uploads, the server should enforce the allowed file types, size, ownership, and storage rules. Do not trust the extension alone or execute uploaded content. Use a separate safe download or media-serving policy appropriate to the product.

On the React side:

- Render filenames and external descriptions as text.
- Use file size and file type checks for helpful early feedback, but repeat security checks on the server.
- Do not display uploaded SVG or HTML as active inline content unless it has been reviewed and safely handled for that purpose.
- Show a safe error when an upload fails; do not display raw server traces or filesystem paths.

The browser is useful for improving the user's experience. It cannot decide whether a file is safe to store or whether the user is allowed to access it later.

---

## 10. Protect sensitive errors and apply defense in depth

Show clear, non-sensitive messages in the interface. Log detailed errors on the server where access is controlled. Do not send stack traces, database messages, filesystem paths, private identifiers, or secrets to the browser in production.

Additional layers can reduce risk, but do not replace safe code:

- Use HTTPS for production traffic.
- Configure a Content Security Policy (CSP) and other security headers on the server when appropriate. CSP can limit some damage if a script injection bug exists, but it is not the primary fix for unsafe rendering.
- Keep dependencies and the lockfile reviewed and updated. Use the package manager's security reports to investigate vulnerable packages and plan compatible updates.
- Use small, maintained dependencies and check package names before installing to avoid typo-squatting or abandoned packages.
- Keep development-only debugging details out of production error messages.

When a vulnerability is fixed, add a regression check that reproduces the original unsafe input or unauthorized action. Chapter 015 covers writing tests around visible behavior.

---

## 11. Practical security review before shipping

For a form, profile page, comment feed, or upload feature, walk through this list:

1. List every value that comes from a user, URL, request, database, or third-party response.
2. Check where each value is rendered. Plain text should stay plain text; HTML requires a maintained sanitizer.
3. Check every user-provided `href`, `src`, redirect, and other URL destination.
4. Confirm client validation improves feedback and the server repeats validation before accepting data.
5. Confirm server endpoints and Server Functions authenticate the user and authorize the exact resource.
6. Search the client bundle configuration for secrets and check environment-variable exposure rules.
7. Check the session storage and cookie design with the backend's security guidance.
8. Confirm state-changing requests have the server's CSRF protection when needed.
9. Confirm uploaded files and error responses follow server-side rules.
10. Add a focused test for the bug or permission boundary you reviewed.

---

## 12. Common security mistakes

| Mistake | Safer practice |
| --- | --- |
| Passing an untrusted string to `dangerouslySetInnerHTML` | Render it as text or sanitize allowed rich HTML with a maintained sanitizer |
| Assuming JSX makes an arbitrary URL safe | Parse and allow only expected schemes and hosts |
| Relying only on form validation in React | Validate again on the server before storing or acting on the data |
| Hiding an admin button and calling the page protected | Enforce authorization on every server request and resource operation |
| Putting API keys in `VITE_*` or other client-exposed variables | Keep secrets on the server and rotate anything already exposed |
| Storing long-lived credentials in `localStorage` | Use the session strategy recommended by the backend; minimize JavaScript access to credentials |
| Treating CORS as API access control | Authenticate and authorize at the API, regardless of request origin |
| Using GET links to make account changes | Use the framework's protected state-changing request flow |
| Trusting an uploaded file's name or extension | Validate, limit, and store uploads according to server-side policy |
| Relying on CSP or a WAF to fix unsafe code | Fix the injection point and use those controls as additional layers |

---

## Quick check

1. How should a normal user comment be rendered in React?
2. When is `dangerouslySetInnerHTML` acceptable?
3. Why is client-side validation not enough?
4. Does hiding a privileged button protect the server action?
5. Can a value prefixed with `VITE_` contain a private key?
6. Is CORS a replacement for authentication?
7. What should the server verify before updating a profile?

**Answers:** Render ordinary comments as JSX text. Raw HTML needs a product requirement and a maintained sanitizer configured for its runtime. Client checks can be bypassed, so the server must validate before acting. No, the server must authorize each request. No, Vite exposes those values in the browser bundle. No, CORS is a browser cross-origin policy, not API authorization. The server should validate the input, authenticate the current user, and authorize that user to update that exact profile.

---

## Key points

- Treat browser input, URLs, API responses, stored user data, and Server Function arguments as untrusted.
- Render ordinary strings as text. Use a maintained sanitizer only when the product needs user-authored HTML.
- Validate URL schemes and destinations. JSX escaping does not validate a URL's meaning.
- Validate and authorize on the server. The UI is not a security boundary.
- Never ship secrets in client-side source or client-exposed environment variables.
- Protect cookie-authenticated state changes with the server's CSRF protections; CORS does not authorize a user.
- Treat uploaded files and error details carefully, and use CSP as an additional layer rather than the primary fix.

---

## Official references

- [React DOM common components and dangerouslySetInnerHTML](https://react.dev/reference/react-dom/components/common)
- [React Server Function security considerations](https://react.dev/reference/rsc/use-server#security-considerations)
- [OWASP Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [OWASP Cross-Site Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP HTML5 Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)
- [Vite environment variables and modes](https://vite.dev/guide/env-and-mode)
