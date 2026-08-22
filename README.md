# Dispersio - heavily inpsired by Alex Huang from Decade Golf

Dispersio is a golf shot dispersion tracker. Instead of just writing down
your score, you log **where each shot actually finished** relative to your
target — and Dispersio plots it on a chart, so a round builds up into a
visual picture of your miss pattern instead of just a number.

It's the kind of chart golf coaches and serious players already use:
a crosshair marking the target line, a couple of boundary lines for
reference, and a cluster of dots showing exactly how shots are missing —
left, right, long, short.

## How it works

1. **Start a round** — just a course name and date.
2. **Click on the chart** where a shot finished relative to your target.
   A panel opens so you can confirm the exact yardage and tag the shot:
   - which **hole** it was (1–18)
   - what kind of shot it was:
     - **T** — tee shot
     - **F** — approach shot played from the fairway
     - **R** — approach shot played from the rough
     - **X** — a recovery shot (blocked out, couldn't go straight at the
       green)
3. **Every shot from the whole round lands on one chart.** There's no
   flipping between holes — it's a single dispersion picture, exactly like
   the tracking boards this is modeled after. Each dot is labeled with its
   hole and shot code (e.g. `4R`, `12T`) so you can always tell which shot
   is which.
4. **Tap any dot (or its row in the table below) to edit or delete it** —
   fix a misclick, correct a yardage, or remove a bad entry.

Every shot is saved the instant you confirm it — there's no separate
"save" step, so nothing is lost if you close the tab mid-round.

## Running it locally

Dispersio is a local-only app — no account, no server to deploy, no data
leaving your machine. It stores everything in a single SQLite file.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Tech

Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, with SQLite
(`better-sqlite3`) for storage. The dispersion chart itself is hand-rolled
SVG — no charting library — so the click-to-place interaction and the
target-line/boundary styling could be built exactly to match the reference
tracking-board look.

## Status

This is an early, personal-use build. Working today: creating rounds,
logging shots by clicking the chart, and editing/deleting them. Not yet
built: derived stats (miss tendencies, hit rates), strokes-gained,
comparing dispersion across multiple rounds, and multi-user accounts.
