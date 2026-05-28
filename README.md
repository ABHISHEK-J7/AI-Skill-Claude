# Claude + Anthropic AI Training Program — MERN Platform

A complete training-management platform for the **AI Ready Engineer Program**
(B.Tech students). Built as three apps that share one MongoDB-backed REST API,
all styled with **Claude's brand palette** (Crail orange `#D97757`, cream
`#F5F4EE`, slate `#262625`, manilla `#EBDBBC`).

```
AI Skill Claude/
├── AI Skill Claude Backend/   ← Node + Express + MongoDB API (port 5000)
├── AI Skill Claude Frontend/  ← Public site + Trainee + Trainer (port 5173)
└── AI Skill Claude Admin/     ← Admin console (port 5174)
```

## What's included

### Backend (`AI Skill Claude Backend`)
- Express REST API with JWT auth and role-based middleware
- Mongoose models: `User`, `Course`, `Module`, `Task`, `Submission`,
  `MockTest`, `Question`, `TestAttempt`, `Progress`
- Routes for auth, users, courses, modules, tasks, submissions, mock tests,
  test attempts, progress, and dashboards
- Centralised error handler, CORS, validation, password hashing
- Seed script that loads the full curriculum, 5 courses with all modules &
  topics, sample trainer + trainee tasks, and 3 mock tests with questions

### Frontend (`AI Skill Claude Frontend`)
- Public: Landing, About, Courses, Certifications, Login
- Trainee: Dashboard, My Courses, Module Details, Practice Tasks, Submit
  Task, Mock Tests, Test Attempt (with live timer), Results, Result
  Details, Progress, Certificates
- Trainer: Dashboard, Assigned Courses, Concepts to Deliver (with session
  completion notes), Trainee Submissions (review + marks + feedback)
- Reusable components: cards, badges, sidebar, dashboard header,
  responsive Tailwind layout

### Admin (`AI Skill Claude Admin`)
- Admin Dashboard with totals, course-wise progress, recent activity
- Manage Users (CRUD + role assignment + course assignment)
- Manage Courses & Modules (CRUD with topics, level, color, status)
- Trainer Tasks & Trainee Tasks (CRUD, with assignment to specific users or
  open to all)
- Mock Tests: list + create/edit form with questions (MCQ / short answer /
  coding), publish/unpublish toggle, trainer-visibility flag
- Submissions: review and give marks + feedback
- Admin-only login (the same JWT-protected `/api/auth/login` endpoint with
  role guard in the AuthContext)

> **Mock test rule** — Trainees only see tests that admin has *published*.
> Trainers don't see tests unless visibility is set to `trainer_visible`.

---

## Prerequisites

- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017`
  (or set `MONGO_URI` in `.env`)

## Setup

### 1) Backend
```bash
cd "AI Skill Claude Backend"
npm install
cp .env.example .env        # already created for you — adjust if needed
npm run seed                # seeds curriculum + users + tasks + tests
npm run dev                 # starts API on http://localhost:5000
```

### 2) Frontend (public + trainee + trainer)
```bash
cd "AI Skill Claude Frontend"
npm install
npm run dev                 # http://localhost:5173
```

### 3) Admin console
```bash
cd "AI Skill Claude Admin"
npm install
npm run dev                 # http://localhost:5174
```

Open three terminals (one per app) and run them in parallel.

---

## Seed login credentials

| Role     | Email                                   | Password     |
|----------|------------------------------------------|--------------|
| Admin    | `admin@aiskillclaude.com`                | `Admin@123`  |
| Trainer  | `aanya.trainer@aiskillclaude.com`        | `Trainer@123`|
| Trainer  | `vikram.trainer@aiskillclaude.com`       | `Trainer@123`|
| Trainee  | `aarav@aiskillclaude.com` *(+4 more)*    | `Trainee@123`|

- **Admin** signs in at `http://localhost:5174`.
- **Trainer / Trainee** sign in at `http://localhost:5173/login`.

---

## API reference (high level)

| Method | Path                                | Access            |
|--------|-------------------------------------|-------------------|
| POST   | `/api/auth/register`                | public            |
| POST   | `/api/auth/login`                   | public            |
| GET    | `/api/auth/profile`                 | any auth          |
| GET    | `/api/courses`                      | public            |
| GET    | `/api/courses/:id`                  | public            |
| POST/PUT/DELETE | `/api/courses[/:id]`       | admin             |
| GET    | `/api/modules/course/:courseId`     | public            |
| POST/PUT/DELETE | `/api/modules[/:id]`       | admin             |
| GET    | `/api/users`                        | admin             |
| POST/PUT/DELETE | `/api/users[/:id]`         | admin             |
| POST   | `/api/tasks`                        | admin             |
| GET    | `/api/tasks/trainer`                | trainer           |
| GET    | `/api/tasks/trainee`                | trainee           |
| PATCH  | `/api/tasks/:id/complete`           | trainer / trainee |
| POST   | `/api/submissions`                  | trainee           |
| GET    | `/api/submissions/mine`             | trainee           |
| GET    | `/api/submissions/task/:taskId`     | admin / trainer   |
| GET    | `/api/submissions/trainer`          | trainer           |
| GET    | `/api/submissions/all`              | admin             |
| PUT    | `/api/submissions/:id/feedback`     | admin / trainer   |
| POST   | `/api/mock-tests`                   | admin             |
| GET    | `/api/mock-tests`                   | admin / trainer (visibility-filtered) |
| GET    | `/api/mock-tests/trainee`           | trainee (published only) |
| GET    | `/api/mock-tests/course/:courseId`  | any auth (role-filtered) |
| PUT/DELETE | `/api/mock-tests/:id`           | admin             |
| PATCH  | `/api/mock-tests/:id/publish`       | admin             |
| POST   | `/api/test-attempts/start`          | trainee           |
| POST   | `/api/test-attempts/submit`         | trainee           |
| GET    | `/api/test-attempts/my-results`     | trainee           |
| GET    | `/api/test-attempts/:id`            | any auth          |
| GET    | `/api/progress/:traineeId`          | any auth          |
| GET    | `/api/dashboard/admin`              | admin             |
| GET    | `/api/dashboard/trainer`            | trainer           |
| GET    | `/api/dashboard/trainee`            | trainee           |

---

## Tech stack

- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs, express-validator,
  morgan, dotenv, cors
- **Frontends:** React 18, Vite, React Router 6, Tailwind CSS, Axios,
  react-hot-toast

## Notes

- The Tailwind config in both frontends defines a `claude.*` palette so you
  can use classes like `bg-claude-crail`, `text-claude-text`, `border-claude-border`.
- MCQ questions are auto-graded; short-answer and coding questions are
  stored for manual review (admin/trainer can adjust marks via the
  submissions review flow if needed).
- Progress is recomputed when a trainee's dashboard or progress page loads
  (based on reviewed submissions and submitted test attempts).
