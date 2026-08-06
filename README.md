# FitTrack

A full-stack workout tracking application for individuals and personal trainers.
Log workouts, filter and sort your history, and view progress on a stats dashboard.

Built for CMS22204 Full Stack Application Development — Ravensbourne University London.

## Problem Statement

Casual gym-goers often log workouts inconsistently (notes apps, spreadsheets, memory)
and have no easy way to see whether they're actually progressing. FitTrack gives
users one place to log every session and see trends over time. Trainers get a
role that lets them review a specific client's log.

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast dev server, component-based UI, industry standard |
| State management | React Context API | Global auth state without prop drilling |
| Backend | Node.js + Express | Lightweight, unopinionated REST API framework |
| ORM | Sequelize | Node.js equivalent of Django's ORM — model-based DB access |
| Database | SQLite (dev) | Zero-config, file-based; swappable to PostgreSQL for production |
| Auth | JWT + bcrypt | Stateless auth; passwords are salted and hashed, never stored in plain text |
| Charts | Recharts | React-native charting library for the dashboard |

> Note: the original brief mentions "Django ORM" under the Node.js backend section.
> Django ORM is Python-only, so we use Sequelize — the direct Node.js equivalent —
> to fulfil the same requirement (ORM-based data persistence).

## Project Structure

```
fittrack/
├── backend/
│   ├── config/database.js      # Sequelize connection
│   ├── models/                 # User, Workout, associations
│   ├── middleware/auth.js      # JWT verification + role checks
│   ├── routes/                 # auth, workouts, dashboard endpoints
│   └── server.js               # Express app entry point
└── frontend/
    └── src/
        ├── api/client.js       # axios instance with auth interceptor
        ├── context/AuthContext.jsx
        ├── components/         # Navbar, ProtectedRoute
        └── pages/               # Login, Register, Dashboard, Workouts
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Get JWT |
| GET | /api/workouts | Yes | List workouts (supports `?type=&from=&to=&sortBy=&order=`, plus `?userId=` for trainers viewing a client) |
| POST | /api/workouts | Yes | Log a new workout |
| PUT | /api/workouts/:id | Yes | Edit a workout |
| DELETE | /api/workouts/:id | Yes | Delete a workout |
| GET | /api/dashboard/summary | Yes | Aggregated stats (totals, weekly trend, type breakdown). Trainers may pass `?userId=` to view a specific client's dashboard instead of their own |
| GET | /api/users/clients | Trainer only | Lists client (`role: user`) accounts, used to populate the trainer's "viewing dashboard for" dropdown |

> Role-based access is enforced on both `/api/workouts` and `/api/dashboard/summary` — a trainer passing `?userId=` sees that client's data, while a regular user's `?userId=` is always ignored server-side and they only ever see their own records.

## Data Models

**User**: id, name, email (unique), password (hashed), role (`user` \| `trainer`)
**Workout**: id, type (`cardio`\|`strength`\|`flexibility`\|`sports`), durationMinutes,
caloriesBurned, notes, date, userId (FK → User)

## Setup & Running Locally

### Backend
```bash
cd backend
npm install
cp .env.example .env      # edit JWT_SECRET if you like
npm run dev                # starts on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                # starts on http://localhost:5173, proxies /api to :5000
```

Open http://localhost:5173, register an account, and start logging workouts.

## Architecture / Data Flow

1. The React frontend sends all requests through a single axios instance
   (`api/client.js`), which automatically attaches the JWT from `localStorage`.
2. Express receives the request; protected routes run through `middleware/auth.js`,
   which verifies the JWT and attaches `req.user`.
3. Route handlers use Sequelize models to query SQLite. Sequelize translates
   JS method calls (`Workout.findAll(...)`) into SQL under the hood.
4. For the dashboard, raw rows are aggregated server-side (totals, weekly
   grouping, type breakdown) before being sent to the frontend — keeping
   that logic out of the UI layer.
5. The frontend renders results with React state; the dashboard's chart
   uses Recharts to visualize the weekly trend data.

## Known Limitations / Future Improvements

- No password reset flow
- No pagination on the workout list (fine at demo scale, would need it at production scale)
- No automated test suite yet (optional per brief; would add Jest + Supertest for the API)
- Not yet containerized or deployed (optional per brief)
