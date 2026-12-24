# PilotPip

PilotPip is an interactive aviation ground school for high school students and beginners. Short lessons, instant
feedback, practice sets and visible progress cover two subjects:

- **Flight Fundamentals** (8 lessons): how airplanes fly, the four forces, lift and drag, thrust and weight, axes and
  flight controls, pitch/roll/yaw, the six basic instruments, and a review.
- **Navigation and Flight Planning** (10 lessons): navigation methods, latitude and longitude, sectional charts,
  heading/track/course, variation and deviation, wind correction, distance/speed/time, fuel planning, route planning,
  and a review.

PilotPip is an independent educational project. It is not FAA-approved training, its practice questions are original
(not FAA test questions), and its tools must never be used for real flight planning or navigation.

## Features

- Lesson player with 8 question formats: multiple choice, true/false, match, identify (tap a lettered marker on a
  diagram), order, numeric, scenario and diagram reading. Every answer gets an explanation; missed questions are re-asked
  at the end of the lesson. Progress is saved after every step, so a refresh resumes where you left off.
- Hand-built SVG diagrams: airfoil with flow lines, side and top views with control surfaces, four forces, axes, bank
  and load factor, drag curve, all six flight instruments, compass rose, globe grid, a stylised chart excerpt, wind
  triangle and a route map.
- Six interactive labs under `/lab` and `/tools`, also embedded in lessons: four forces, route planner, airspace explorer,
  METAR decoder, load and balance, and radio practice.
- Radio practice: missions are plain data in `src/content/radio`, graded by `src/lib/radio/check.js`. The voice clips in
  `public/radio` are recorded with `node scripts/radio-voice.mjs` from `video/`; re-record a clip whenever its line changes.
- XP, daily goals, streaks, 10 achievements and per-concept mastery, all derived from an event log.
- Practice center: mixed, timed (15 questions in 15 minutes), by subject, by lesson, review mistakes and weak areas,
  with topic-level results, recommendations and attempt history.
- Public, indexable curriculum pages with metadata, Open Graph image, JSON-LD, sitemap and robots.txt. Personal pages are
  `noindex` and disallowed.

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are needed: without them,
sign-in is hidden and reports can't be sent.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build (prerenders every public page and lesson) |
| `npm start` | Serve the production build |
| `npm test` | Run the Vitest suite (engine, scoring, nav math, content validation, diagrams) |
| `npm run lint` | ESLint |

## Environment variables

See `.env.example`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended in production | Canonical URLs, Open Graph, sitemap. Falls back to Vercel's production URL, then `http://localhost:3000`. |
| `NEXT_PUBLIC_SIGN_IN` | No | `on` offers Google sign-in. Anything else hides it without losing any data. |
| `DATABASE_URL` | For reports and accounts | Neon database address. **Secret**, server only. |
| `GOOGLE_CLIENT_ID` | For accounts | ID of our Google client. Public. |
| `GOOGLE_CLIENT_SECRET` | For accounts | Its secret. **Secret**, server only. |
| `SIGN_IN_SECRET` | For accounts | At least 32 random characters. **Secret**, server only. Changing it signs everyone out. |

## Accounts

