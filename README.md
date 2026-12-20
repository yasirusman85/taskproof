<h1 align="center">TaskProof</h1>

<p align="center"><em>An agent said “done.” Cool. Show the receipt.</em></p>

<p align="center">
  <a href="https://github.com/yasirusman85/taskproof/actions/workflows/ci.yml"><img src="https://github.com/yasirusman85/taskproof/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/license-MIT-111111?style=flat-square" alt="MIT license">
  <img src="https://img.shields.io/badge/node-%3E%3D20-111111?style=flat-square" alt="Node.js 20 or later">
  <img src="https://img.shields.io/badge/runtime%20deps-0-111111?style=flat-square" alt="Zero runtime dependencies">
</p>

<p align="center"><strong>Independently verifies AI-generated code, test results, and task completion.</strong><br><sub>Local-first. No API key. Zero runtime dependencies.</sub></p>

---

You ask an agent to fix the auth bug. It says the tests pass. You ask which tests. It says “the relevant ones.”

Nothing in that sentence can be checked. TaskProof checks it anyway. It collects exit codes from commands you tell it to run, files git reports as changed, and a few workspace signals, then gives a verdict.

## Before / after

The agent's claim, with nothing recorded behind it:

```text
TaskProof v0.1.0  ./fixtures/sample-project

Claim         "typecheck passes"
Commands      0 recorded · 0 passed · 0 failed
Files         0 claimed · 0 changed · 0 missing
Verdict       UNPROVEN  100/100  commands 100 · files 100 · claims 100 · workspace 100

Findings
[info]  No verification commands recorded  TP_WORK_003
        No verification commands were recorded.
        evidence: commands: 0
        fix: Run at least one test, lint, typecheck, or build command.
```

The same claim, with a command recorded:

```text
TaskProof v0.1.0  .

Claim         "typecheck passes"
Commands      1 recorded · 1 passed · 0 failed
Files         0 claimed · 0 changed · 0 missing
Verdict       VERIFIED  100/100  commands 100 · files 100 · claims 100 · workspace 100

Findings
[info]  Command passed  TP_CMD_002
        npm run typecheck exited successfully.
        evidence: > tsc -p tsconfig.json --noEmit
        fix: Keep this command in the proof record.
```

## How it works

1. Read the claim from `--claim`.
2. Run each `--tests` and `--command` in the target directory, through the shell. `--tests` runs first. Each command gets a 120-second timeout. Record its exit code, duration, and a short output summary.
3. Check that each `--file` path exists, and whether git reports a change to it.
4. Check workspace signals: is this a git repo, were any commands recorded, and do changed files contain `TODO`, `FIXME`, or `HACK`.
5. Score each category (`commands`, `files`, `claims`, `workspace`) from 100. Subtract points per finding, then average the four.
6. Pick a verdict.

Rules, with IDs and severities copied from `src/rules.ts`. The full list lives in [docs/RULES.md](docs/RULES.md).

| Rule | Severity | Title |
|---|---|---|
| `TP_CMD_001` | high | Command failed |
| `TP_CMD_002` | info | Command passed |
| `TP_CMD_003` | medium | Failure markers in output |
| `TP_CMD_004` | high | Test claim missing test evidence |
| `TP_FILE_001` | high | Claimed file missing |
| `TP_FILE_002` | medium | Claimed file not changed |
| `TP_FILE_003` | info | Claimed file changed |
| `TP_WORK_001` | low | No git evidence |
| `TP_WORK_002` | medium | Workspace has unresolved markers |
| `TP_WORK_003` | info | No verification commands recorded |

Verdicts, as set in `src/scorecard.ts`:

- **FAILED** if any of `TP_CMD_001`, `TP_CMD_003`, or `TP_FILE_001` fired.
- **VERIFIED** if `TP_CMD_002` or `TP_FILE_003` fired, and none of `TP_CMD_004`, `TP_FILE_002`, `TP_WORK_001`, or `TP_WORK_003` fired.
- **UNPROVEN** otherwise.

Score deductions per finding: critical 30, high 18, medium 9, low 3, info 0.

## Install

Not on npm. Install from source:

```bash
git clone https://github.com/yasirusman85/taskproof.git
cd taskproof
npm install
npm run build
node dist/src/cli.js --version
```

It prints `0.1.0`. That was it.

Requires Node.js 20 or later. CI runs on Node 22.

For development:

```bash
npm run typecheck
npm test
```

`npm test` builds first, then runs `node --test` on `dist/test/*.test.js`. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## Usage

Examples below call `node dist/src/cli.js`. `npm run cli -- <args>` runs the same binary.

| Command | What it does |
|---|---|
| `verify [path]` | Verify a claim against recorded evidence. Default command. `path` defaults to `.`. |
| `run [path]` | Accepted by the parser. Runs the same pipeline as `verify`. |
| `report [path]` | Prints the HTML report. |
| `explain [path]` | Prints the score per category. |

| Option | What it does |
|---|---|
| `--claim <text>` | Task claim to verify. |
| `--file <path>` | Claimed changed file. Repeatable. |
| `--tests <command>` | Test command to run and record. Runs first. |
| `--command <command>` | Verification command to run and record. Repeatable. |
| `--json` | JSON output. |
| `--html` | HTML report. |
| `--sarif` | SARIF 2.1.0 output. |
| `--out <file>` | Write to a file instead of stdout. Creates missing directories. Turns off colors. |
| `--no-color` | Disable terminal colors. |
| `-h`, `--help` | Show help. |
| `-v`, `--version` | Show version. |

If several output flags are given, the first one wins, in this order: `--json`, `--sarif`, `--html`.

```bash
node dist/src/cli.js verify fixtures/sample-project --claim "fixed auth" --file src/auth.ts --command "node --version"
node dist/src/cli.js verify . --tests "npm run typecheck" --claim "typecheck passes"
node dist/src/cli.js verify fixtures/sample-project --json
node dist/src/cli.js verify fixtures/sample-project --html --out taskproof.html
node dist/src/cli.js verify fixtures/sample-project --sarif --out taskproof.sarif
node dist/src/cli.js explain fixtures/sample-project
```

## CI

Exit codes:

| Code | Meaning |
|---|---|
| `0` | No critical or high findings. |
| `1` | At least one critical or high finding. |
| `2` | Usage error, or a runtime error. |

Exit code `0` is not the same as VERIFIED. An UNPROVEN run exits `0`. So does a FAILED run whose findings are all medium: `--command "node -e \"console.log('1 failed')\""` gives `FAILED` and exits `0`. If you need a stricter gate, read `score.verdict` from `--json`.

This is the step from `.github/workflows/ci.yml`:

```yaml
- run: node dist/src/cli.js verify fixtures/sample-project --claim "fixed auth" --file src/auth.ts --command "node --version" --json > taskproof-sample.json
```

## FAQ

**Does it prove the code is correct?**
No. It records what it observed: exit codes, output snippets, changed files, and missing evidence. That is the whole claim.

**Does it run my tests?**
Only the commands you pass with `--tests` or `--command`. It runs nothing else.

**Does it need network access or an API key?**
No. The source makes no network calls and reads no keys. Git is optional. Without it you get `TP_WORK_001` and limited file checks.

**Why UNPROVEN and not FAILED when nothing ran?**
Missing evidence is not failure, and FAILED needs a contradiction. TaskProof would rather say “unproven” than fake confidence.

## License

[MIT](LICENSE). The claim is cheap. The proof is the product.
