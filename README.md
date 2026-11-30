# Team Workout Tracker

CS 415/515-002 — Software Design & Development

A web app for athletes to log weight training and track progress, and for coaches to see what their team is doing.

**Live site:** https://team-workout-log.onrender.com/ (hosted on [Render](https://render.com), database on [Neon](https://neon.tech)).

## Team

- Connor Brynteson — cjbrynteson@crimson.ua.edu
- Jaxson Zuccala — jdzuccala@crimson.ua.edu

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React (Vite) |
| Backend | Node.js / Express |
| Database | PostgreSQL (Neon in production) |
| Auth | Session cookies (`express-session`), bcrypt passwords, security-question reset |
| Hosting | Render (Express serves the built React app and the API) |

## Features

- Sign up / log in as a coach or athlete; password change and "Forgot password?" via security question
- Athletes join a coach's team with a 6-digit team code
- Coaches create, edit, and delete workouts shared with their team
- Athletes log reps and weight per set; the last log of a workout is prefilled
- Coaches view each athlete's log
- Excel export (athlete log and full team log)

**Planned:** per-athlete workout assignment, custom exercises, max-lift records.

## Demo Accounts

Loaded by `server/db/seed.sql`:

| Email | Password | Role | Coach code |
|-------|----------|------|------------|
| `coach@demo.com` | `password123` | coach | `123456` |
| `athlete@demo.com` | `password123` | athlete | — |

Security answer for both: `fluffy` ("What was the name of your first pet?"). The athlete starts on the coach's team, and the coach starts with one workout, **Full Body A**.

## Local Setup

Choose **Docker** (fastest) or **Manual**. Either way, the app runs at:

| Piece | URL |
|-------|-----|
| React frontend | http://localhost:5173 |
| Express API | http://localhost:3000 (`/health` checks the DB) |
| PostgreSQL | `localhost:5432` |

### Option A: Docker

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine with Compose).

```bash
# 1. Build and start db, server, and client
docker compose up -d --build

# 2. Load the schema and demo accounts (first run only; if psql says
#    "the database system is starting up", wait a few seconds and retry)
docker compose exec -T db psql -U postgres -d team_workout_log < server/db/schema.sql
docker compose exec -T db psql -U postgres -d team_workout_log < server/db/seed.sql

# 3. Check it's working
curl http://localhost:3000/health   # {"status":"ok","db":"connected"}
```

Open http://localhost:5173.

- Logs: `docker compose logs -f`
- Stop: `docker compose down` (add `-v` to delete the database)
- After code changes: `docker compose up -d --build`

### Option B: Manual

**Prerequisites**

