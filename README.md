# Half-marathon schedule

A personal training companion for a first Toronto half marathon in 2027.

## Website

The GitHub Pages website is served from `docs/` on the `master` branch. It uses plain HTML, CSS, and JavaScript; no build or installation is required.

- `docs/index.html`: page structure
- `docs/style.css`: responsive styling
- `docs/app.js`: training schedule and browser-local run logs
- `docs/fueling.js`: fueling guidance and carbohydrate packing calculator

Run logs stay in the current browser and do not sync between devices or website addresses.

The separate local `toronto-2027/` checkout and deployment archive are ignored here; they are not required for GitHub Pages.

## Half-marathon training route

The goal is a first 21.1 km half marathon. The half marathon is October 17, 2027, confirmed by the user. The event start time needs confirmation.

Training begins Saturday, December 5, 2026 with a 30-minute run/walk session and Sunday recovery. The next ten full weeks use three weekly run/walk sessions. Tuesday, Thursday and Sunday are the initial regular run days. Four runs begin March 15 if recovery supports it. The May 10–July 25 base phase builds toward comfortable 25–30 km weeks, with lower-volume weeks and optional rest or other enjoyable activity. The half-marathon build starts July 26 if ready.

The peak training week is September 20–26, with 6 + 7 + 6 + 20 = 39 km across Tuesday, Wednesday, Thursday and Sunday. The optional 20 km long run on September 26 follows 16–18 km outings and is a provisional ceiling to review with a qualified running coach based on duration and recovery. September 27–October 3 reduces training to 28 km with a 14 km Sunday run. October 4 starts the final two-week taper. Race week has 7 km of easy training plus the 21.0975 km race. Both May 9 and July 11 checkpoints are comfortable 10 km outings replacing Sunday’s run.

Progression follows current fitness, energy, recovery and enjoyment. Repeat, shorten or take a break from the framework when needed. The app does not automatically reschedule dates after repeated weeks. A coach can help review the plan and breaks before the longer-distance block.

## Consistency and maintenance

See [PROGRAM_REVIEW.md](PROGRAM_REVIEW.md) for the full 46-week audit, including the opening weekend, current targets, unit definitions, and remaining readiness decisions.

Optional strength is attached to Tuesday/Thursday easy runs, phased in gradually, reduced in the taper, and omitted in race week. Recovery-day walking remains optional. Race week summaries display 7 km training plus the half marathon separately.

After editing files in `docs/`:

1. Run `python3 scripts/prepare-site.py` to refresh asset versions and the available local preview mirror.
2. Run `node --test tests/program.test.cjs` to check calendar, progression, checkpoints, taper, session guidance, fueling, and asset consistency.
3. Commit and push the changes on `master` to publish through GitHub Pages.

Local preview: `python3 -m http.server 4173 --directory docs` from the repository root.
