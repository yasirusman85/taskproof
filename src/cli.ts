import { verify } from "./engine.js";
import { renderHtml } from "./reports/html.js";
import { writeOutput } from "./reports/index.js";
import { renderResultJson } from "./reports/json.js";
import { renderSarif } from "./reports/sarif.js";
import { renderScoreTerminal, renderTerminal } from "./reports/terminal.js";
import type { CommandOptions } from "./types.js";
import { VERSION } from "./version.js";

type Command = "verify" | "run" | "report" | "explain";

interface CliInput {
  command: Command;
  target: string;
  options: CommandOptions;
  help: boolean;
  version: boolean;
  errors: string[];
}

const USAGE = `TaskProof v${VERSION}

Usage:
  taskproof verify [path]   Verify a task claim with evidence
  taskproof run [path]      Run verification commands and record evidence
  taskproof report [path]   HTML proof report
  taskproof explain [path]  Explain the score

Options:
  --claim <text>        Task claim to verify
  --file <path>         Claimed changed file (repeatable)
  --tests <command>     Test command to run and record
  --command <command>   Verification command to run (repeatable)
  --json                JSON output
  --html                HTML report
  --sarif               SARIF 2.1.0 output
  --out <file>          Write output to file
  --no-color            Disable terminal colors
  --help                Show help
  --version             Show version
`;

function defaults(): CommandOptions {
  return { json: false, html: false, sarif: false, out: undefined, claim: undefined, files: [], commands: [], tests: undefined, noColor: false };
}

function parseArgs(argv: string[]): CliInput {
  const options = defaults();
  const errors: string[] = [];
  let command: Command | undefined;
  let target: string | undefined;
  let help = false;
  let version = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg) continue;
    if (arg === "--help" || arg === "-h") { help = true; continue; }
    if (arg === "--version" || arg === "-v") { version = true; continue; }
    if (arg === "--json") { options.json = true; continue; }
    if (arg === "--html") { options.html = true; continue; }
    if (arg === "--sarif") { options.sarif = true; continue; }
    if (arg === "--no-color") { options.noColor = true; continue; }
    if (["--claim", "--file", "--tests", "--command", "--out"].includes(arg)) {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) { errors.push(`${arg} requires a value`); continue; }
      if (arg === "--claim") options.claim = value;
      if (arg === "--file") options.files.push(value);
      if (arg === "--tests") options.tests = value;
      if (arg === "--command") options.commands.push(value);
      if (arg === "--out") options.out = value;
      i += 1;
      continue;
    }
    if (arg.startsWith("--")) { errors.push(`Unknown option: ${arg}`); continue; }
    if (!command) {
      if (["verify", "run", "report", "explain"].includes(arg)) command = arg as Command;
      else errors.push(`Unknown command: ${arg}`);
      continue;
    }
    if (!target) { target = arg; continue; }
    errors.push(`Unexpected argument: ${arg}`);
  }

  return { command: command ?? "verify", target: target ?? ".", options, help, version, errors };
}

function render(input: CliInput): string {
  const result = verify(input.target, {
    claim: input.options.claim,
    files: input.options.files,
    commands: input.options.commands,
    runTests: input.options.tests
  });
  const noColor = input.options.noColor || Boolean(input.options.out);
  if (input.options.json) return renderResultJson(result);
  if (input.options.sarif) return renderSarif(result);
  if (input.options.html || input.command === "report") return renderHtml(result);
  if (input.command === "explain") return renderScoreTerminal(result, noColor);
  return renderTerminal(result, noColor);
}

function main(): void {
  const input = parseArgs(process.argv.slice(2));
  if (input.version) { process.stdout.write(`${VERSION}\n`); return; }
  if (input.help) { process.stdout.write(USAGE); return; }
  if (input.errors.length > 0) { process.stderr.write(`${input.errors.join("\n")}\n\n${USAGE}`); process.exitCode = 2; return; }

  const result = verify(input.target, {
    claim: input.options.claim,
    files: input.options.files,
    commands: input.options.commands,
    runTests: input.options.tests
  });
  const noColor = input.options.noColor || Boolean(input.options.out);
  const content = input.options.json ? renderResultJson(result)
    : input.options.sarif ? renderSarif(result)
    : (input.options.html || input.command === "report") ? renderHtml(result)
    : input.command === "explain" ? renderScoreTerminal(result, noColor)
    : renderTerminal(result, noColor);
  writeOutput(content, input.options.out);

  if (result.counts.critical > 0 || result.counts.high > 0) {
    process.exitCode = 1;
  }
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`taskproof: ${message}\n`);
  process.exitCode = 2;
}
