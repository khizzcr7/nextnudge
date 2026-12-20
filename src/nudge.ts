import type { Application, Stage } from "./types";
import { ACTIVE_STAGES } from "./types";

/**
 * The nudge engine: decides when each application deserves a follow-up,
 * how stale it is, and how urgently it should be chased.
 *
 * Cadence is stage-aware. Early stages tolerate a longer silence; once a
 * human has replied (screening/interview), silence decays trust faster,
 * so the follow-up clock runs hotter.
 */
export const CADENCE_DAYS: Record<Stage, number> = {
  applied: 7,
  screening: 5,
  interview: 3,
  offer: 2,
  rejected: Number.POSITIVE_INFINITY,
  ghosted: 21,
};

const DAY_MS = 86_400_000;

export function daysBetween(fromIso: string, to: Date): number {
  const from = new Date(fromIso).getTime();
  return Math.floor((to.getTime() - from) / DAY_MS);
}

export function nextNudgeDate(app: Application): Date | null {
  const cadence = CADENCE_DAYS[app.stage];
  if (!Number.isFinite(cadence)) return null;
  return new Date(new Date(app.lastTouchAt).getTime() + cadence * DAY_MS);
}

export function isDue(app: Application, now = new Date()): boolean {
  const due = nextNudgeDate(app);
  return due !== null && due.getTime() <= now.getTime();
}

/**
 * Staleness 0..100. 0 = touched today, 100 = three cadences overdue.
 * Drives sorting and the colour language in the UI.
 */
export function stalenessScore(app: Application, now = new Date()): number {
  const cadence = CADENCE_DAYS[app.stage];
  if (!Number.isFinite(cadence)) return 0;
  const silentDays = daysBetween(app.lastTouchAt, now);
  const ratio = silentDays / (cadence * 3);
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

export type Urgency = "fresh" | "warming" | "due" | "overdue" | "cold";

export function urgency(app: Application, now = new Date()): Urgency {
  if (!ACTIVE_STAGES.includes(app.stage) && app.stage !== "offer") return "cold";
  const score = stalenessScore(app, now);
  if (score >= 66) return "overdue";
  if (isDue(app, now)) return "due";
  if (score >= 20) return "warming";
  return "fresh";
}

export interface PipelineStats {
  total: number;
  active: number;
  dueToday: number;
  overdue: number;
  replies: number;
  responseRate: number; // 0..1
  avgDaysToFirstReply: number | null;
}

export function pipelineStats(apps: Application[], now = new Date()): PipelineStats {
  const active = apps.filter((a) => ACTIVE_STAGES.includes(a.stage) || a.stage === "offer");
  const due = apps.filter((a) => isDue(a, now));
  const overdue = apps.filter((a) => urgency(a, now) === "overdue");
  const replied = apps.filter((a) => a.touches.some((t) => t.kind === "reply"));
  const replyGaps = replied
    .map((a) => {
      const first = a.touches.find((t) => t.kind === "reply");
      return first ? daysBetween(a.appliedAt, new Date(first.at)) : null;
    })
    .filter((n): n is number => n !== null);
  return {
    total: apps.length,
    active: active.length,
    dueToday: due.length,
    overdue: overdue.length,
    replies: replied.length,
    responseRate: apps.length === 0 ? 0 : replied.length / apps.length,
    avgDaysToFirstReply:
      replyGaps.length === 0
        ? null
        : Math.round((replyGaps.reduce((s, n) => s + n, 0) / replyGaps.length) * 10) / 10,
  };
}

/** Due queue, most urgent first. */
export function nudgeQueue(apps: Application[], now = new Date()): Application[] {
  return apps
    .filter((a) => isDue(a, now))
    .sort((a, b) => stalenessScore(b, now) - stalenessScore(a, now));
}
