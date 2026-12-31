# Niskala Team Workspace

Use the PRD only for screens, data and behavior. Ignore its tech stack, architecture and folder structure 

Design a prototype of "Niskala", a team collaboration web app. This is a DESIGN EXPLORATION: focus on visual design and user experience, not architecture or backend.

CREATIVE FREEDOM
You decide the visual direction: color palette, typography, layout, navigation style, spacing, imagery, icons and motion. Do not default to a generic SaaS dashboard. Give Niskala a distinctive, coherent identity that still feels practical for daily work. Start by stating your design concept in 3 sentences, then build it.

TECHNOLOGY
- Plain HTML, CSS and vanilla JavaScript only, as static files in public/prototype/.
- No React, TypeScript, Tailwind, component libraries, backend or database.
- Design helpers are allowed (web fonts, icon set, small animation library); list what you use.
- If you cannot follow this constraint, tell me before building.

FOLLOW THIS PRODUCT SYSTEM
Users: team member, project manager, admin.
Screens: Login, Register, Dashboard, Chat (personal and group), File Library ("Pustaka"), Projects, Project Detail, Tasks (Kanban: To Do, In Progress, Done, with drag and drop), Notifications ("Warta"), Team Directory, Member Profile, My Profile, Settings.
Task fields: title, description, status, assignee, priority (Low, Medium, High), due date, project.
Every data screen shows loading, empty, success and error states.

RULES
- All UI text in Indonesian, with realistic fictional data kept consistent across screens.
- Responsive for mobile (360px), tablet and desktop.
- Accessible: good contrast, visible focus, keyboard support, labelled inputs, respect reduced motion.
- Dummy data lives in one JavaScript file. Login is simulated and persists on reload.
- No active-looking button without a response.

WORK ORDER
First: design concept, style tokens, app shell, Login and Dashboard. Then wait for my feedback before building the other screens.

Show 2 more design directions for the Dashboard that are clearly different.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a27294f1-70d2-42eb-b171-607671ff2736).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
