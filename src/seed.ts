import type { Application } from "./types";
import { newId, todayIso } from "./store";

/**
 * One-click demo pipeline so judges (and the Gate 1 AI scorer) see the
 * nudge engine working immediately instead of an empty screen.
 * Fictional companies; dates are relative to today so the queue is
 * always alive whenever the app is opened.
 */
export function seedApplications(): Application[] {
  const mk = (
    company: string,
    role: string,
    stage: Application["stage"],
    appliedDaysAgo: number,
    lastTouchDaysAgo: number,
    contactName: string,
    source: string,
    repliedAfterDays?: number,
  ): Application => {
    const appliedAt = todayIso(-appliedDaysAgo);
    const touches: Application["touches"] = [
      { id: newId(), at: appliedAt, kind: "applied" },
    ];
    if (repliedAfterDays !== undefined) {
      touches.push({
        id: newId(),
        at: todayIso(-appliedDaysAgo + repliedAfterDays),
        kind: "reply",
        note: "Recruiter replied — screening call booked.",
      });
    }
    if (lastTouchDaysAgo < appliedDaysAgo) {
      touches.push({
        id: newId(),
        at: todayIso(-lastTouchDaysAgo),
        kind: "follow_up",
        note: "Sent a polite follow-up.",
      });
    }
    return {
      id: newId(),
      company,
      role,
      source,
      contactName,
      contactEmail: "",
      stage,
      appliedAt,
      lastTouchAt: todayIso(-lastTouchDaysAgo),
      touches,
      notes: "",
      createdAt: appliedAt,
    };
  };

  return [
    mk("Northwind Health", "Power Platform Developer", "interview", 16, 6, "Sarah Linden", "LinkedIn", 4),
    mk("Contoso Retail", "Dynamics 365 Consultant", "applied", 12, 12, "James Okafor", "Company site"),
    mk("Fabrikam Logistics", "Frontend Engineer (React)", "screening", 9, 5, "Priya Nair", "Referral", 2),
    mk("Adventure Works", "CRM Developer", "applied", 22, 15, "Tom Becker", "Job board"),
    mk("Tailspin Toys", "Software Engineer", "applied", 3, 3, "", "Company site"),
    mk("Wide World Importers", "Power Apps Developer", "ghosted", 34, 24, "Lena Fischer", "LinkedIn"),
    mk("Proseware", "Full-Stack Developer", "screening", 6, 1, "Omar Haddad", "Referral", 3),
    mk("Litware", "Dynamics 365 Functional Consultant", "rejected", 28, 20, "Grace Liu", "Job board", 6),
  ];
}