Guests can use everything without an account. Signing in with Google saves progress to an account and brings it to every
device. The browser only talks to our own routes. They run sign-in with [Better Auth](https://better-auth.com) and keep
everything in Neon (project `PilotPip`):

| Route | What it does |
| --- | --- |
| `POST /api/auth/google` | Starts Google sign-in |
| `GET /api/auth/callback/google` | Where Google sends people back: checks who it is and signs them in |
| `GET /api/auth/session` | Says who is signed in |
| `POST /api/auth/sign-out` | Signs out on this device |
| `GET`, `POST`, `DELETE /api/progress` | Reads, saves and resets the signed-in learner's progress |
| `DELETE /api/account` | Deletes the account and everything in it |
| `POST /api/report` | Files a report or feedback (guests too) |
| `GET /api/clean-up` | Weekly job: deletes reports older than 12 months and sign-ins that ran out |

- **Who is asking** always comes from the checked sign-in cookie. The page also says which account it is showing
  (`x-account`), and the server answers 401 if the two differ, so a page left open on a shared computer can't mix two
  people's progress. All database code is in `src/lib/server/`, and every statement names the account.
- **Limits per account** are in `LIMITS` in `src/lib/server/progress-db.js`. Everyone shares one small database.
- **Tables** are in `neon/migrations/`. Accounts are in `learners`; deleting one deletes its progress, sign-ins and link
  to Google. Read reports in Neon under Tables > `reports`. The `neon_auth` tables are from Neon's own sign-in, which we
  no longer use.
- **After Google**, the server sends the browser to `/auth/callback`, which continues to the page the learner started
  from (same-site paths only).
- **Google must know the address.** Its client lists `<site>/api/auth/callback/google` as an authorized redirect address
  for each site that offers sign-in. Google's page shows that site's name.
- **Updating Better Auth is our job.** Run `npm audit` now and then, and update it when a security fix comes out.

## Persistence

All progress is an append-only event log (`answer.recorded`, `lesson.completed`, `practice.completed`) plus a profile
and lesson drafts. XP, streaks, mastery, the review queue and achievements are derived from the log by pure functions
in `src/lib/progress/`. Stores in `src/lib/progress/stores/` only persist events:

- **Guests** (`local-store.js`): `localStorage` under `contrail.progress.v1`, validated with zod on load. Corrupt data is
  backed up and the learner sees a clear notice. If storage is blocked, an in-memory store is used and the UI warns that
  progress will be lost when the tab closes.
- **Signed-in learners** (`cloud-store.js`): the account holds the real copy. The browser keeps a second copy and a list
  of what hasn't been sent, so lessons work offline. It sends about 2 seconds after a lesson, within 30 seconds after an
  answer, and when the page is hidden or closed. Sending twice is safe: events count once by ID, and for settings and
  drafts the newest change wins. Guest progress on the device moves in at sign-in. Signing out removes the copy once
  everything has been sent.

XP is worked out in the browser, so a learner could only inflate their own record (there are no leaderboards).

## Rules

- **XP:** first lesson completion 15 + up to 10 for first-try accuracy; first replay of a lesson each day 5, later
  replays 0. Practice: 1 per correct answer (sets of 5 or more), max 20 per set. Review: 2 per mistake cleared, max 20.
  Practice and review XP together are capped at 60 per day.
- **Streak:** consecutive local calendar days with a completed lesson or practice set. Day keys are computed in the
  learner's time zone when the activity happens.
- **Mastery:** per concept, from the 5 most recent first-try answers. Mastered needs at least 3 answers, 80% or more,
  and the latest answer correct. Mastered concepts unpractised for 21 days are flagged for a refresher.
- **Review list:** a missed question stays until it is answered correctly in a later session.

## Content

Lessons are plain JS modules in `src/content/lessons/<subject>/<lesson>.js`, validated by `src/content/schema.js`. The
diagrams a lesson may use, their props and their identify targets are listed in `src/content/visuals.js`. Adding a
subject means adding a lessons folder and an entry in `src/content/subjects.js`. `npm test` checks every lesson (ids,
answers, concept coverage, no em dashes) and renders every diagram exactly as the lessons use it.

References point to the FAA Pilot's Handbook of Aeronautical Knowledge (FAA-H-8083-25C), Airplane Flying Handbook
(FAA-H-8083-3C), Aeronautical Chart Users' Guide, Private Pilot ACS (FAA-S-ACS-6C) and 14 CFR 91.151.

## Project structure

```
src/app/(site)/        public pages: landing, curriculum, labs, legal
src/app/(app)/         learner pages (noindex): /learn, /lessons, lessons, /practice, /progress, /tools, /settings
src/app/auth/callback/ the page people see on the way back from Google
src/components/        ui, layout, dashboard, lesson, questions, diagrams, lab, practice, progress, marketing
src/content/           subjects, lessons, schema, visual registry, references
src/lib/progress/      events, dates, xp, streak, mastery, review, achievements, derive, stores
src/lib/server/        database and sign-in code, never sent to the browser
src/lib/               scoring, practice selection, nav math, forces model, notifications, SEO
neon/migrations/       database tables
supabase/              the reports inbox used before Neon; can go once Neon is live
```

## Deployment

Run `neon/migrations/` on Neon's `production` branch and set the variables above in Vercel first. Set `NEXT_PUBLIC_SITE_URL` to the production domain so canonical
URLs and the sitemap use it.
