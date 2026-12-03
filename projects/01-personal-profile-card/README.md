# 01 - Personal Profile Card

A personal profile website presented as a monochrome, game-inspired player dossier. It introduces Ashish Ranjan, summarizes his work and skills, and brings portfolio, social, contact, and support links together in one responsive React page.

**Live website:** [01-personal-profile-card.vercel.app](https://01-personal-profile-card.vercel.app/)

**Project source:** [View this project on GitHub](https://github.com/a2rp/reactjs/tree/main/projects/01-personal-profile-card)

**Portfolio:** [ashishranjan.net](https://www.ashishranjan.net/)

## What the project includes

- A responsive profile page with a dark black, white, and gray visual theme.
- A game-inspired hero panel with profile artwork, name, role, and location.
- Subtle hover feedback for the profile artwork, identity details, skills, and focus cards.
- A short bio, developer disciplines, technologies, and work focus.
- Two icon-only link groups at the lower-left of the hero: **Around the web** for the portfolio, social profiles, and email; **Support my work** for the three support destinations.
- An accessible slide-out menu with profile information, the portfolio and project source, and external social and support links.
- React Icons for recognizable link symbols.
- Reusable general components for the header and footer, with profile-specific components grouped separately.
- CSS Modules for component-level styling, plus shared page styles.
- Keyboard-visible focus styling, semantic sections, descriptive link names, and reduced-motion support.
- Favicon, logo, profile artwork, background scene, and social-sharing preview image in `public/`.
- Page title, description, Open Graph metadata, and Twitter card metadata for browser tabs and link previews.

The page is a frontend-only profile. It does not need a server, database, API, sign-in, or React Router. External profile and support links open their destinations in a new tab. The email link opens the visitor's email app.

## Website content

This section records the visible copy used on the live page.

### Header

- Project name: **Personal Profile Card**
- Code link: **Code**

### Slide-out menu

- Menu heading: **Explore and connect**
- Profile information: **Ashish Ranjan**, **Full-stack Developer**, **Bengaluru, India**
- A short bio, portfolio website, and project source link.
- The external links listed in **Profile and contact links** and **Support links**.

### Profile hero

- **Ashish Ranjan**
- **NO. 001**
- **CRAFT / BUILD / REPEAT**
- **WEB SYSTEMS / FULL-STACK**
- **Ashish Ranjan**
- **Full-stack Developer**
- **Bengaluru, India**
- **Around the web:** portfolio, GitHub, LinkedIn, Facebook, YouTube, CodePen, and email icons.
- **Support my work:** support page, Buy Me a Coffee, and Patreon icons.

### Profile details

**01 / FIELD NOTES - Player bio**

> I build practical web experiences with React and create secure APIs with Node.js, Express, and MongoDB.

**02 / EQUIPPED SKILLS - Developer disciplines**

| Discipline | Technologies |
| --- | --- |
| Frontend | React, JavaScript |
| Backend | Node.js, Express |
| Data | MongoDB |

**03 / ACTIVE QUESTS - What I build**

- **Web experiences:** Responsive React interfaces designed for real people and screens.
- **Reliable APIs:** Useful backend services with clear routes and secure data flows.

### Profile and contact links

These destinations appear as icon-only links under **Around the web** at the lower-left of the hero and as labeled links in the slide-out menu.

| Link | Supporting text | Destination |
| --- | --- | --- |
| GitHub | @a2rp | [github.com/a2rp](https://github.com/a2rp) |
| LinkedIn | Connect professionally | [linkedin.com/in/aashishranjan](https://www.linkedin.com/in/aashishranjan) |
| Facebook | Follow along | [facebook.com/theash.ashish](https://www.facebook.com/theash.ashish/) |
| YouTube | @ashishranjan-ashz | [youtube.com/@ashishranjan-ashz](https://www.youtube.com/@ashishranjan-ashz) |
| CodePen | @ash1198 | [codepen.io/ash1198](https://codepen.io/ash1198) |
| Email | ash.ranjan09@gmail.com | [Send an email](mailto:ash.ranjan09@gmail.com) |

### Support links

These destinations appear as icon-only links under **Support my work** at the lower-left of the hero and as labeled links under the same heading in the slide-out menu.

| Option | Supporting text | Destination |
| --- | --- | --- |
| Support page | Visit my support page | [a2rp-donation-page.netlify.app](https://a2rp-donation-page.netlify.app/) |
| Buy Me a Coffee | @a2rp | [buymeacoffee.com/a2rp](https://buymeacoffee.com/a2rp) |
| Patreon | @a2rp | [patreon.com/a2rp](https://www.patreon.com/a2rp) |

### Footer

- **&copy; [current year] Ashish Ranjan. All rights reserved.**
- **Developed by Ashish Ranjan**, linked to [ashishranjan.net](https://www.ashishranjan.net/).

## Technology

- [React](https://react.dev/) for the user interface.
- [Vite](https://vite.dev/) for local development and production builds.
- JavaScript with JSX for components and page data.
- CSS Modules for isolated component styles.
- [React Icons](https://react-icons.github.io/react-icons/) for social and support icons.

## Run locally

You need Node.js and npm installed. Open a terminal in this project folder and install the dependencies:

```powershell
npm.cmd install
```

Start the Vite development server:

```powershell
npm.cmd run dev
```

Open the local URL printed in the terminal. Vite updates the page when you save changes. Stop the server with `Ctrl+C`.

If your shell supports `npm` directly, you can use `npm` instead of `npm.cmd`.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm.cmd run dev` | Start the local development server. |
| `npm.cmd run lint` | Check the source with ESLint. |
| `npm.cmd run build` | Create the optimized production build in `dist/`. |
| `npm.cmd run preview` | Serve the production build locally for a final check. Run the build first. |

Before publishing changes, run:

```powershell
npm.cmd run lint
npm.cmd run build
```

## Project structure

```text
01-personal-profile-card/
|-- index.html
|-- public/
|   |-- favicon.ico
|   |-- game-scene.svg
|   |-- logo.png
|   |-- preview.png
|   `-- profile.png
|-- src/
|   |-- components/
|   |   |-- general/
|   |   |   |-- footer/
|   |   |   `-- header/
|   |   `-- projectSpecific/
|   |       |-- profileCard/
|   |       |-- profileDetails/
|   |       |-- profileHero/
|   |       `-- profileMenu/
|   |-- data/
|   |   `-- profile.js
|   |-- App.jsx
|   |-- App.module.css
|   |-- index.css
|   `-- main.jsx
|-- package.json
`-- vite.config.js
```

### Where to make changes

- **Profile copy, skills, and destinations:** `src/data/profile.js`
- **Page composition:** `src/App.jsx`
- **Profile card composition:** `src/components/projectSpecific/profileCard/`
- **Hero artwork and identity:** `src/components/projectSpecific/profileHero/`
- **Bio, disciplines, and work focus:** `src/components/projectSpecific/profileDetails/`
- **Profile and support links:** `src/data/profile.js` and `src/components/projectSpecific/profileHero/`
- **Slide-out menu content and behavior:** `src/components/projectSpecific/profileMenu/`
- **Reusable site header and footer:** `src/components/general/header/` and `src/components/general/footer/`
- **Global reset and design tokens:** `src/index.css`
- **Page layout:** `src/App.module.css`
- **Browser title, description, favicon, and sharing metadata:** `index.html`
- **Images and static artwork:** `public/`

Each component folder keeps its JSX entry point and, when needed, its CSS Module together. General site components stay separate from components created specifically for this profile project.

## Accessibility and responsive behavior

- The page uses semantic landmarks and headings to give its content a clear reading order.
- Interactive links remain real anchors, work with the keyboard, and show a visible focus state.
- Icon-only links have descriptive accessible names and visible keyboard focus; their icon glyphs are hidden from assistive technology.
- External links use safe `rel` attributes when opened in a new tab.
- Layouts adapt to narrow and wide screens, and non-essential motion respects the reduced-motion setting.
- The profile artwork has alternative text. Update it if the image changes.

## Customizing the profile

1. Edit the person, location, and bio in `src/data/profile.js`.
2. Update the `disciplines` and `buildFocus` arrays to reflect the skills and work to present.
3. Change the profile and support URLs in `onlineLinks` and `supportLinks` in the same file.
4. Replace the files in `public/` if you want different profile artwork, logo, favicon, or social preview image. Keep the filenames in sync with the references in the app and `index.html`.
5. Run the app locally and check every link, image, and responsive layout before publishing.

Only publish contact details and profile links that are intended to be public.
