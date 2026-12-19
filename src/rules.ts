export type Severity = "critical" | "high" | "medium" | "low" | "info";

export interface RuleInfo {
  id: string;
  category: "commands" | "files" | "claims" | "workspace";
  severity: Severity;
  title: string;
  description: string;
}

export const RULES: Record<string, RuleInfo> = {
  TP_CMD_001: { id: "TP_CMD_001", category: "commands", severity: "high", title: "Command failed", description: "A verification command exited with a non-zero status." },
  TP_CMD_002: { id: "TP_CMD_002", category: "commands", severity: "info", title: "Command passed", description: "A verification command exited successfully." },
  TP_CMD_003: { id: "TP_CMD_003", category: "commands", severity: "medium", title: "Failure markers in output", description: "Command output contains failure markers even though it may have exited zero." },
  TP_CMD_004: { id: "TP_CMD_004", category: "claims", severity: "high", title: "Test claim missing test evidence", description: "The claim says tests passed, but no matching test command was recorded." },
  TP_FILE_001: { id: "TP_FILE_001", category: "files", severity: "high", title: "Claimed file missing", description: "A file named in the claim/evidence list does not exist." },
  TP_FILE_002: { id: "TP_FILE_002", category: "files", severity: "medium", title: "Claimed file not changed", description: "A claimed file exists but no git change was detected." },
  TP_FILE_003: { id: "TP_FILE_003", category: "files", severity: "info", title: "Claimed file changed", description: "A claimed file exists and has recorded git changes." },
  TP_WORK_001: { id: "TP_WORK_001", category: "workspace", severity: "low", title: "No git evidence", description: "The target is not a git repository, so file-change evidence is limited." },
  TP_WORK_002: { id: "TP_WORK_002", category: "workspace", severity: "medium", title: "Workspace has unresolved markers", description: "Changed files contain TODO/FIXME markers." },
  TP_WORK_003: { id: "TP_WORK_003", category: "workspace", severity: "info", title: "No verification commands recorded", description: "No commands were run, so command evidence is missing." }
};

export const RULE_LIST = Object.values(RULES);
