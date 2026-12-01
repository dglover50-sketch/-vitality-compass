import type { AssessmentResult, PlanRecommendation } from "~/content/implement/scoring-algorithm";
import templates from "~/content/implement/plan-templates.json";

const STORAGE_KEY = "vc_assessment";

export type StoredPlanWeek = {
  week: number;
  focus: string;
  actionItems: string[];
};

export type StoredAssessment = {
  savedAt: string;
  category: string;
  pillars: { pillar: string; label: string; average: number; flagged: boolean }[];
  planTitle: string;
  planDescription: string | null;
  timeCommitment: string | null;
  minutesPerDay: number | null;
  weeks: StoredPlanWeek[];
};

/**
 * Persist the assessment outcome so the dashboard can show the plan the member
 * just unlocked. Kept in localStorage: there are no accounts or database yet, and
 * the plan must survive the navigation from /assessment to /dashboard.
 */
export function saveAssessmentResult(
  assessment: AssessmentResult,
  recommendation: PlanRecommendation,
): StoredAssessment {
  const template = templates.templates.find((t) => t.id === recommendation.planTemplateId);
  const variation =
    template?.variations.find((v) => v.category === assessment.category) ?? null;

  const stored: StoredAssessment = {
    savedAt: new Date().toISOString(),
    category: assessment.category,
    pillars: assessment.pillars.map((p) => ({
      pillar: p.pillar,
      label: p.label,
      average: p.average,
      flagged: p.flagged,
    })),
    planTitle: template?.title ?? recommendation.planTemplateId,
    planDescription: variation?.description ?? null,
    timeCommitment: variation?.timeCommitment ?? null,
    minutesPerDay: recommendation.estimatedMinutesPerDay ?? null,
    weeks: (variation?.weeks ?? []).map((w) => ({
      week: w.week,
      focus: w.focus,
      actionItems: [...w.actionItems],
    })),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage full or blocked (private mode) — the results screen still works.
  }

  return stored;
}

export function loadAssessmentResult(): StoredAssessment | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAssessment;
    if (!parsed || !Array.isArray(parsed.pillars) || !parsed.planTitle) return null;
    return parsed;
  } catch {
    return null;
  }
}
