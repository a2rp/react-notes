# React Textareas

A beginner-friendly workshop update form with a controlled textarea, live character count, message validation, and a saved preview. The example keeps its data in the browser and does not contact a server.

## Website

The live website URL will be added after manual deployment. The project source is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/06-react-textareas).

## Run locally

From the ReactJS repository root, run:

```bash
cd projects/06-react-textareas
npm install
npm run dev
```

Open the local address printed by Vite. To create and preview a production build, run:

```bash
npm run build
npm run preview
```

The project also includes `npm run lint` for Oxlint.

## Page text

The page displays the following text:

- Header: React Textareas
- Short header title: RT
- Header link: Code
- Page heading: Share a workshop update
- Introduction: Write a short update for the people attending your workshop.
- Textarea label: Your update
- Placeholder: Share what people should know...
- Helper text: Keep the update under 300 characters.
- Initial character count: 300 characters remaining
- Empty message error: Write a message before saving your update.
- Save button: Save update
- Clear button: Clear
- Preview heading: Saved update
- Empty preview: Your saved update will appear here.
- Saved preview: The trimmed message entered in the textarea
- Next section heading: What to notice
- Next section text: The textarea value comes from React state. Typing updates the state and character count. Saving trims the message and displays a preview.
- Footer section: Find me online
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Footer section: Support my work
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: © [current year] React Textareas. All rights reserved.
- Developer credit: Developed by Ashish Ranjan