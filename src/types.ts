export type Stage =
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "rejected"
  | "ghosted";

export interface Touch {
  id: string;
  at: string; // ISO date
  kind: "applied" | "follow_up" | "reply" | "note";
  note?: string;
}

export interface Application {
  id: string;
  company: string;
  role: string;
  source: string;
  contactName: string;
  contactEmail: string;
  stage: Stage;
  appliedAt: string; // ISO date
  lastTouchAt: string; // ISO date
  touches: Touch[];
  notes: string;
  createdAt: string;
}

export const STAGE_LABELS: Record<Stage, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  ghosted: "Ghosted",
};

export const ACTIVE_STAGES: Stage[] = ["applied", "screening", "interview"];
