import { useEffect, useMemo, useState } from "react";
import type { Application, Stage } from "./types";
import { STAGE_LABELS } from "./types";
import { localStore, newId, todayIso } from "./store";
import { seedApplications } from "./seed";
import {
  daysBetween,
  isDue,
  nextNudgeDate,
  nudgeQueue,
  pipelineStats,
  stalenessScore,
  urgency,
} from "./nudge";
import { draftFollowUp, type Tone } from "./templates";

const SENDER_NAME = "Muhammad Khizar";

type View = "today" | "pipeline" | "stats";

export default function App() {
  const [apps, setApps] = useState<Application[]>([]);
  const [view, setView] = useState<View>("today");
  const [editing, setEditing] = useState<Application | null>(null);
  const [draftFor, setDraftFor] = useState<Application | null>(null);
  const [tone, setTone] = useState<Tone>("polite");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    localStore
      .list()
      .then(setApps)
      .catch(() => setError("Could not load your applications. Please refresh."));
  }, []);

  const stats = useMemo(() => pipelineStats(apps), [apps]);
  const queue = useMemo(() => nudgeQueue(apps), [apps]);

  async function persist(next: Application[]) {
    setApps(next);
    await localStore.replaceAll(next);
  }

  async function loadDemo() {
    await persist(seedApplications());
    setView("today");
  }

  async function saveApp(app: Application) {
    const exists = apps.some((a) => a.id === app.id);
    await persist(exists ? apps.map((a) => (a.id === app.id ? app : a)) : [app, ...apps]);
    setEditing(null);
  }

  async function markSent(app: Application) {
    const today = todayIso();
    const updated: Application = {
      ...app,
      lastTouchAt: today,
      stage: app.stage === "ghosted" ? "applied" : app.stage,
      touches: [...app.touches, { id: newId(), at: today, kind: "follow_up", note: `Sent a ${tone} follow-up.` }],
    };
    await persist(apps.map((a) => (a.id === app.id ? updated : a)));
    setDraftFor(null);
  }

  async function logReply(app: Application) {
    const today = todayIso();
    const updated: Application = {
      ...app,
      lastTouchAt: today,
      stage: app.stage === "applied" || app.stage === "ghosted" ? "screening" : app.stage,
      touches: [...app.touches, { id: newId(), at: today, kind: "reply", note: "They replied." }],
    };
    await persist(apps.map((a) => (a.id === app.id ? updated : a)));
  }

  async function removeApp(id: string) {
    await persist(apps.filter((a) => a.id !== id));
  }

  const draft = draftFor
    ? draftFollowUp(draftFor, tone, SENDER_NAME, daysBetween(draftFor.appliedAt, new Date()))
    : null;

  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <h1>NextNudge</h1>
          <p className="tagline">The follow-up engine for job seekers. Never let a good application go quiet.</p>
        </div>
        <div className="topbar-actions">
          {apps.length === 0 && (
            <button className="btn ghost" onClick={loadDemo}>
              Load demo pipeline
            </button>
          )}
          <button
            className="btn primary"
            onClick={() =>
              setEditing({
                id: newId(),
                company: "",
                role: "",
                source: "",
                contactName: "",
                contactEmail: "",
                stage: "applied",
                appliedAt: todayIso(),
                lastTouchAt: todayIso(),
                touches: [{ id: newId(), at: todayIso(), kind: "applied" }],
                notes: "",
                createdAt: todayIso(),
              })
            }
          >
            + Add application
          </button>
        </div>
      </header>

      {error && <div className="alert">{error}</div>}

      <nav className="tabs" aria-label="Views">
        <button className={view === "today" ? "tab active" : "tab"} onClick={() => setView("today")}>
          Due today ({stats.dueToday})
        </button>
        <button className={view === "pipeline" ? "tab active" : "tab"} onClick={() => setView("pipeline")}>
          Pipeline ({stats.total})
        </button>
        <button className={view === "stats" ? "tab active" : "tab"} onClick={() => setView("stats")}>
          Stats
        </button>
      </nav>

      {apps.length === 0 ? (
        <section className="empty">
          <h2>Your pipeline is empty</h2>
          <p>
            Add your first application, or load the demo pipeline to see the nudge engine rank
            follow-ups by staleness and draft the emails for you.
          </p>
          <button className="btn primary" onClick={loadDemo}>
            Load demo pipeline
          </button>
        </section>
      ) : view === "today" ? (
        <section>
          <p className="lede">
            {queue.length === 0
              ? "Nothing is due. Every live application has been touched inside its cadence window."
              : `${queue.length} follow-up${queue.length === 1 ? "" : "s"} due, most urgent first. One click drafts the email; sending resets the clock.`}
          </p>
          <div className="cards">
            {queue.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                onDraft={() => {
                  setTone("polite");
                  setCopied(false);
                  setDraftFor(app);
                }}
                onReply={() => logReply(app)}
                onEdit={() => setEditing(app)}
              />
            ))}
          </div>
        </section>
      ) : view === "pipeline" ? (
        <section className="cards">
          {[...apps]
            .sort((a, b) => stalenessScore(b) - stalenessScore(a))
            .map((app) => (
              <AppCard
                key={app.id}
                app={app}
                onDraft={() => {
                  setTone("polite");
                  setCopied(false);
                  setDraftFor(app);
                }}
                onReply={() => logReply(app)}
                onEdit={() => setEditing(app)}
                onRemove={() => removeApp(app.id)}
              />
            ))}
        </section>
      ) : (
        <section className="stats-grid">
          <Stat label="Applications tracked" value={String(stats.total)} />
          <Stat label="Active in pipeline" value={String(stats.active)} />
          <Stat label="Follow-ups due" value={String(stats.dueToday)} />
          <Stat label="Overdue" value={String(stats.overdue)} />
          <Stat label="Companies that replied" value={String(stats.replies)} />
          <Stat label="Response rate" value={`${Math.round(stats.responseRate * 100)}%`} />
          <Stat
            label="Avg. days to first reply"
            value={stats.avgDaysToFirstReply === null ? "—" : String(stats.avgDaysToFirstReply)}
          />
          <div className="stat wide">
            <span className="stat-label">How the nudge engine works</span>
            <p>
              Each stage has a silence budget: 7 days after applying, 5 after a screening reply, 3
              after an interview. Cross the budget and the application enters today's queue,
              ranked by staleness. Sending a follow-up resets the clock; logging a reply moves
              the application forward and tightens its cadence.
            </p>
          </div>
        </section>
      )}

      {editing && (
        <AppForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={saveApp}
        />
      )}

      {draftFor && draft && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Follow-up draft">
          <div className="modal">
            <h2>
              Follow up with {draftFor.company}
            </h2>
            <p className="muted">
              {draftFor.role} · silent for {daysBetween(draftFor.lastTouchAt, new Date())} days ·
              staleness {stalenessScore(draftFor)}/100
            </p>
            <div className="tone-row" role="group" aria-label="Tone">
              {(["polite", "direct", "warm"] as Tone[]).map((t) => (
                <button key={t} className={tone === t ? "chip active" : "chip"} onClick={() => setTone(t)}>
                  {t}
                </button>
              ))}
            </div>
            <label className="field">
              Subject
              <input readOnly value={draft.subject} />
            </label>
            <label className="field">
              Message
              <textarea readOnly rows={12} value={draft.body} />
            </label>
            <div className="modal-actions">
              <button
                className="btn ghost"
                onClick={async () => {
                  await navigator.clipboard.writeText(`${draft.subject}\n\n${draft.body}`);
                  setCopied(true);
                }}
              >
                {copied ? "Copied" : "Copy draft"}
              </button>
              <button className="btn primary" onClick={() => markSent(draftFor)}>
                I sent it — reset the clock
              </button>
              <button className="btn" onClick={() => setDraftFor(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        Built for the AWS Amplify Your Ideas Competition · Workplace Efficiency · Runs on the Amplify
        free tier
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function AppCard({
  app,
  onDraft,
  onReply,
  onEdit,
  onRemove,
}: {
  app: Application;
  onDraft: () => void;
  onReply: () => void;
  onEdit: () => void;
  onRemove?: () => void;
}) {
  const score = stalenessScore(app);
  const urg = urgency(app);
  const due = nextNudgeDate(app);
  const silent = daysBetween(app.lastTouchAt, new Date());
  return (
    <article className={`card urgency-${urg}`}>
      <header>
        <div>
          <h3>{app.company}</h3>
          <p className="muted">{app.role}</p>
        </div>
        <span className={`badge stage-${app.stage}`}>{STAGE_LABELS[app.stage]}</span>
      </header>
      <div className="meter" aria-label={`Staleness ${score} of 100`}>
        <div className="meter-fill" style={{ width: `${score}%` }} />
      </div>
      <p className="meta">
        Silent {silent}d · staleness {score}/100
        {due ? ` · next nudge ${due.toISOString().slice(0, 10)}${isDue(app) ? " (due)" : ""}` : ""}
        {app.contactName ? ` · ${app.contactName}` : ""}
      </p>
      <div className="card-actions">
        <button className="btn primary small" onClick={onDraft}>
          Draft follow-up
        </button>
        <button className="btn small" onClick={onReply}>
          They replied
        </button>
        <button className="btn small ghost" onClick={onEdit}>
          Edit
        </button>
        {onRemove && (
          <button className="btn small danger" onClick={onRemove}>
            Remove
          </button>
        )}
      </div>
    </article>
  );
}

function AppForm({
  initial,
  onCancel,
  onSave,
}: {
  initial: Application;
  onCancel: () => void;
  onSave: (app: Application) => void;
}) {
  const [form, setForm] = useState<Application>(initial);
  const set = (patch: Partial<Application>) => setForm((f) => ({ ...f, ...patch }));
  const valid = form.company.trim() !== "" && form.role.trim() !== "";
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Application form">
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onSave(form);
        }}
      >
        <h2>{initial.company ? "Edit application" : "Add application"}</h2>
        <label className="field">
          Company
          <input value={form.company} onChange={(e) => set({ company: e.target.value })} required />
        </label>
        <label className="field">
          Role
          <input value={form.role} onChange={(e) => set({ role: e.target.value })} required />
        </label>
        <div className="grid-2">
          <label className="field">
            Stage
            <select value={form.stage} onChange={(e) => set({ stage: e.target.value as Stage })}>
              {(Object.keys(STAGE_LABELS) as Stage[]).map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABELS[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Applied on
            <input
              type="date"
              value={form.appliedAt}
              onChange={(e) => set({ appliedAt: e.target.value, lastTouchAt: e.target.value })}
            />
          </label>
          <label className="field">
            Contact name
            <input value={form.contactName} onChange={(e) => set({ contactName: e.target.value })} />
          </label>
          <label className="field">
            Source
            <input value={form.source} onChange={(e) => set({ source: e.target.value })} placeholder="LinkedIn, referral, company site…" />
          </label>
        </div>
        <label className="field">
          Notes
          <textarea rows={3} value={form.notes} onChange={(e) => set({ notes: e.target.value })} />
        </label>
        <div className="modal-actions">
          <button type="submit" className="btn primary" disabled={!valid}>
            Save
          </button>
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
