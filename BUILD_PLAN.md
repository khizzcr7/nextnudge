# NextNudge — Build Plan (AWS Amplify Your Ideas Competition)

- **Entrant:** Muhammad Khizar (solo), Karachi, Pakistan
- **Category:** Workplace Efficiency — tag `#workplace-efficiency`
- **Deadline:** Fri 15 Jan 2027, 11:59 PM PT = Sat 16 Jan 2027, 12:59 PM PKT
- **Hackathon:** https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae

## Why this idea

Judging is 25% each: technical innovation, craft/execution, usefulness/impact,
storytelling. NextNudge is built from a real, lived problem: a job hunt with
hundreds of applications where follow-ups decide outcomes. It names a specific
user (the serious job seeker), proves value in one screen (the due-today
queue), uses Amplify's new backend properly (auth + Postgres + row-level
security), and gives the article/video an honest story with numbers
(response rate, days-to-reply) instead of a generic demo.

## Scope

**In scope (MVP):**
- Email/password auth (Amplify), per-user data isolation via row-level security
- Application CRUD with stage, contact, source, dates, notes, touch history
- Nudge engine: stage cadences, staleness score, due-today queue
- Follow-up draft generator (stage × tone), copy + mark-sent clock reset
- Pipeline stats: response rate, avg days to first reply, overdue count
- One-click demo pipeline for judges
- Public, no-login demo experience; signed-in users get persistent data

**Out of scope:** sending email from the app, job-board scraping, AI-generated
personalised letters beyond templates, team/multi-user features, payments.

## Week-by-week plan

### Week 1 — 20–27 Dec 2026: backend + deploy skeleton
- [x] Scaffold React + TS + Vite app with working local data layer
- [x] Install AWS Agent Toolkit Amplify skill; capture proof (see docs/agent-toolkit-proof) — skill v3 in `.agents/skills/aws-amplify`, `local init --type fullstack` run 20 Dec 2026, migration written; proof in install.log + session-log.md
- [ ] Create Amplify app (Gen 3), provision Postgres + auth, first deploy to public URL — needs AWS account sign-in (`aws login`), then `create` + preview `deploy`
- [ ] Swap `src/store.ts` to the Amplify Data API; verify RLS with two test users
- [ ] Ship-gate smoke test: public URL reachable signed-out, demo data loads

### Week 2 — 28 Dec 2026 – 3 Jan 2027: product polish
- [ ] Touch-history timeline per application; edit/delete polish; empty states
- [ ] Stats upgrades: weekly touches chart, stage funnel
- [ ] Accessibility pass (labels, focus states, contrast), mobile layout check
- [ ] Error handling: offline banner, retry on failed save, form validation messages
- [ ] README screenshots + architecture notes

### Week 3 — 4–11 Jan 2027: submission assets
- [ ] Record demo video (<3 min) per outline below; upload public to YouTube
- [ ] Write Builder Center article (500+ words) per outline below; include running cost
- [ ] Create Builder Center project entry; add live URL, repo, video, article, `#workplace-efficiency` tag
- [ ] Final ship-gate check from a clean browser + phone: live URL, repo public, video public, article live

### Buffer — 12–15 Jan 2027
- [ ] Fix anything the ship-gate check flags; freeze features by 13 Jan
- [ ] Submit by 14 Jan PKT (a full day early); keep the app live through judging (Feb)

## Demo video outline (<3 minutes, hard rules from the terms)

- Must verbally mention the AWS Amplify Your Ideas Competition
- Description must start with `#AWSAmplifyCompetition`
- Public on YouTube/Vimeo/Facebook Video/Youku; no copyrighted music or third-party trademarks

Script:
1. **0:00–0:20 Hook:** "I applied to 200 jobs. The ones I lost weren't rejections — they were silences I forgot to break." Show a messy spreadsheet.
2. **0:20–1:20 The engine:** load demo pipeline → due-today queue ranked by staleness → open the top card → draft appears (switch tones) → copy → mark sent → clock resets, card leaves the queue.
3. **1:20–2:00 Proof it works:** log a reply → stage advances, cadence tightens → stats screen: response rate, days-to-reply.
4. **2:00–2:40 The build:** Amplify console, Postgres + RLS, the Agent Toolkit skill moment ("the skill knew the Gen 3 deploy flow so my agent stopped guessing commands").
5. **2:40–3:00 Close:** live URL on screen, cost line ("runs at $0 on the free tier"), verbal competition mention.

## Article outline (500+ words, Builder Center)

1. **The problem:** follow-ups decide job hunts; spreadsheets can't compute silence. My numbers: applications sent, replies that only came after a nudge.
2. **The build:** React + Amplify Gen 3 (hosting, Postgres, auth, Data API, RLS); the nudge engine's cadence table and why interview-stage silence decays faster.
3. **Aha moment:** the first time the queue ranked a 6-day-silent interview above a 12-day-silent application — urgency is stage-relative, not just age.
4. **Tip / community resource:** install the Amplify skill first (`aws agent-toolkit add-skill --skill-name aws-amplify`); branch databases are empty, deploy previews to keep data.
5. **What I learned / would do differently:** ship-gate-first development (public URL on day one), demo data as a feature, keep the data layer swappable.
6. **Running cost:** $0/month on the Amplify free tier at demo scale; what would change at 1,000 users.

## Submission checklist

- [ ] Amplify skill installed + used; proof in `docs/agent-toolkit-proof/` and linked in the article
- [ ] App live on Amplify free tier at a public URL, reachable signed-out
- [ ] Public GitHub repo with README + MIT license (OSI-approved)
- [ ] Demo video <3 min, verbal competition mention, `#AWSAmplifyCompetition` first in description, public link
- [ ] Article 500+ words on Builder Center with running cost
- [ ] Builder Center project entry with exactly one category tag: `#workplace-efficiency`
- [ ] Original app, not published before 7 Dec 2026; solo entry; Pakistan (not on the excluded-country list)
- [ ] Ship gate re-verified the week of judging (app stays live through February)

## Disqualification risks to respect

- App not live at evaluation = ship-gate fail, no exceptions
- Missing Agent Toolkit proof = incomplete submission
- Repo private or without an OSI license = fail
- Video over 3 min (judges stop watching), missing verbal mention or hashtag = fail
- Previously published app = ineligible; this app is new (Dec 2026)
- Excluded countries: Pakistan is **not** listed; Amazon/AWS employees are excluded (not applicable)
- One entry per person/team; teams up to 5 (solo entry here)
