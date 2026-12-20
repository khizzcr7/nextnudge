# NextNudge — the follow-up engine for job seekers

**Category: Workplace Efficiency** (`#workplace-efficiency`) — built for the
[AWS Amplify Your Ideas Competition](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae).

> Job seekers don't lose opportunities because they applied badly. They lose
> them because the follow-up never happened. NextNudge watches every
> application, computes when silence has lasted long enough, ranks what to
> chase today, and drafts the email for you.

## The problem

A serious job hunt means 50–200 live applications across job boards, company
sites and referrals. Each one has a different silence tolerance: a week after
applying, five days after a screening call, three after an interview. Spreadsheets
don't compute any of that, so follow-ups happen late, twice, or never — and
good applications die of neglect. NextNudge turns the spreadsheet into an
engine: stage-aware cadence clocks, a staleness score per application, a
"due today" queue ranked by urgency, and one-click follow-up drafts in three
tones. Sending a follow-up resets the clock; logging a reply advances the
stage and tightens the cadence.

## Features

- **Nudge engine** — stage-aware follow-up cadences (applied 7d, screening 5d,
  interview 3d, offer 2d, ghosted 21d) with a 0–100 staleness score.
- **Due-today queue** — everything that needs chasing, most urgent first.
- **Draft generator** — stage- and tone-aware follow-up emails (polite /
  direct / warm), personalised with company, role, contact and days silent.
- **Pipeline stats** — response rate, average days to first reply, overdue count.
- **One-click demo data** — a realistic sample pipeline so the engine can be
  evaluated in seconds.
- **Accessible, responsive UI** — works on phone and desktop, no sign-in wall
  for the demo experience.

## Tech stack

- React 19 + TypeScript + Vite (frontend)
- AWS Amplify (Gen 3) — hosting, managed PostgreSQL, email/password auth,
  Data API with row-level security (backend wiring in progress; the data layer
  in `src/store.ts` is shaped like the Amplify Data API so the swap is one file)
- Built with the **AWS Amplify skill** from the AWS Agent Toolkit
  (see `docs/agent-toolkit-proof/`)

## Run it locally

```bash
npm install
npm run dev
```

Then open the printed URL and click **Load demo pipeline**.

Production build:

```bash
npm run build
npm run preview
```

## Deploy on Amplify

1. Connect this repository in the Amplify console (or run the Amplify CLI
   deploy flow from the Agent Toolkit skill).
2. Amplify reads `amplify.yml`: `npm ci`, `npm run build`, publish `dist/`.
3. The app runs on the Amplify free tier; expected running cost at demo
   scale is **$0/month** (static hosting + free-tier backend allowances).

## Project layout

```
src/
  App.tsx       UI: due-today queue, pipeline, stats, draft modal
  nudge.ts      the nudge engine (cadences, staleness, stats)
  templates.ts  stage/tone follow-up email drafts
  store.ts      data layer (localStorage today, Amplify Data API shape)
  seed.ts       one-click demo pipeline
  types.ts      domain types
docs/
  agent-toolkit-proof/   Agent Toolkit Amplify skill usage proof
BUILD_PLAN.md   scope, weekly plan, video + article outlines, checklist
```

## License

MIT — see `LICENSE`.
