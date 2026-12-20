import type { Application, Stage } from "./types";

export type Tone = "polite" | "direct" | "warm";

interface DraftContext {
  firstName: string;
  company: string;
  role: string;
  senderName: string;
  daysSilent: number;
}

function ctx(app: Application, senderName: string, daysSilent: number): DraftContext {
  return {
    firstName: (app.contactName || "there").split(" ")[0],
    company: app.company,
    role: app.role,
    senderName,
    daysSilent,
  };
}

const TEMPLATES: Record<Stage, Record<Tone, (c: DraftContext) => string>> = {
  applied: {
    polite: (c) =>
      `Hi ${c.firstName},\n\nI hope you're well. I applied for the ${c.role} role at ${c.company} ${c.daysSilent} days ago and wanted to briefly reiterate my interest. My background in Dynamics 365, Power Platform and React maps closely to what the role asks for, and I'd welcome the chance to discuss how I could contribute.\n\nThank you for your time,\n${c.senderName}`,
    direct: (c) =>
      `Hi ${c.firstName},\n\nFollowing up on my application for ${c.role} at ${c.company}, submitted ${c.daysSilent} days ago. I'm still very interested and available for a short call this week if helpful. Happy to share work samples or references on request.\n\nBest,\n${c.senderName}`,
    warm: (c) =>
      `Hi ${c.firstName},\n\nJust floating my ${c.role} application at ${c.company} back to the top of your inbox. The work your team is doing genuinely excites me, and I'd love to show you what I can bring to it. No pressure at all — a two-line update either way would mean a lot.\n\nWarm regards,\n${c.senderName}`,
  },
  screening: {
    polite: (c) =>
      `Hi ${c.firstName},\n\nThank you again for the screening conversation about the ${c.role} role. I wanted to check whether there are any updates on next steps, and to confirm I remain enthusiastic about joining ${c.company}.\n\nKind regards,\n${c.senderName}`,
    direct: (c) =>
      `Hi ${c.firstName},\n\nChecking in on next steps after our screening call for ${c.role}. I'm ready to move forward whenever the team is — technical round, take-home, or a deeper conversation.\n\nBest,\n${c.senderName}`,
    warm: (c) =>
      `Hi ${c.firstName},\n\nI really enjoyed our conversation about the ${c.role} role and have been thinking about the problems we discussed. Just checking in on timing — keen to keep the momentum going.\n\nWarm regards,\n${c.senderName}`,
  },
  interview: {
    polite: (c) =>
      `Hi ${c.firstName},\n\nThank you for the interview for the ${c.role} position. I appreciated the team's time and the thoughtful questions. I remain very interested in the role and would welcome any update on the timeline when convenient.\n\nKind regards,\n${c.senderName}`,
    direct: (c) =>
      `Hi ${c.firstName},\n\nFollowing up after my interview for ${c.role} at ${c.company}. Could you share the expected timeline for a decision? I'm coordinating other processes and want to give ${c.company} priority where I can.\n\nBest,\n${c.senderName}`,
    warm: (c) =>
      `Hi ${c.firstName},\n\nThe interview only deepened my interest in the ${c.role} role — the team's roadmap is exactly the kind of work I want to do. Checking in on next steps whenever there's news.\n\nWarm regards,\n${c.senderName}`,
  },
  offer: {
    polite: (c) =>
      `Hi ${c.firstName},\n\nThank you for the offer for the ${c.role} role. I'm reviewing the details carefully and will respond within the timeframe we discussed. I appreciate the team's confidence in me.\n\nKind regards,\n${c.senderName}`,
    direct: (c) =>
      `Hi ${c.firstName},\n\nThanks for the ${c.role} offer. I'm finalising my review and will confirm by the date we agreed. One quick question in the meantime: is there flexibility on the start date?\n\nBest,\n${c.senderName}`,
    warm: (c) =>
      `Hi ${c.firstName},\n\nI'm genuinely excited about the ${c.role} offer and grateful to the team. I'm completing my review now and will be back to you very soon.\n\nWarm regards,\n${c.senderName}`,
  },
  ghosted: {
    polite: (c) =>
      `Hi ${c.firstName},\n\nI understand hiring timelines shift, so I'll keep this brief: I applied for ${c.role} at ${c.company} and haven't heard back. If the role is still open, I'd love to be considered; if it has closed, a short note either way helps me plan.\n\nThank you,\n${c.senderName}`,
    direct: (c) =>
      `Hi ${c.firstName},\n\nLast check-in from me on the ${c.role} role. Still interested if it's open; if the team has moved on, no hard feelings — just let me know and I'll close the loop.\n\nBest,\n${c.senderName}`,
    warm: (c) =>
      `Hi ${c.firstName},\n\nNo pressure at all — inboxes get busy. If the ${c.role} search at ${c.company} is still live, I'd love a shot at it. Either way, wishing the team well.\n\nWarm regards,\n${c.senderName}`,
  },
  rejected: {
    polite: (c) =>
      `Hi ${c.firstName},\n\nThank you for letting me know about the ${c.role} decision, and for the team's time. If you're open to it, I'd value one or two lines of feedback on where my application fell short. I hope our paths cross again as I grow.\n\nKind regards,\n${c.senderName}`,
    direct: (c) =>
      `Hi ${c.firstName},\n\nThanks for the update on ${c.role}. Quick ask: was there a specific gap — skills, experience, or fit — that decided it? It would genuinely help my next applications.\n\nBest,\n${c.senderName}`,
    warm: (c) =>
      `Hi ${c.firstName},\n\nAppreciate the honest update on the ${c.role} role. I enjoyed learning about ${c.company} through this process and will keep an eye out for future openings that fit better.\n\nWarm regards,\n${c.senderName}`,
  },
};

export function draftFollowUp(
  app: Application,
  tone: Tone,
  senderName: string,
  daysSilent: number,
): { subject: string; body: string } {
  const c = ctx(app, senderName, daysSilent);
  return {
    subject: `Following up — ${app.role} application`,
    body: TEMPLATES[app.stage][tone](c),
  };
}