- Node.js 20.19+ or 22.12+ (`node -v`)
- PostgreSQL 14+ (`psql --version`)
  - macOS: `brew install postgresql@16 && brew services start postgresql@16`
  - Windows: [installer](https://www.postgresql.org/download/windows/) (remember the `postgres` password)
  - Ubuntu/WSL: `sudo apt install postgresql && sudo service postgresql start`

**1. Create the database**

The `postgres` user needs a password (Linux/WSL):

```bash
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"
```

(macOS/Homebrew: the superuser is usually your macOS username with no password; use it as `DB_USER` and drop `-U postgres`.)

From the repo root:

```bash
createdb -h localhost -U postgres team_workout_log
psql -h localhost -U postgres -d team_workout_log -f server/db/schema.sql
psql -h localhost -U postgres -d team_workout_log -f server/db/seed.sql
```

Both scripts are safe to re-run.

**2. Start the server**

```bash
cd server
cp .env.example .env   # set DB_PASSWORD (and DB_USER if not postgres)
npm install
npm start              # or `npm run dev` to restart on changes
```

| Variable | Purpose |
|----------|---------|
| `PORT` | API port. Keep `3000`; the frontend proxies to it. |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | Local Postgres connection. |
| `DATABASE_URL` | Optional. A Postgres connection string (e.g. Neon); overrides the `DB_*` values. |
| `SESSION_SECRET` | Signs login cookies. Any non-empty string locally. |

`.env` is git-ignored; never commit it.

**3. Start the frontend** (new terminal, from the repo root)

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

### Troubleshooting

| Symptom | Fix |
|---------|-----|
| `/health`: `password authentication failed` | `DB_USER` / `DB_PASSWORD` in `server/.env` don't match Postgres. |
| Demo logins fail but `/health` is ok | `server/.env` has a `DATABASE_URL`, so the server is using that database, not local Postgres. Remove it. |
| `/health`: `database "team_workout_log" does not exist` | Run `createdb` (Manual step 1). |
| `/health`: `ECONNREFUSED` | Postgres isn't running. |
| `relation "users" does not exist` | Schema not loaded. Run the `schema.sql` command for your setup. |
| `secret option required for sessions` | `server/.env` missing or `SESSION_SECRET` empty. |
| `EADDRINUSE ... :3000` / `:5432` | Port in use (often a local Postgres conflicting with Docker). Stop the other process. |
| Network error on login | Server isn't running. |
| `Unexpected token '<' ... is not valid JSON` | Server is running old code. Restart it. |

## Deployment

Production runs as a single Render web service from a Docker image: the root `Dockerfile` builds the React app to `client/dist` and Express serves it alongside the API. Every push to `main` that passes CI builds the image, smoke tests it, pushes it to `ghcr.io/connorbryntesonmain/team-workout-log`, and triggers Render's deploy hook with that image (the `deploy` job in `.github/workflows/ci.yml`).

Render setup (one time): create the service as **Deploy an existing image** from `ghcr.io/connorbryntesonmain/team-workout-log:latest`, set **Auto-Deploy** to Off, set **Health Check Path** to `/health`, and add the service's Deploy Hook URL as the GitHub secret `RENDER_DEPLOY_HOOK_URL`. Set these environment variables on Render: `DATABASE_URL` (Neon pooled connection string) and `SESSION_SECRET`. Load `server/db/schema.sql` into Neon once before first deploy.

## Verification Guide (for the TA)

With the app running locally (either setup):

| # | Do this | Expected result |
|---|---------|-----------------|
| 1 | `curl http://localhost:3000/health` | `{"status":"ok","db":"connected"}` |
| 2 | Open http://localhost:5173 and log in as `coach@demo.com` / `password123` | The **Profile** page shows Coach Code `123456`, Demo Coach, the email, role `coach`, and a member-since date. |
| 3 | Click **Workouts** in the nav bar | The seeded **Full Body A** workout and a **New Workout** button. |
| 4 | Click **New Workout**, name it `Leg Day`, add `Squat` / 3 sets / `8` reps, click **Save Workout** | The **Leg Day** table appears with **Edit** and **Delete** buttons. |
| 5 | Click **Edit**, change reps to `10`, click **Save Workout** | The table shows 10 reps. |
| 6 | Click **Team** in the nav bar | Demo Athlete is listed with their email. |
| 7 | Click **Profile**, then **Log Out** | You return to the login page. |
| 8 | Log in as `athlete@demo.com` / `password123` | The Profile page shows role `athlete`, Team Code `123456`, Coach Name: Demo Coach, a **Leave Team** button, and no **Team** tab. |
| 9 | Click **Leave Team** | The **Enter Team Code** box appears. |
| 10 | Enter `999999` and click **Join** | The error "team code does not exist" appears. |
| 11 | Enter `123456` and click **Join** | The page shows Team Code `123456`, Coach Name: Demo Coach, and a **Leave Team** button. |
| 12 | Click **Workouts**, then **Log This Workout** under Leg Day | A form with one row per set, reps prefilled with `10`. |
| 13 | Enter weights (e.g. `225`), leave one blank, click **Save Log** | **My Log** shows Leg Day with today's date; the blank weight shows "Bodyweight". |
| 14 | Click **Log This Workout** under Leg Day again | The form is prefilled with the reps and weights you just logged. Click **Cancel**. |
| 15 | In **My Log**, click **Download Log** | `my-workout-log.xlsx` downloads with one row per set. |
| 16 | Log out, log in as `coach@demo.com`, click **Team** | Demo Athlete is listed with their email. |
| 17 | Click **View Workout** next to Demo Athlete | The athlete's logged Leg Day opens under that row; the button changes to **Hide Workout**. |
| 18 | Click **Download Team Log** | `team-workout-log.xlsx` downloads with one sheet per athlete. |
| 19 | Log out, try `athlete@demo.com` with a wrong password | The error "invalid email or password" appears. |
| 20 | Click **Sign Up**, create a new account, pick a role and a security question, and enter an answer | You land on that new account's Profile page. |
| 21 | Log out, try signing up again with the same email | The error "email already registered" appears. |
| 22 | On the login page click **Forgot password?**, enter the new account's email, click **Continue** | Your security question appears with answer and new-password boxes. |
| 23 | Enter a wrong answer and a new password, click **Reset Password** | The error "incorrect security answer" appears. |
| 24 | Enter the correct answer, click **Reset Password**, then log in with the new password | "Your password has been updated." Login works with the new password. |
| 25 | On **Profile**, click **Reset Password**, enter the current and a new password, click **Save Password** | "Password updated" appears. |

## Tests

See [docs/TESTING.md](docs/TESTING.md) for details and coverage. CI runs all suites plus a Docker Compose smoke test on every push.

| Suite | Folder | Command | Needs |
|-------|--------|---------|-------|
| Server unit (73) | `server/` | `npm test` / `npm run test:coverage` | Nothing (DB stubbed) |
| Server integration (27) | `server/` | `npm run test:integration` | Postgres + `server/.env` (uses its own `<DB_NAME>_test` DB) |
| Client unit (85) | `client/` | `npm test` / `npm run test:coverage` | Nothing (`fetch` stubbed) |

## Docs

[Design diagram](docs/design_diagram.md) · [ADRs](docs/ADR.md) · [Backlog](docs/BACKLOG.md) · [Risk register](docs/risk_register.md) · [Testing](docs/TESTING.md)
