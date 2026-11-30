# 020 - Production Build, Error Handling, and Deployment

> **Level:** Beginner to intermediate - **Section:** Organize and ship an application - **Prerequisites:** Chapters 007-019 and basic JavaScript and HTTP concepts
>
> **Goal:** Build the app for real users, handle failures without losing the whole interface, and deploy the correct output for the kind of React app you have.

## What you will learn

- How a development server differs from a production build.
- How to build and locally preview the exact files you plan to deploy.
- Why browser environment variables are public and how to configure them safely.
- What static hosts need from a client-rendered app and when a server runtime is required.
- Which failures belong in an Error Boundary and which need normal `try`/`catch` handling.
- How to verify a release and investigate common deployment problems.

---

## 1. Understand development and production modes

A development server is designed to help you write code. It usually provides fast rebuilds, detailed errors, and features such as hot module replacement. It is not the version users receive.

A production build transforms your application and assets into files that can be served to users. The output can be minified, split into chunks, and optimized. Build output is generated, so do not edit it by hand or commit it unless the project specifically requires that workflow.

In a Vite project, the usual scripts look like this:

~~~json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
~~~

Use the scripts that already exist in the project. A framework may use different commands or produce a server bundle as well as static files, so check its documentation instead of assuming every React app has the same output.

---

## 2. Build and test the production output locally

Use the package manager and lockfile already chosen by the project. For an npm project with a committed `package-lock.json`, a clean install and build commonly look like this:

~~~bash
npm ci
npm run build
npm run preview
~~~

`npm ci` installs the locked dependency versions. `npm run build` runs the project's production build script. Vite writes to `dist` by default, but a project can configure a different output folder. `npm run preview` serves that built output locally so you can check the production version before release.

The preview command is a local check, not the production hosting server. Deploy the built output to a static host, or use the runtime and deployment process required by your React framework. Do not deploy only the development server.

If the build fails, fix the build error before deploying. A page that works in development is not proof that the production bundle is valid. Also run the project's available tests, type checks, and lint scripts when they are part of its normal workflow.

---

## 3. Configure environment values without exposing secrets

Client-side code runs in the user's browser. Any value included in its JavaScript bundle can be inspected by a user, even if the original value came from an environment file.

Vite replaces `import.meta.env` values during the build. Variables prefixed with `VITE_` are exposed to browser code, so they may contain public configuration such as an API base URL, but must not contain passwords, private API keys, database credentials, or signing secrets.

~~~js
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
~~~

Keep secrets on a trusted server or in serverless or edge functions. The browser can call that server, and the server can use its private credentials after authenticating and authorizing the request. Hiding a value in a variable name or minified bundle does not make it secret.

For a static frontend, these values are commonly baked into the build. Changing a hosting environment variable after deployment may not change an already-built JavaScript bundle. Build separately for each target environment when configuration is injected at build time. Some platforms and frameworks support runtime public configuration; follow that platform's documented method and keep secrets server-side.

---

## 4. Deploy the right kind of React app

First identify how the application renders:

| App type | What to deploy |
| --- | --- |
| Client-rendered app built with Vite | The generated static output, usually `dist`, on a static hosting service or CDN |
| React framework using server rendering or server features | The framework's generated output and the server, serverless, or edge runtime it requires |

Do not upload a framework's server output as if it were a plain static site unless the framework has generated a static export and its instructions say that is supported. Server rendering, server actions, and other server features need a compatible runtime.

### Configure routes and asset paths

In a client-rendered single-page app, the browser router may handle paths such as `/settings`. When a user opens that URL directly or refreshes it, the host must serve the app's entry HTML for application routes. Configure the host's SPA fallback or rewrite rule. Keep real missing assets and API paths returning their proper errors; they should not all silently become the app page.

If the app is hosted beneath a path such as `/projects/my-app/` instead of at the domain root, configure the build tool and router for that base path. Otherwise, generated asset URLs can point to the wrong location. Check that filenames and import paths use the same letter case as the deployed files because many production hosts use case-sensitive filesystems.

---

## 5. Handle failures at the place that can recover from them

Different failures need different handling. Use a useful loading, empty, or error state for expected outcomes such as a failed request or a form validation error. Catch failures from an event or asynchronous operation where that operation runs. Use an Error Boundary to replace a part of the UI when a descendant fails while rendering.

An Error Boundary is a React component that catches rendering errors in its descendants and displays fallback UI. React currently provides this feature through class component lifecycle methods. You can make one reusable class component or use a maintained library such as `react-error-boundary` if the project already uses it.

~~~jsx
import { Component } from "react";
import { reportError } from "./reportError";

