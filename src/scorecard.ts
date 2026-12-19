import type { Category, CategoryScore, Finding, FindingCounts, ProofScore, Severity, Verdict } from "./types.js";

const CATEGORIES: Category[] = ["commands", "files", "claims", "workspace"];
const DEDUCTIONS: Record<Severity, number> = { critical: 30, high: 18, medium: 9, low: 3, info: 0 };
const FAIL_RULES = new Set(["TP_CMD_001", "TP_CMD_003", "TP_FILE_001"]);

export function countFindings(findings: Finding[]): FindingCounts {
  return findings.reduce<FindingCounts>((counts, item) => {
    counts[item.severity] += 1;
    counts.total += 1;
    return counts;
  }, { critical: 0, high: 0, medium: 0, low: 0, info: 0, total: 0 });
}

function verdictFor(findings: Finding[], overall: number): Verdict {
  const failed = findings.some((item) => FAIL_RULES.has(item.ruleId));
  if (failed) {
    return "failed";
  }
  const hasPositive = findings.some((item) => item.ruleId === "TP_CMD_002" || item.ruleId === "TP_FILE_003");
  const hasUnproven = findings.some((item) => ["TP_CMD_004", "TP_FILE_002", "TP_WORK_001", "TP_WORK_003"].includes(item.ruleId));
  if (hasPositive && !hasUnproven && overall >= 80) {
    return "verified";
  }
  if (hasPositive && !hasUnproven) {
    return "verified";
  }
  return "unproven";
}

export function computeScore(findings: Finding[]): ProofScore {
  const categories: CategoryScore[] = CATEGORIES.map((category) => {
    const deductions = findings.reduce((total, item) => item.category === category ? total + DEDUCTIONS[item.severity] : total, 0);
    return { category, deductions, score: Math.max(0, 100 - deductions) };
  });
  const overall = Math.round(categories.reduce((total, item) => total + item.score, 0) / categories.length);
  return { overall, verdict: verdictFor(findings, overall), categories };
}
