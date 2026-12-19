import path from "node:path";
import { readText } from "../util/files.js";
import { isGitRepo } from "../util/git.js";
import { makeFinding } from "../finding.js";
import type { Finding, FileEvidence } from "../types.js";

const TODO_PATTERN = /\b(TODO|FIXME|HACK)\b/;

export function checkWorkspace(root: string, commandsRun: number, changedFiles: FileEvidence[]): Finding[] {
  const findings: Finding[] = [];
  if (!isGitRepo(root)) {
    findings.push(makeFinding("TP_WORK_001", "Target is not a git repository; change evidence is limited.", root, "Run TaskProof inside a git repo for file-change verification."));
  }
  if (commandsRun === 0) {
    findings.push(makeFinding("TP_WORK_003", "No verification commands were recorded.", "commands: 0", "Run at least one test, lint, typecheck, or build command."));
  }
  for (const file of changedFiles.filter((entry) => entry.exists && entry.changed)) {
    const content = readText(path.resolve(root, file.path));
    if (content && TODO_PATTERN.test(content)) {
      findings.push(makeFinding("TP_WORK_002", `Changed file still contains TODO/FIXME markers: ${file.path}`, file.path, "Resolve or remove unfinished markers before claiming completion."));
    }
  }
  return findings;
}
