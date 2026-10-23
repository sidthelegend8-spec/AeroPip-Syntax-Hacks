# Contrail

Contrail is an interactive aviation ground school for high school students and beginners. Short lessons, instant
feedback, practice sets and visible progress cover two subjects:

- **Flight Fundamentals** (8 lessons): how airplanes fly, the four forces, lift and drag, thrust and weight, axes and
  flight controls, pitch/roll/yaw, the six basic instruments, and a review.
- **Navigation and Flight Planning** (10 lessons): navigation methods, latitude and longitude, sectional charts,
  heading/track/course, variation and deviation, wind correction, distance/speed/time, fuel planning, route planning,
  and a review.

Contrail is an independent educational project. It is not FAA-approved training, its practice questions are original
(not FAA test questions), and its tools must never be used for real flight planning or navigation.

## Features

- Lesson player with 8 question formats: multiple choice, true/false, match, identify (tap a lettered marker on a
  diagram), order, numeric, scenario and diagram reading. Every answer gets an explanation; missed questions are re-asked
  at the end of the lesson. Progress is saved after every step, so a refresh resumes where you left off.
- Hand-built SVG diagrams: airfoil with flow lines, side and top views with control surfaces, four forces, axes, bank
  and load factor, drag curve, all six flight instruments, compass rose, globe grid, a stylised chart excerpt, wind
  triangle and a route map.
- Two interactive labs: a four forces explorer (`/lab/four-forces`) and a route planner (`/lab/route-planner`), also
  embedded in lessons.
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

Open http://localhost:3000. No environment variables are needed for local development.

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
| `NEXT_PUBLIC_SUPABASE_URL` | No | Enables cloud persistence (with the key below). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | No | Supabase publishable (anon) key. Safe to expose; access is limited by row-level security. |

## Persistence

All progress is an append-only event log (`answer.recorded`, `lesson.completed`, `practice.completed`) plus a profile
and lesson drafts. XP, streaks, mastery, the review queue and achievements are derived from the log by pure functions
in `src/lib/progress/`. Storage adapters only persist events:

- **Browser (default):** `localStorage`, validated with zod on load. Corrupt data is backed up and the learner sees a
  clear notice. The UI states that progress lives in this browser on this device. If storage is blocked, an in-memory
  store is used and the UI warns that progress will be lost when the tab closes.
- **Supabase (optional, not connected in this deployment):** `src/lib/progress/stores/supabase-store.js`. To enable:
  1. Create a Supabase project.
  2. Run `supabase/migrations/0001_contrail_progress.sql` (tables `profiles`, `progress_events`, `lesson_drafts`, all
     with row-level security scoped to `auth.uid()`).
  3. In the dashboard, enable **Authentication > Sign In / Providers > Allow anonymous sign-ins** (guests sign in
     anonymously). Consider enabling CAPTCHA for anonymous sign-ins.
  4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and redeploy.

  The row mappers are unit tested; the adapter itself has not been exercised against a live project yet. XP is computed
  on the client, so a learner could only inflate their own record (there are no leaderboards).

Identity is isolated in `src/lib/auth/learner.js`, so an account provider can be added later without touching lesson
logic. There is no Google or other external sign-in.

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
src/app/(app)/         learner pages (noindex): /learn, lessons, /practice, /progress, /settings
src/components/        ui, layout, dashboard, lesson, questions, diagrams, lab, practice, progress, marketing
src/content/           subjects, lessons, schema, visual registry, references
src/lib/progress/      events, dates, xp, streak, mastery, review, achievements, derive, stores
src/lib/               scoring, practice selection, nav math, forces model, notifications, SEO
supabase/migrations/   optional cloud schema
```

## Deployment

The app deploys to Vercel with no configuration. Set `NEXT_PUBLIC_SITE_URL` to the production domain so canonical
URLs and the sitemap use it.
