<div align="center">

# TaskProof

### An agent said “done.”
### Cool. Show the receipt.

Independently verify AI-generated code, test results, and task completion.

[![CI](https://github.com/yasirusman85/taskproof/actions/workflows/ci.yml/badge.svg)](https://github.com/yasirusman85/taskproof/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-111827.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![Runtime deps](https://img.shields.io/badge/runtime_deps-0-2ea44f.svg)](package.json)
[![Reports](https://img.shields.io/badge/reports-JSON%20%7C%20HTML%20%7C%20SARIF-2563eb.svg)](#reports)

<br/>

`claim` + `command` + `file diff` + `workspace checks` = **proof**

</div>

---

## The problem

AI coding agents are fast, confident, and occasionally wrong in complete sentences.

```text
Agent:  "Fixed the auth bug and all tests pass."
You:    "Nice. Which tests?"
Agent:  "The relevant ones."
```

TaskProof does not argue. It looks for evidence.

## What counts as proof

| Claim | Evidence TaskProof looks for | Verdict |
|---|---|---|
| "Tests pass" | a recorded test command exited `0` with no failure markers | `VERIFIED` |
| "Fixed `src/auth.ts`" | the file exists and git shows it changed | `VERIFIED` |
| "All checks are green" | no command was recorded | `UNPROVEN` |
| "Tests pass" | a recorded test command exited `1` | `FAILED` |

No vibes. No guessing. No "looks good to me".

## Quick start

```bash
npm install
npm run build
node dist/src/cli.js verify . --tests "npm test" --claim "fixed auth bug" --file src/auth.ts
```

Published-package shape:

```bash
npx taskproof verify . --tests "npm test" --claim "fixed auth bug" --file src/auth.ts
```

## A real receipt

```text
TaskProof v0.1.0  /repo

Claim         "fixed auth bug and tests pass"
Commands      1 recorded · 1 passed · 0 failed
Files         1 claimed · 1 changed · 0 missing
Verdict       VERIFIED  92/100  commands 100 · files 100 · claims 100 · workspace 67

[pass]  Command passed                    TP_CMD_002
        npm test (exit 0, 842ms)
        evidence: 5 passed, 0 failed

[pass]  Claimed file changed              TP_FILE_003
        src/auth.ts (M)
        evidence: modified in git status

[warn]  No verification commands recorded TP_WORK_003
        commands: 0
        fix: Run lint/typecheck/build too, not just tests.
```

## What it checks

<table>
<tr>
<td width="50%">

### Commands
- exit code
- duration
- pass/fail markers in output
- test-claim vs recorded test evidence

</td>
<td width="50%">

### Files
- claimed file exists
- claimed file changed in git
- missing/untouched files called out

</td>
</tr>
<tr>
<td width="50%">

### Claims
- "tests passed" needs test evidence
- failed commands contradict pass claims
- missing evidence becomes `UNPROVEN`

</td>
<td width="50%">

### Workspace
- git repo available?
- TODO/FIXME left in changed files
- no evidence is still evidence

</td>
</tr>
</table>

## Commands

```bash
# hero command
node dist/src/cli.js verify [path] --tests "npm test" --claim "fixed auth bug" --file src/auth.ts

# run multiple verification commands
node dist/src/cli.js verify [path] --command "npm run typecheck" --command "npm test"

# machine-readable proof
node dist/src/cli.js verify [path] --json

# HTML receipt
node dist/src/cli.js verify [path] --html --out taskproof.html

# CI-friendly SARIF
node dist/src/cli.js verify [path] --sarif --out taskproof.sarif

# explain the scoring model
node dist/src/cli.js explain
```

## Options

```text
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
```

## Verdicts

```text
VERIFIED   recorded evidence supports the claim
UNPROVEN   evidence is missing; the claim may be true, but not proven
FAILED     evidence contradicts the claim
```

TaskProof is intentionally conservative. It would rather say **unproven** than fake confidence.

## Reports

Every run can produce a proof bundle:

- **Terminal** for humans at the keyboard.
- **JSON** for agents, scripts, and dashboards.
- **HTML** for a shareable receipt.
- **SARIF** for code scanning pipelines.

## Privacy

- Local-first. No network calls.
- No API keys.
- Command output is summarized locally; raw output is not uploaded anywhere.
- Reports contain commands, exit codes, file paths, and short evidence snippets.

## How it works

```text
collect claim
   -> run verification commands (optional)
   -> inspect claimed files + git changes
   -> check workspace sanity signals
   -> score evidence by category
   -> emit verdict + proof report
```

## Development

```bash
npm install
npm run typecheck
npm test
```

## Exit codes

```text
0  verified or no blocking failures
1  failed or contradicted evidence
2  CLI/runtime error
```

## FAQ

**Does this prove the code is correct?**  
No. It proves what was observed: commands, exits, outputs, file changes, and missing evidence.

**Why not just trust the test command?**  
You should trust the test command. TaskProof makes that trust explicit and durable.

**Does it run tests for me?**  
Only if you pass `--tests` or `--command`. It never runs hidden commands.

## License

MIT. The claim is cheap. The proof is the product.
