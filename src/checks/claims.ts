import { makeFinding } from "../finding.js";
import type { CommandResult, Finding } from "../types.js";
import { hasClaim } from "../util/text.js";

const TEST_CLAIM = /\b(test|tests|specs?|typecheck|lint|build)\b.*\b(pass|passed|green|succeede?d|ok)\b|\b(all\s+)?(tests|checks)\s+pass(ed)?\b/i;
const TEST_COMMAND = /\b(test|spec|jest|vitest|pytest|go test|cargo test|npm run test|pnpm test|yarn test|typecheck|lint|build|node --test)\b/i;

export function checkClaims(claim: string | undefined, commands: CommandResult[]): Finding[] {
  const findings: Finding[] = [];
  if (!hasClaim(claim, TEST_CLAIM)) {
    return findings;
  }

  if (commands.length === 0) {
    findings.push(
      makeFinding(
        "TP_CMD_004",
        "Claim indicates tests passed, but no test command was recorded.",
        claim ?? "",
        "Run the test command with --tests or --command and keep the exit code as evidence."
      )
    );
    return findings;
  }

  const testCommands = commands.filter((command) => TEST_COMMAND.test(command.command));
  const relevant = testCommands.length > 0 ? testCommands : commands;
  const failed = relevant.filter((command) => !command.passed);
  if (failed.length > 0) {
    findings.push(
      makeFinding(
        "TP_CMD_001",
        "Claim indicates checks passed, but a recorded command failed.",
        failed.map((command) => `${command.command} (exit ${command.exitCode ?? "null"})`).join("; "),
        "Fix the failing command or update the claim to match observed evidence."
      )
    );
  } else if (testCommands.length === 0) {
    findings.push(
      makeFinding(
        "TP_CMD_004",
        "Claim indicates tests passed, but recorded commands do not look like test commands.",
        commands.map((command) => command.command).join("; "),
        "Run the actual test command with --tests so the evidence matches the claim."
      )
    );
  }

  return findings;
}