export class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    reportError(error, { componentStack: info.componentStack });
  }

  render() {
    if (this.state.hasError) {
      return (
        <section role="alert">
          <h2>This section could not be displayed.</h2>
          <p>Reload the page and try again.</p>
          <button onClick={() => window.location.reload()}>
            Reload page
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
~~~

`reportError` represents the application's error-reporting service. Keep the message shown to the user understandable and safe. Do not render a raw stack trace or private server details. A reload can discard unsaved state, so use a clear action label. For a recoverable section, prefer a reset strategy that intentionally recreates that section and preserves unrelated parts of the page.

Place boundaries where a fallback is useful: for example, around the main route area or a complex widget. A boundary around every tiny component adds noise and rarely gives the user a meaningful recovery option. A boundary cannot catch an error thrown by the boundary itself.

An Error Boundary does not replace handling errors from event handlers, ordinary asynchronous callbacks, server rendering, or a failed request. It also cannot recover an operation simply because its promise rejected. Handle those failures directly.

---

## 6. Show useful states for requests and user actions

When a user clicks Save, the click handler should handle the save result. Show progress, success, and failure states so the user knows what happened and whether they can try again.

~~~jsx
async function handleSave() {
  setSaveState("saving");
  setMessage("");

  try {
    await saveProfile(formValues);
    setSaveState("saved");
    setMessage("Your profile was saved.");
  } catch (error) {
    reportError(error);
    setSaveState("error");
    setMessage("We couldn't save your profile. Check your connection and try again.");
  }
}
~~~

The user-facing message explains what to do without exposing implementation details. The reporting service can receive the technical context needed to investigate, with sensitive values removed. Also decide whether a retry is safe: retrying a read is usually different from retrying a payment or another action that could happen twice.

For data loading, distinguish at least these states when they apply:

- Loading: the request has not finished yet.
- Success: render the returned data, including a clear empty state when there are no results.
- Error: explain that the data could not be loaded and offer a reasonable retry.

Do not treat an empty list as a failed request, or show an endless spinner after a request has failed. For forms, preserve entered values when it is safe to do so.

---

## 7. Report production errors responsibly

Browser devtools are useful while developing, but users will not send you their console output reliably. A production application often uses an error-reporting service or server logs so the team can see the error, affected release, route, and useful non-sensitive context.

- Include enough context to identify the release and the failing area.
- Remove passwords, tokens, personal data, form contents, and other sensitive values before reporting.
- Show a calm recovery message to the user. Keep diagnostic details in the appropriate private logs.
- Test the fallback and reporting path intentionally instead of waiting for a real user's failure.
- If source maps are needed to decode minified stack traces, upload them to the monitoring service or configure hosting access deliberately. A source map is not a way to keep shipped code secret.

React's `createRoot` also accepts callbacks for caught, uncaught, and recoverable errors. These can help with app-wide reporting, but configure them only when they fit the app's React version and reporting setup. They complement component boundaries and operation-level error handling; they do not replace either.

---

## 8. Use a release checklist

Before deploying a change, verify the output that users will receive:

1. Install dependencies from the lockfile using the project's package manager.
2. Run the build and the project's relevant tests, type checks, and lint checks.
3. Review the build output for failed chunks, missing assets, and unexpected configuration.
4. Preview the production build and test key flows, including forms, navigation, and API requests.
5. Check a nested route by opening it directly and refreshing the page.
6. Deploy the correct static output or framework runtime, with the required environment values configured.
7. Smoke test the deployed site in a browser, including a small screen if the layout supports it.
8. Check the release's logs and error reports after deployment. Keep a known rollback path for a broken release.

A successful build only says that the build tool produced output. It does not prove that the deployed routes, API URL, authentication flow, permissions, or host configuration are correct.

---

## 9. Troubleshoot common deployment failures

| Symptom | Common cause | What to check |
| --- | --- | --- |
| Home page works, but refreshing a nested route returns 404 | The host does not rewrite app routes to the entry HTML | Configure the host's SPA fallback, or check the framework's route deployment instructions |
| Page is blank and the browser reports missing JavaScript or CSS files | Wrong base path, incorrect output folder, or case mismatch | Check built asset URLs, the configured base path, and the deployed folder |
| App calls the wrong API after deployment | The API URL was missing or baked into the build for another environment | Inspect public configuration and rebuild if the app uses build-time values |
| Works in development but fails only in production | Different environment values, case-sensitive paths, or production-only build behavior | Inspect the first browser and server error, then compare environment and build output |
| A save appears to fail but may have reached the server | Network failure after the server processed the action | Use an idempotent server design or check the operation's result before retrying |
| Users keep seeing an older version after a release | Cached HTML or assets, or an incomplete deployment | Check the deployment and CDN cache rules; use the host's rollback or purge process when needed |

Start with the first meaningful browser or server error. Fix the underlying cause rather than hiding errors with a broad catch or returning the app page for every failed request.

---

## Quick check

1. Why should you preview a production build instead of testing only with the development server?
2. Can a `VITE_` value be a private API key?
3. What must a static host do when a client-side route is opened directly?
4. Should a rejected `fetch` call be handled by an Error Boundary?
5. Where should a failed Save operation be caught?
6. Does a successful build prove that deployment is configured correctly?

**Answers:** Previewing checks the generated production files and their asset paths. No, Vite puts prefixed values into browser code. The host must serve the app entry HTML for application routes, using its SPA fallback where appropriate. No, handle a failed request in the code that performs the request. Catch it in the event or async operation and show a useful failure state. No, test the deployed routes, configuration, API calls, and user flows too.

---

## Key points

- Use the project's build script and package manager, then preview the generated production output before deploying.
- Deploy static files for a static client app and provide the required server runtime for framework features that need one.
- Treat all client-exposed configuration as public. Keep secrets on a trusted server.
- Configure SPA route fallback and base paths to match the host and app URL.
- Use Error Boundaries for rendering failures, and handle request or event failures where they occur.
- Give users safe, actionable messages and send sanitized diagnostic context to private reporting tools.
- Smoke test the deployed app and keep a practical rollback path.

---

## Official references

- [React Error Boundaries](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)
- [React `createRoot` and production error logging](https://react.dev/reference/react-dom/client/createRoot)
- [Vite building for production](https://vite.dev/guide/build)
- [Vite static deployment](https://vite.dev/guide/static-deploy)
- [Vite environment variables and modes](https://vite.dev/guide/env-and-mode)
