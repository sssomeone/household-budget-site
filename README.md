# Hearth Ledger — Household Budget Planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/sssomeone/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/sssomeone/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the Rivera family: Maya teaches, Alex nurses,
Leo (8) and Nora (5) keep them busy. It is a working planner, not a mockup —
every page does what it says, with the family's real November 2026 numbers.

## What it does

- **Overview** — the month at a glance: take-home pay, spending, savings,
  what is left, a donut of where the money went, the bills still to pay,
  the closest savings goal, and the latest card purchases.
- **Budget** — every category against its plan, with a 50/30/20 check and
  an Edit control on each row. Budgets are editable and stick.
- **Spending** — the full transaction list for the month, filterable by
  category, searchable by shop, with a working add-a-purchase form.
- **Bills** — the recurring bills, what is paid and what is still open,
  with Mark paid / Undo.
- **Goals** — four savings goals with progress rings, quick +$50 / +$100
  top-ups, custom amounts, and a form to start a new goal.
- **Insights** — nine months of spending vs. savings as a bar chart, the
  biggest movers against last month, and three tips read off the numbers.

## How it runs

Static files under `app/` — no build step, no network, no account. Open
`app/index.html` in a browser (serve the folder with any static server;
ES modules need `http://`, not `file://`). Edits are kept in the browser's
local storage on that device only; "Reset the demo data" in the footer
restores the starting figures.

## Layout

- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to
  the output directory and writes `dossier.json` with the vendored
  make.fun library.
- `app/index.html` — the shell: header, navigation, footer.
- `app/style.css` — the whole look: warm paper, deep green, terracotta.
- `app/data.js` — the household's data: three months of budgets, the
  transactions behind them, the bills, the goals.
- `app/money.js` — money math: formatting, monthly totals, the 50/30/20 split.
- `app/charts.js` — the canvas charts: donut, bars, progress rings.
- `app/views.js` — the six pages.
- `app/main.js` — the router, the state, and every control's wiring.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `screenshots/` — four renders of the site running: the overview, the
  budget page, the transactions page, and the overview on a phone.

## Local check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/` with `app/`, `screenshots/` and `dossier.json`.
Run it twice and compare: the two runs must write the same bytes.

Built for make.fun's "Make the best household budget site" bounty.
