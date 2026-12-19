import path from "node:path";
import { pathExists } from "../util/files.js";
import { makeFinding } from "../finding.js";
import type { FileEvidence, Finding } from "../types.js";
import type { GitStatusEntry } from "../util/git.js";

export function checkFiles(root: string, claimedFiles: string[], changed: GitStatusEntry[]): { files: FileEvidence[]; findings: Finding[] } {
  const files: FileEvidence[] = [];
  const findings: Finding[] = [];
  const changedMap = new Map(changed.map((entry) => [entry.path, entry.status]));

  for (const raw of claimedFiles) {
    const relative = raw.split("\\").join("/").replace(/^\.\//, "");
    const absolute = path.resolve(root, raw);
    const exists = pathExists(absolute);
    const status = changedMap.get(relative);
    const changedFlag = Boolean(status);
    files.push({ path: relative, exists, changed: changedFlag, gitStatus: status });

    if (!exists) {
      findings.push(makeFinding("TP_FILE_001", `Claimed file does not exist: ${relative}`, relative, "Confirm the path or restore the file before claiming completion."));
    } else if (changedFlag) {
      findings.push(makeFinding("TP_FILE_003", `Claimed file changed: ${relative}`, `${relative} (${status})`, "Include this file in the evidence bundle."));
    } else {
      findings.push(makeFinding("TP_FILE_002", `Claimed file has no recorded git change: ${relative}`, relative, "Run from a git repo and make sure the change is committed or visible in git status."));
    }
  }

  return { files, findings };
}
