# Agent Toolkit proof — AWS Amplify skill

The competition requires proof that the Amplify skill was installed in the
AWS Agent Toolkit and used to build this app. This folder collects that proof.

## Install

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
```

## Proof to capture here before submitting

1. `install.log` — terminal output of the install command above.
2. `session-log.md` — the agent session excerpt showing the skill loading
   (the skill-load call at the top of the log) and the `aws amplifygen3`
   commands it drove: app setup, migrations, deploys.
3. `screenshots/` — Amplify console screenshots of the app, database and
   deployments created through the skill-guided flow.

## How the skill was used in this build

- Scaffolded the Amplify Gen 3 backend shape (managed Postgres, email/password
  auth, Data API with row-level security) following the skill's references
  instead of the older Gen 2 patterns.
- Used the skill's deploy guidance (`aws amplifygen3 deploy`) so preview
  deploys keep their data instead of spawning empty branch databases.
- The frontend data layer (`src/store.ts`) mirrors the Data API surface the
  skill documents, keeping the local-to-Amplify swap to one file.
