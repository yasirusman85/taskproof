import { RULES } from "./rules.js";
import type { Finding, Severity, Category } from "./types.js";

export function makeFinding(ruleId: string, detail: string, evidence: string, suggestion: string, overrides?: Partial<Pick<Finding, "severity" | "category" | "title">>): Finding {
  const rule = RULES[ruleId];
  if (!rule) {
    throw new Error(`Unknown rule: ${ruleId}`);
  }
  return {
    id: `${ruleId}:${Math.abs(hash(`${detail}|${evidence}`)).toString(16)}`,
    ruleId,
    category: overrides?.category ?? rule.category,
    severity: overrides?.severity ?? rule.severity,
    title: overrides?.title ?? rule.title,
    detail,
    evidence,
    suggestion
  };
}

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) | 0;
  }
  return h;
}
