import path from "node:path";
import { checkClaims } from "./checks/claims.js";
import { runCommands } from "./checks/commands.js";
import { checkFiles } from "./checks/files.js";
import { checkWorkspace } from "./checks/workspace.js";
import { gitChangedFiles } from "./util/git.js";
import { computeScore, countFindings } from "./scorecard.js";
import type { ScanOptions, ScanResult } from "./types.js";
import { VERSION } from "./version.js";

export function verify(target: string, options: ScanOptions = { claim: undefined, files: [], commands: [], runTests: undefined }): ScanResult {
  const root = path.resolve(target);
  const commandsToRun = [...options.commands];
  if (options.runTests) {
    commandsToRun.unshift(options.runTests);
  }

  const commandRun = runCommands(root, commandsToRun);
  const changed = gitChangedFiles(root);
  const fileCheck = checkFiles(root, options.files, changed);
  const findings = [
    ...commandRun.findings,
    ...fileCheck.findings,
    ...checkClaims(options.claim, commandRun.results),
    ...checkWorkspace(root, commandRun.results.length, fileCheck.files)
  ];

  const counts = countFindings(findings);
  const score = computeScore(findings);

  return {
    version: VERSION,
    root: root.split(path.sep).join("/"),
    generatedAt: new Date().toISOString(),
    claim: options.claim,
    commands: commandRun.results,
    files: fileCheck.files,
    findings,
    stats: {
      commands: commandRun.results.length,
      commandsPassed: commandRun.results.filter((item) => item.passed).length,
      commandsFailed: commandRun.results.filter((item) => !item.passed).length,
      claimedFiles: fileCheck.files.length,
      changedFiles: fileCheck.files.filter((item) => item.changed).length,
      missingFiles: fileCheck.files.filter((item) => !item.exists).length,
      findings: findings.length
    },
    score,
    counts
  };
}
