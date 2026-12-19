import { runShellCommand } from "../util/process.js";
import { summarizeOutput } from "../util/text.js";
import { makeFinding } from "../finding.js";
import type { CommandResult, Finding } from "../types.js";

const FAILED_COUNT = /\b([1-9]\d*)\s+(?:failed|failing|failures|errors?)\b/i;
const FAIL_MARKER = /\bFAIL\b|✖|✗|Traceback|UnhandledPromiseRejection|ReferenceError|TypeError|SyntaxError/i;

export function runCommands(root: string, commands: string[]): { results: CommandResult[]; findings: Finding[] } {
  const results: CommandResult[] = [];
  const findings: Finding[] = [];

  for (const command of commands) {
    const run = runShellCommand(command, root);
    const outputSummary = summarizeOutput(run.output);
    const failedCount = FAILED_COUNT.exec(run.output);
    const failMarker = FAIL_MARKER.test(run.output);
    const passed = run.exitCode === 0 && !failedCount && !failMarker;

    results.push({ command, exitCode: run.exitCode, durationMs: run.durationMs, passed, outputSummary });

    if (passed) {
      findings.push(
        makeFinding(
          "TP_CMD_002",
          `${command} exited successfully.`,
          outputSummary || `exit ${run.exitCode ?? "null"} in ${run.durationMs}ms`,
          "Keep this command in the proof record."
        )
      );
    } else if (run.exitCode !== 0) {
      findings.push(
        makeFinding(
          "TP_CMD_001",
          `${command} exited with code ${run.exitCode ?? "null"}.`,
          outputSummary || `exit ${run.exitCode ?? "null"}`,
          "Fix the failing command before claiming the task is complete."
        )
      );
    } else {
      const evidence = failedCount ? failedCount[0] : (outputSummary || "failure markers detected");
      findings.push(
        makeFinding(
          "TP_CMD_003",
          `${command} exited zero but output contains failure markers.`,
          evidence,
          "Inspect the raw output and rerun until the output is clean."
        )
      );
    }
  }

  return { results, findings };
}
