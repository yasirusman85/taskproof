import { RULE_LIST } from "../rules.js";
import type { ScanResult, Severity } from "../types.js";
import { VERSION } from "../version.js";

function sarifLevel(severity: Severity): "error" | "warning" | "note" {
  if (severity === "critical" || severity === "high") return "error";
  if (severity === "medium" || severity === "low") return "warning";
  return "note";
}

export function renderSarif(result: ScanResult): string {
  return JSON.stringify({
    version: "2.1.0",
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    runs: [{
      tool: {
        driver: {
          name: "TaskProof",
          version: VERSION,
          informationUri: "https://github.com/yasirusman85/taskproof",
          rules: RULE_LIST.map((rule) => ({
            id: rule.id,
            name: rule.title,
            shortDescription: { text: rule.title },
            fullDescription: { text: rule.description },
            defaultConfiguration: { level: sarifLevel(rule.severity) },
            properties: { category: rule.category }
          }))
        }
      },
      results: result.findings.map((item) => ({
        ruleId: item.ruleId,
        level: sarifLevel(item.severity),
        message: { text: `${item.title}: ${item.detail}` },
        locations: [{ physicalLocation: { artifactLocation: { uri: result.root }, region: { startLine: 1, startColumn: 1 } } }],
        properties: { category: item.category, evidence: item.evidence, suggestion: item.suggestion }
      }))
    }]
  }, null, 2);
}
