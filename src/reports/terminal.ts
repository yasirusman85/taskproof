import type { Finding, ScanResult } from "../types.js";
import { VERSION } from "../version.js";

const COLORS: Record<string, string> = { critical: "\u001b[35m", high: "\u001b[31m", medium: "\u001b[33m", low: "\u001b[36m", info: "\u001b[90m" };
const RESET = "\u001b[0m";

function paint(text: string, color: string | undefined, noColor: boolean): string {
  if (noColor || !color) return text;
  return `${color}${text}${RESET}`;
}

function lineFor(item: Finding, noColor: boolean): string[] {
  const color = COLORS[item.severity];
  return [
    `${paint(`[${item.severity}]`, color, noColor)}  ${item.title}  ${paint(item.ruleId, "\u001b[2m", noColor)}`,
    `        ${item.detail}`,
    `        evidence: ${item.evidence}`,
    `        fix: ${item.suggestion}`
  ];
}

export function renderTerminal(result: ScanResult, noColor = false): string {
  const lines = [
    `${paint(`TaskProof v${VERSION}`, "\u001b[36m", noColor)}  ${result.root}`,
    "",
    `Claim         ${result.claim ? `"${result.claim}"` : "(none)"}`,
    `Commands      ${result.stats.commands} recorded · ${result.stats.commandsPassed} passed · ${result.stats.commandsFailed} failed`,
    `Files         ${result.stats.claimedFiles} claimed · ${result.stats.changedFiles} changed · ${result.stats.missingFiles} missing`,
    `Verdict       ${result.score.verdict.toUpperCase()}  ${result.score.overall}/100  ${result.score.categories.map((item) => `${item.category} ${item.score}`).join(" · ")}`,
    ""
  ];
  if (result.findings.length === 0) {
    lines.push("No findings.");
    return lines.join("\n");
  }
  lines.push("Findings");
  for (const item of result.findings) {
    lines.push(...lineFor(item, noColor));
  }
  return lines.join("\n");
}

export function renderScoreTerminal(result: ScanResult, noColor = false): string {
  const lines = [
    `${paint(`TaskProof v${VERSION} score`, "\u001b[36m", noColor)}  ${result.root}`,
    "",
    `Verdict ${result.score.verdict.toUpperCase()} ${result.score.overall}/100`
  ];
  for (const category of result.score.categories) {
    lines.push(`${category.category.padEnd(10)} ${String(category.score).padStart(3)}/100  ${category.deductions} deduction${category.deductions === 1 ? "" : "s"}`);
  }
  return lines.join("\n");
}
