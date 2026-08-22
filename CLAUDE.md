# Dispersio

A golf shot dispersion tracker. Each round, the user logs shots relative to a
target line/crosshair (like a golf-sim dispersion chart) and gets a visual
scatter plot of misses across 18 holes, plus simple derived stats.

## Status

Early build. Local-only, single-user MVP — no auth, no deployment yet.
Multi-user accounts were explicitly deferred, not rejected; see "Future" below.

## Domain model (important — get this right)

Each shot record is tagged `{hole}{code}`, e.g. `4R`, `15T`, `7X`:

- The **number is the hole number (1–18)**, not a shot sequence count.
- The **letter is the shot situation/lie the shot was played FROM**, not
  where the ball ended up:
  - `T` = tee shot
  - `F` = approach shot played from the fairway
  - `R` = approach shot played from the rough
  - `X` = recovery shot — ball was blocked out and couldn't go directly at
    the green (not a penalty/lost-ball marker; that was an earlier
    misreading and should not resurface)

A dot's position on the chart is the shot's finish point relative to the
target line: lateral offset (left/right of the vertical target line) and
long/short offset (relative to the horizontal reference line). The crosshair
lines and dotted boundary lines are the target line and dispersion/fairway
boundaries, not gridlines with numeric meaning on their own.

Strokes-gained-style numbers (e.g. "+0.22 Approach") require a real
expected-strokes baseline table and are deliberately out of scope for v1 —
don't approximate this with a made-up formula. Ship the dispersion chart +
simple stats (avg lateral miss, avg long miss, left/right bias %, counts by
shot type) first.

## Tech stack

- Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui for standard
  screens (lists, forms).
- Storage: SQLite via `better-sqlite3`, a single local `.db` file. No ORM —
  the schema is two small tables (`rounds`, `shots`); raw SQL is fine and
  keeps one less dependency to keep in sync.
- No charting library for the dispersion chart itself — hand-rolled SVG with
  pointer-event handlers for click-to-place. Charting libs (Recharts/Visx)
  are built for static rendering, not this interaction.
- Mobile-first layout — this gets used on a phone standing on a tee box, not
  at a desk.
- Run with `npm run dev`. No deployment target yet.

## Data model (current)

```
rounds: id, course_name, played_on (date)
shots:  id, round_id (fk), hole (1-18), shot_type ('T'|'F'|'R'|'X'),
        lateral_offset (yards, signed, + = right), long_offset (yards,
        signed, + = long), club (nullable), notes (nullable)
```

## Future (deferred, not decided against)

- Multi-user accounts + auth. Likely path if/when needed: Supabase
  (Postgres + Auth + RLS) — chosen over Clerk+separate-Postgres because it's
  one service instead of two, and RLS maps cleanly onto "user only sees
  their own rounds." The current SQLite schema is intentionally simple
  enough to port straight over.
- Strokes-gained calculation once a credible baseline expected-strokes table
  is sourced.
- Multi-round trends (dispersion overlaid across rounds, bias drift over
  time).

## Conventions

- Keep it simple — this is a small personal tool, not a platform. Avoid
  premature abstraction (no ORM, no API layer beyond Next.js Server
  Actions, no service split).
