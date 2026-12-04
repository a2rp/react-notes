# React Task List

A beginner-friendly task list for a workshop team. Add tasks, mark them complete, and filter the list to see all tasks, work in progress, or completed work. The app keeps its data in React state in the browser and does not contact a server.

## Website

The live website URL will be added after manual deployment. The project source is available in the [ReactJS repository](https://github.com/a2rp/reactjs/tree/main/projects/07-react-task-list).

## Run locally

From the ReactJS repository root, run:

```bash
cd projects/07-react-task-list
npm install
npm run dev
```

Open the local address printed by Vite. To create and preview a production build, run:

```bash
npm run build
npm run preview
```

The project also includes `npm run lint` for Oxlint. The production build targets ES2019 and does not generate source maps.

## Page text

The page displays the following text:

- Header: React Task List
- Short header title: RTL
- Header link: Code
- Page heading: Keep the workshop on track
- Introduction: Plan small steps, mark progress, and see what's next at a glance.
- Task section label: Workshop plan
- Task input label: Add a task
- Task input placeholder: Add a task to the workshop plan
- Task input limit: 80 characters
- Submit button: Add task
- Empty input error: Enter a task before adding it.
- Filters: All tasks, To do, Completed
- Initial tasks: Confirm the room booking, Prepare the session slides, Test the projector, Print attendee notes, Arrange the welcome table
- Empty filter message: No tasks in this view yet.
- Task completion action: Mark task complete or Mark task incomplete
- Task removal action: Remove task
- Progress summary: [completed count] of [total count] tasks complete
- Learning section heading: What this example shows
- Learning points: Render each task from an array with a stable key; update task data with state; show a message when a filtered list is empty.
- Footer section: Find me online
- Profile links: Portfolio, GitHub, Public repositories, LinkedIn, Facebook, YouTube, CodePen, Email
- Footer section: Support my work
- Support links: Support page, Buy Me a Coffee, Patreon
- Copyright: © [current year] React Task List. All rights reserved.
- Developer credit: Developed by Ashish Ranjan
