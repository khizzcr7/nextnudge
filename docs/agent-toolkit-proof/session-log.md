# Agent session log — aws-amplify skill in use (NextNudge)

Skill loaded: `.agents/skills/aws-amplify/SKILL.md` (aws-amplify, version 3,
from aws/agent-toolkit-for-aws). References followed:
`getting-started.md`, `backend-add.md`, `backend-migrations-create.md`,
`backend-auth-grants-rls.md`.

## 2026-12-20 — Week 1 backend scaffold, skill-guided

Per SKILL.md "Gen 3 or Gen 2: Decide First": the project had no
`amplify.jsonc` and no Gen 2 markers (`amplify/backend.ts`,
`@aws-amplify/backend`), so Gen 3 is the default. Vite app: no adapter
needed, `output_directory` is `dist` (getting-started.md framework table).

Commands run in the project folder (AWS CLI 2.44.5):

```
$ aws amplifygen3 app list
# credential check (SKILL.md Critical Rule 1). Blocked in this sandbox by
# the egress proxy; to be re-run after `aws login` with the AWS account.

$ aws amplifygen3 local init --type fullstack --app nextnudge
{"ok": true, "data": {"app": "nextnudge", "type": "fullstack",
 "config": "amplify.jsonc (created)",
 "client_sdk": "installed @aws-amplifygen3/backend-client-js,
 @aws-amplifygen3/auth-js, @aws-amplifygen3/postgrest-js,
 @aws-amplifygen3/db-js"}}
# amplify.jsonc written: deploy npm ci / npm run build / dist,
# backend.auth emailAndPassword enabled.

$ aws amplifygen3 local migration create --description "create applications and touches"
{"ok": true, "data": {"path": "migrations/20261220014038_create_applications_and_touches.sql"}}
```

Migration written per backend-migrations-create.md template and
backend-auth-grants-rls.md checklist: tables in `public`, `owner_id text
default auth.uid() references auth."user"(id)`, owner indexes,
`enable row level security`, grants to `authenticated` only, one policy
per operation with `(select auth.uid()) = owner_id`, UPDATE with both
USING and WITH CHECK. No `USING (true)`, no SECURITY DEFINER, no anon
grants on user data.

Build verified after the scaffold: `npm run build` green (Vite, dist/).

## Next skill-guided steps (need the AWS account sign-in)

1. `aws login`, then `aws amplifygen3 app list` (credential check).
2. `aws amplifygen3 create --name nextnudge` — amplify.jsonc already
   present, so this bootstraps the app in the account.
3. `aws amplifygen3 deploy` (preview default; production only on the
   owner's explicit go-ahead, per SKILL.md Critical Rule 3). The deploy
   creates the backend and applies migrations/ in the same deployment.
4. Verify: `aws amplifygen3 app get --app nextnudge --output json`
   (Backend.Status READY), `GET <AMPLIFY_BACKEND_URL>/health` 200,
   `aws amplifygen3 migration list` shows the migration applied.
5. Swap `src/store.ts` to the Data API using the inlined
   AMPLIFY_BACKEND_URL / AMPLIFY_BACKEND_PUBLISHABLE_KEY; test RLS with
   two users through the Data API (not SQL, which bypasses RLS).
