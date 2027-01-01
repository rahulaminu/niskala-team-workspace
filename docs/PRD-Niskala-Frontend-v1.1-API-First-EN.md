D# Product Requirements Document (PRD)

## Niskala – Frontend Development

| Item | Detail |
|---|---|
| Product | Niskala |
| Document | PRD – Frontend |
| Implementation owner | Rahul Aminu (`rahulaminu`) |
| Repository | [Republikode/niskala](https://github.com/Republikode/niskala) |
| Reference branch | `main` |
| Version | 1.1 – Draft, API-First approach with Mock Data |
| Repository review date | 28 December 2026 |
| Status | Draft for team alignment |

**Changes from v1.0:** the frontend no longer waits for the backend. A draft API contract, TypeScript types, a service layer and mock data are prepared up front. Backend integration happens module by module by switching the service implementation, without rewriting the UI.

---

## 1. Product Overview

Niskala is treated as a team collaboration web application (an interpretation based on the issue scope): dashboard, personal and group chat, file library, projects, Kanban, notifications, team directory, profile and settings.

The frontend provides a consistent interface and accesses data through a service layer based on an API contract. Until the backend is available, mocks serve that layer. The database, server authentication, file storage and business processes remain the backend team's responsibility.

## 2. Basis and Repository Status

### 2.1 Requirement sources

| Issue | Original title | Scope |
|---|---|---|
| [#1](https://github.com/Republikode/niskala/issues/1) | Menyiapkan struktur frontend dan routing. | Foundation and navigation |
| [#2](https://github.com/Republikode/niskala/issues/2) | Membuat design system dan reusable components. | Design system |
| [#3](https://github.com/Republikode/niskala/issues/3) | Mengimplementasikan halaman Authentication. | Login, registration, session |
| [#4](https://github.com/Republikode/niskala/issues/4) | Mengembangkan Dashboard. | Summary and shortcuts |
| [#5](https://github.com/Republikode/niskala/issues/5) | Mengembangkan Personal Chat dan Group Chat UI. | Conversations |
| [#6](https://github.com/Republikode/niskala/issues/6) | Mengembangkan File Management (Pustaka) UI. | Files |
| [#7](https://github.com/Republikode/niskala/issues/7) | Mengembangkan Project Management UI. | Projects |
| [#8](https://github.com/Republikode/niskala/issues/8) | Mengembangkan Task Management dan Kanban Board UI. | Tasks and Kanban |
| [#9](https://github.com/Republikode/niskala/issues/9) | Mengembangkan Notification (Warta) UI. | Notifications |
| [#10](https://github.com/Republikode/niskala/issues/10) | Mengembangkan Team Directory dan Profile. | Members and profiles |
| [#11](https://github.com/Republikode/niskala/issues/11) | Mengembangkan halaman Settings. | Settings |
| [#12](https://github.com/Republikode/niskala/issues/12) | Mengintegrasikan frontend dengan backend API. | Data integration |
| [#13](https://github.com/Republikode/niskala/issues/13) | Menangani responsive design, loading state, dan error state. | Responsiveness and UI states |

The reviewed issues have titles and assignees but no descriptions or acceptance criteria. The details in this PRD are proposals to be confirmed with the product owner and backend team.

### 2.2 Repository status at review

The repository is still a Next.js starter template (`app/page.tsx` shows default content). No product modules, authentication, navigation, design system or API integration were found.

- Next.js `16.5.3`, React and React DOM `19.3.1`.
- TypeScript `^5` in `strict` mode, Tailwind CSS `4.3.3`.
- ESLint `^10`, `eslint-config-next` `16.5.3`.
- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.

`AGENTS.md` requires developers to read the guides in `node_modules/next/dist/docs/` before implementation, because this Next.js version has changed APIs and conventions.

### 2.3 Facts versus proposals

- **Repository facts:** stack, `main` branch, initial `app/` structure, configuration and scripts.
- **Issue facts:** the thirteen work topics above.
- **PRD proposals:** features, routes, components, API contract, mock data and acceptance criteria. None of these proves that a backend or final design exists.

---

## 3. Goals

### 3.1 Product goals

1. A single web application for team collaboration.
2. Easy access to projects, tasks, conversations, files and members.
3. Relevant activity and notifications.
4. A consistent experience on desktop, tablet and mobile.

### 3.2 Frontend goals

1. Replace the starter template with clear page structure and navigation.
2. Build the design system and reusable components early.
3. Prepare the draft API contract, types, service layer and mock data before module work.
4. Complete the UI for issues #1–#11 without depending on backend availability.
5. Provide loading, empty, success and error states that can be tested with mock scenarios.
6. Integrate the backend per module (#12) without changing UI components.
7. Maintain quality through TypeScript, linting, builds and testing.

### 3.3 Success indicators

- All agreed routes open and can be navigated.
- All main flows can be completed in mock mode.
- Switching from mock to HTTP changes only configuration and the service layer.
- UI components never import mock data directly.
- After integration, production data comes only from the backend.
- The layout is usable on mobile, tablet and desktop.
- `npm run lint` and `npm run build` succeed.

---

## 4. Target Users

These personas are assumptions to be validated.

| Persona | Needs |
|---|---|
| Team member | View projects, tasks, messages, files and notifications related to their work. |
| Project manager | Monitor progress, manage tasks and view member activity. |
| Admin / workspace owner | Manage members, accounts and settings according to access rights. |

Users need to log in, find projects and tasks, read and send messages, find files, view members, manage notifications and change supported settings.

---

## 5. Scope

### 5.1 In scope

- Structure, routing, layout, navigation and design system.
- All UI in issues #3–#11.
- **Draft API contract, request/response types, service layer, mock adapters, fixtures and mock scenarios.**
- Frontend-side API integration.
- Responsive design and loading, empty, success and error states.
- Client-side validation and basic accessibility.

### 5.2 Out of scope

- Database, endpoints, business logic and server authorization.
- Backend authentication provider.
- Permanent file storage and processing.
- Real-time infrastructure, message broker and push notifications.
- Email or external services not yet provided by the backend.
- Final decisions on roles, permissions and business rules.
- Turning mocks into a full imitation backend. Mocks only need to support UI flows and state testing.

---

## 6. Information Architecture and Routing

Use the Next.js App Router. Final routes follow product decisions.

| Route | Page | Access |
|---|---|---|
| `/login` | Login | Public |
| `/register` | Registration | Public, if enabled |
| `/dashboard` | Dashboard | Authenticated |
| `/chat` | Conversation list | Authenticated |
| `/chat/[conversationId]` | Conversation detail | Conversation access |
| `/library` | File library | Authenticated |
| `/projects` | Project list | Authenticated |
| `/projects/[projectId]` | Project detail | Members / authorized |
| `/tasks` | Task list and Kanban | Authenticated |
| `/notifications` | Notifications (Warta) | Authenticated |
| `/team` | Team directory | Authenticated |
| `/team/[userId]` | Member profile | Authenticated |
| `/settings` | Settings | Authenticated |
| `/profile` | Own profile | Authenticated |

### 6.1 Main layout

- Sidebar on desktop, drawer on mobile.
- Header with title, search where available, notifications and user menu.
- Breadcrumbs on nested pages where helpful.
- Menu: Dashboard, Chat, Library, Projects, Tasks, Notifications, Team, Settings, with an active state per route.
- In mock mode, show a **“Mock Mode”** indicator so data is not mistaken for real data.

### 6.2 Route protection

- Internal routes require a valid session; otherwise redirect to `/login`.
- Logged-in users do not need to return to login unless the session is invalid.
- Authorization follows backend responses, not only hidden menus.
- In mock mode, the guard uses a fake session to test the flow. This is **not a security control**.

---

## 7. API-First and Mock Data Strategy

### 7.1 Principles

1. **Contract first, UI second.** Each module starts with types and operation definitions.
2. **One interface, two implementations:** `mock` and `http`.
3. **The UI does not know the data source.** Components only call services.
4. **All operations are asynchronous**, including mocks, so loading and errors are testable.
5. **The contract stays Draft** until the backend approves it. Endpoints in this PRD are proposals.

### 7.2 Data flow

```text
UI / hooks → Service interface → mock adapter → fixtures (in-memory)
                              ↘ http adapter  → Backend API
```

```ts
export interface ProjectService {
  list(params?: ListParams): Promise<Paginated<Project>>;
  getById(id: string): Promise<Project>;
  create(input: CreateProjectInput): Promise<Project>;
  update(id: string, input: UpdateProjectInput): Promise<Project>;
  archive(id: string): Promise<void>;
}

export const projectService: ProjectService = isHttp("projects")
  ? httpProjectService
  : mockProjectService;
```

This needs no extra dependency. A tool such as Mock Service Worker (MSW) may be considered, with team approval, if HTTP requests need to be simulated.

### 7.3 Environment configuration

```bash
# .env.example
NEXT_PUBLIC_API_MODE=mock        # mock | http (global default)
NEXT_PUBLIC_API_HTTP_MODULES=    # e.g. auth,projects (HTTP while default is mock)
NEXT_PUBLIC_API_BASE_URL=
```

- `isHttp(module)` returns true if the global mode is `http` or the module is listed.
- `NEXT_PUBLIC_*` values are embedded at build time, so changing them requires a rebuild.
- Production deployments must use `NEXT_PUBLIC_API_MODE=http`. Add a check to the deployment pipeline.
- Never put secrets in public variables.

### 7.4 Mock data rules

- Fictitious data only; no real personal data or credentials.
- Consistent relations: assignees refer to existing users, tasks to existing projects.
- Vary the cases: long text, empty/null fields, overdue dates, large lists for pagination.
- Create/update/delete change in-memory state; data may reset on reload.
- Server and browser in-memory state are separate. For mutable data, call mocks from Client Components so mutations stay consistent.
- Changes that must survive a reload during testing (session, settings) may be stored in a cookie or `localStorage`, never passwords.
- Fixture IDs and dates are deterministic so tests are repeatable.

### 7.5 Mock scenarios

| Scenario | Behaviour |
|---|---|
| `success` | Normal data (default) |
| `empty` | Empty lists |
| `slow` | About 2–3 seconds delay |
| `validation` | 422 with `fieldErrors` |
| `unauthorized` | 401, expired session |
| `forbidden` | 403 |
| `not-found` | 404 |
| `server-error` | 500 |
| `network-error` | Request fails without a response |

Scenarios can be selected per module through development configuration, without changing component code.

### 7.6 Contract conventions (proposed)

```ts
type ApiResponse<T> = { data: T };

type Paginated<T> = {
  data: T[];
  meta: { nextCursor: string | null; total?: number };
};

type ApiErrorResponse = {
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
};

type ListParams = { cursor?: string; limit?: number; search?: string };
```

- Dates use ISO 8601 UTC and are displayed in the user's timezone.
- Mock and HTTP adapters throw the same error shape (`ApiError` with status and body).
- If the backend has its own standard, adapt it in the adapter/mapper.

### 7.7 Draft endpoint list

| Area | Proposed operations |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/register`, `POST /auth/logout`, `GET /auth/me` |
| Dashboard | `GET /dashboard/summary`, `GET /dashboard/activities` |
| Chat | `GET /conversations`, `GET /conversations/{id}`, `GET\|POST /conversations/{id}/messages` |
| Library | `GET\|POST /files`, `GET /files/{id}/download`, `DELETE /files/{id}` |
| Projects | `GET\|POST /projects`, `GET\|PATCH /projects/{id}`, `POST /projects/{id}/archive` |
| Tasks | `GET\|POST /tasks`, `GET\|PATCH\|DELETE /tasks/{id}`, `PATCH /tasks/{id}/status` |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/{id}/read`, `POST /notifications/read-all` |
| Team/Profile | `GET /users`, `GET /users/{id}`, `PATCH /users/me` |
| Settings | `GET\|PATCH /settings` |

The contract is recorded in `docs/api-contract.md` (or OpenAPI if agreed), with payloads, responses, errors and a status of **Draft / Approved / Integrated** per endpoint. Changes go through pull requests reviewed by frontend and backend.

---

## 8. Functional Requirements

All “data from the service” criteria apply to both mock and HTTP modes.

### 8.1 Structure and routing – #1

- App Router and TypeScript; public and protected route groups.
- Shared layout, navigation, header, not-found and error boundary.
- `@/` alias; separate UI, features, services, types, mocks and helpers.
- Set up the service layer skeleton, environment mode and error type.

**Acceptance criteria:**
- [ ] Routes open without routing errors.
- [ ] Public and protected layouts are correct.
- [ ] Navigation and active state work; 404 is consistent.
- [ ] New modules can be added without duplicating layouts.
- [ ] The app runs without a backend in mock mode.

### 8.2 Design system – #2

- Components: Button (variants, disabled, loading), Input, Textarea, Select, Checkbox, Radio, Switch, Label, Card, Badge, Avatar, Tooltip, Dropdown, Dialog, Popover, Tabs, Breadcrumb, Pagination, Search, Table/List, Skeleton, Spinner, Empty State, Error State, Toast, Form Field.
- Tokens: color, typography, spacing, radius, shadow, breakpoints.
- Tailwind CSS 4, typed props, semantic HTML, visible keyboard focus.
- New UI/icon dependencies need team approval.

**Acceptance criteria:**
- [ ] Common components are reused and consistent.
- [ ] Disabled, focus and error states are supported.
- [ ] No duplicates that differ only in minor styling.

### 8.3 Authentication – #3

- Email/username and password login; registration if enabled; show/hide password.
- Input validation, safe error messages, loading and double-submit prevention, logout.
- Mocks provide demo accounts with several roles, plus wrong-credential and expired-session cases.
- The final session mechanism (HttpOnly cookie or token) is decided with the backend. Session logic is isolated in `lib/auth/`.

**Acceptance criteria:**
- [ ] Empty required fields are rejected.
- [ ] Password can be shown or hidden.
- [ ] No duplicate requests on submit.
- [ ] Successful login reaches internal routes; failure shows feedback.
- [ ] Protected pages cannot be used without a session.
- [ ] Logout ends the session.
- [ ] Passwords are not stored in the browser.

### 8.4 Dashboard – #4

- Greeting, active project count, task summary, tasks needing attention, recent activity, shortcuts.
- Mock summary numbers are calculated from the same fixtures as the project and task modules.

**Acceptance criteria:**
- [ ] Shows the logged-in user's data through services.
- [ ] Has loading, error and empty states.
- [ ] Shortcuts lead to the correct routes; data can be refreshed.

### 8.5 Personal and group chat – #5

- Conversation list (name, avatar, last message, time, unread), message view, header, bubbles, composer.
- Send text with sending status and retry; show sender identity in groups.
- Mocks can simulate send failures. Automatic replies are not required.
- Real-time, typing, read receipts, attachments, edit/delete, reactions: only if approved and supported by the contract.

**Acceptance criteria:**
- [ ] Personal and group conversation lists and details open.
- [ ] Messages appear in order.
- [ ] Text can be sent; loading, failure and retry are visible.
- [ ] Usable on mobile.

### 8.6 File library – #6

- Table/grid: name, type, size, owner, upload time, project.
- Search, filter, upload, preview/download, detail, delete confirmation.
- Mocks simulate upload and progress without permanently storing file contents; downloads use sample files.
- Frontend file validation is for UX only; the backend must still validate.

**Acceptance criteria:**
- [ ] List, search and filter work through services.
- [ ] Upload, preview/download and delete are testable in mock mode.
- [ ] In HTTP mode, actions are enabled only when endpoints are ready.
- [ ] Error and empty states are available.

### 8.7 Project management – #7

- List: name, description, status, owner/members, progress, search, filter, create CTA.
- Detail: information, members, progress, tasks, activity.
- View, create, edit, archive according to permissions; confirm destructive actions.

**Acceptance criteria:**
- [ ] List, search, filter and detail work.
- [ ] Create/edit validates required fields and shows `fieldErrors`.
- [ ] Failed actions show a message and UI data stays consistent.

### 8.8 Tasks and Kanban – #8

- Fields: title, description, status, assignee, priority, due date, project.
- Status columns come from a single configuration so they can easily follow the backend.
- Detail, create/edit, filter, change status; list view if agreed.
- Drag-and-drop if agreed; roll back on failure.

**Acceptance criteria:**
- [ ] The board shows columns and cards from services.
- [ ] Cards open the correct detail; filters are consistent.
- [ ] Status changes are saved through services; failure triggers rollback or resync.
- [ ] Usable on small screens.

### 8.9 Notifications (Warta) – #9

- List, type, time, read status, unread filter, mark one/all as read, unread badge.
- Clicking opens `targetUrl` when available; validate that it is an internal route.

**Acceptance criteria:**
- [ ] List and read/unread status are clear.
- [ ] Read actions update the list and badge.
- [ ] Target navigation is correct.
- [ ] Empty, loading and error states are available.

### 8.10 Team directory and profile – #10

- Member list/grid (name, avatar, job title), search, filter if supported, profile, edit own profile.

**Acceptance criteria:**
- [ ] Directory and search work through services.
- [ ] Clicking a member opens the correct profile.
- [ ] Editing follows permissions; sensitive fields are not shown unnecessarily.

### 8.11 Settings – #11

- Account/profile, theme and notification preferences if supported, security/password if available, logout.

**Acceptance criteria:**
- [ ] Shows current values and validates forms.
- [ ] Saving gives success/failure feedback.
- [ ] Changes survive reload in mock mode and are stored by the backend in HTTP mode.

### 8.12 Backend API integration – #12

This issue has two phases.

**Phase A – Preparation (with #1, no backend):** types, service interfaces, mock adapters, fixtures, error handling and contract document.

**Phase B – Integration (per module, when endpoints are ready):**
1. Compare backend responses with the draft contract.
2. Implement the HTTP adapter and a mapper if shapes differ.
3. Switch the module to HTTP.
4. Test success, error, unauthorized and pagination.
5. Mark the contract as **Integrated**.

The base URL comes from the environment. Handle HTTP status, timeouts, expired sessions and invalid responses in one layer. Verify cache/revalidation patterns in the local Next.js documentation.

**Acceptance criteria:**
- [ ] Every service interface is implemented by both mock and HTTP adapters.
- [ ] Requests and responses are typed.
- [ ] UI components do not import fixtures or call `fetch` directly.
- [ ] Errors and expired sessions are handled consistently.
- [ ] No secrets in client code.
- [ ] Production builds do not use mock mode.

### 8.13 Responsive, loading and error states – #13

| Category | Width | Behaviour |
|---|---:|---|
| Mobile | < 640 px | Single column, drawer |
| Tablet | 640–1023 px | Adaptive, collapsible sidebar |
| Desktop | ≥ 1024 px | Sidebar and content side by side |

Standard states: skeleton, button loading, empty state with CTA, error with retry, success feedback and network failure message.

**Acceptance criteria:**
- [ ] All pages are tested on mobile, tablet and desktop without unintended overflow.
- [ ] Mobile navigation works with keyboard and pointer.
- [ ] All requests have loading and error handling, verified with mock scenarios.
- [ ] Empty lists have empty states; submits cannot be repeated.
- [ ] Errors do not leak internal details.

---

## 9. Non-Functional Requirements

- **Accessibility:** semantic HTML, input labels, keyboard access, visible focus, adequate contrast, color not the only indicator, appropriate alt text, managed dialog focus.
- **Performance:** Server Components by default when no interaction is needed; Client Components only as necessary; image optimization; pagination. Measure performance with the real backend, not mocks.
- **Security:** do not store passwords; do not expose secrets; follow the backend session mechanism; hiding UI is not authorization; the server still validates data access.
- **Maintainability:** strict TypeScript without unjustified `any`, reusable components, service layer, consistent naming.

---

## 10. Proposed Folder Structure

```text
niskala/
├── app/
│   ├── (public)/        # login, register
│   ├── (app)/           # dashboard, chat, library, projects, tasks,
│   │                    # notifications, team, profile, settings
│   ├── error.tsx
│   ├── not-found.tsx
│   ├── globals.css
│   └── layout.tsx
├── components/          # ui/, layout/, shared/
├── features/            # per-module components and logic
├── services/            # <module>/{contract.ts, mock.ts, http.ts, index.ts}
├── mocks/               # fixtures/, store.ts, scenarios.ts
├── lib/                 # api/, auth/, constants/, utils/
├── hooks/
├── types/
├── docs/
│   └── api-contract.md
├── public/
├── .env.example
└── AGENTS.md
```

Only `services/` may import `mocks/`. Adjust the structure to verified Next.js 16 conventions.

---

## 11. Initial Data Models

Example models, not a final database schema.

```ts
type UserSummary = {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string | null;
  role?: string;
};

type Project = {
  id: string;
  name: string;
  description?: string | null;
  status?: string;
  progress?: number;
  updatedAt?: string;
};

type Task = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  priority?: string;
  assignee?: UserSummary | null;
  dueDate?: string | null;
  projectId?: string;
};

type ConversationSummary = {
  id: string;
  type: "personal" | "group";
  title: string;
  lastMessage?: string | null;
  updatedAt?: string;
  unreadCount?: number;
};

type Message = {
  id: string;
  conversationId: string;
  sender: UserSummary;
  content: string;
  createdAt: string;
};

type FileItem = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  owner: UserSummary;
  uploadedAt: string;
  projectId?: string | null;
};

type NotificationItem = {
  id: string;
  title: string;
  message?: string;
  isRead: boolean;
  createdAt: string;
  targetUrl?: string | null;
};
```

---

## 12. Implementation Plan

| Stage | Work | Issue | Result | Backend needed? |
|---|---|---|---|---|
| 1 | Structure, routing, layout | #1 | App shell | No |
| 2 | API-First: contract, types, services, mocks | #12 Phase A | Data foundation | No |
| 3 | Design system | #2 | Reusable components | No |
| 4 | Authentication with mock session | #3 | Login/logout flow | No |
| 5 | Dashboard, Projects, Tasks/Kanban | #4, #7, #8 | Core modules | No |
| 6 | Chat, Library, Notifications | #5, #6, #9 | Collaboration | No |
| 7 | Team, Profile, Settings | #10, #11 | User features | No |
| 8 | Per-module integration | #12 Phase B | Server data | Yes |
| 9 | QA and hardening | #13 | Ready for testing | Partly |

- Stage 8 runs in parallel as soon as a module's endpoints are ready, starting with Authentication.
- #13 applies to every module from the start, not only at the end.
- Send the draft contract to the backend team at the start of stage 2 to catch mismatches early.

---

## 13. Testing and Definition of Done

### 13.1 Testing

- **Functional:** valid/invalid login, redirects, logout, navigation, search/filter, create/edit, chat, upload/download, Kanban, notifications, settings.
- **States:** run all relevant scenarios in section 7.5.
- **Contract:** fixtures must pass type checking against contract types. During integration, compare real responses with the contract.
- **Responsive:** 360, 390, 768, 1024 and 1366 px.
- **Before a PR:** `npm run lint` and `npm run build`.

The reviewed `package.json` has no test runner. Automated testing tools need to be agreed.

### 13.2 Definition of Done

**Level 1 – Done with mocks** (UI issues #1–#11 may be closed, if the team agrees):
- [ ] Acceptance criteria are met in mock mode.
- [ ] Follows the design system; no active controls without actions.
- [ ] Loading, empty and error states are tested.
- [ ] Tested on mobile and desktop.
- [ ] Data flows only through the service layer.
- [ ] Lint and build succeed with no new TypeScript errors.
- [ ] The PR includes test steps and screenshots and has been reviewed.

**Level 2 – Integrated** (tracked in #12):
- [ ] The module runs in HTTP mode against the real backend.
- [ ] Success, error and unauthorized cases are tested.
- [ ] The contract is updated to Integrated.
- [ ] No secrets or sensitive data in the client.

---

## 14. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Backend contract differs from the draft | Review the draft early; isolate differences in adapters/mappers |
| Mocks are too ideal | Include extreme data, delays and error scenarios |
| Mocks reach production | Pipeline mode check and “Mock Mode” indicator |
| Features look finished but are not integrated | Use the two-level Definition of Done |
| Too much time spent on mocks | Limit them to operations the UI uses |
| Issues lack acceptance criteria | Validate with the product owner |
| Next.js API changes | Read local documentation as `AGENTS.md` requires |
| Design system not agreed | Set tokens early |
| Unclear real-time or permissions | Start with standard fetch/send; confirm permissions and keep server validation |

---

## 15. Decisions to Confirm

These do not block mock work; use the temporary assumptions and record them in the contract.

| Question | Temporary assumption |
|---|---|
| Workspace, organization or single team? | Single workspace |
| Public registration or invitation? | Provided, can be disabled |
| Roles and permissions? | Admin, project manager, member |
| Figma design available? | No; simple tokens |
| Official statuses and priorities? | To Do, In Progress, Done; Low, Medium, High |
| Drag-and-drop in the first version? | No; change status through a menu |
| Real-time, attachments, read receipts, typing? | No |
| Upload, folders, preview, delete? | Upload, preview, delete; no folders |
| Notification update mechanism? | Refresh/polling |
| Endpoints, responses, pagination, errors? | Follow section 7 |
| Authentication mechanism? | HttpOnly cookie proposed; fake session in mocks |
| Dark mode and notification preferences? | Notification preferences only |
| All modules for all members? | Yes, some actions restricted by role |

---

## 16. Frontend Deliverables

1. App Router structure, layouts and navigation.
2. Design tokens and reusable components.
3. All UI for issues #3–#11.
4. Draft API contract (`docs/api-contract.md`).
5. Types, service interfaces, mock and HTTP adapters.
6. Fixtures and mock scenarios.
7. Responsive design and loading, empty, success and error states.
8. `.env.example` and documentation for running mock/HTTP modes.
9. A pull request per feature with screenshots and test results.

---

## 17. References

- Repository: https://github.com/Republikode/niskala
- README: https://github.com/Republikode/niskala/blob/main/README.md
- Agent instructions: https://github.com/Republikode/niskala/blob/main/AGENTS.md
- Package: https://github.com/Republikode/niskala/blob/main/package.json
- Issues #1–#13: see section 2.1.

---

**End of document.** The API contract and its assumptions remain drafts until approved by the product owner and backend team.
