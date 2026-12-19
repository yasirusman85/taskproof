# TaskProof rules

TaskProof is conservative. Missing evidence is not treated as success.

## Verdicts

- `verified`: recorded evidence supports the claim and no blocking contradiction was found.
- `unproven`: evidence is incomplete, missing, or only partially supports the claim.
- `failed`: evidence contradicts the claim or a required verification command failed.

## Rules

| Rule | Severity | Meaning |
| --- | --- | --- |
| `TP_CMD_001` | high | Verification command failed. |
| `TP_CMD_002` | info | Verification command passed. |
| `TP_CMD_003` | medium | Command exited zero but output contains failure markers. |
| `TP_CMD_004` | high | Claim says tests passed but no test command evidence was recorded. |
| `TP_FILE_001` | high | Claimed file does not exist. |
| `TP_FILE_002` | medium | Claimed file exists but no git change was detected. |
| `TP_FILE_003` | info | Claimed file exists and git shows a change. |
| `TP_WORK_001` | low | Target is not a git repo, so file-change evidence is limited. |
| `TP_WORK_002` | medium | Changed file still contains TODO/FIXME/HACK markers. |
| `TP_WORK_003` | info | No verification commands were recorded. |

## Score

Each category starts at 100 points.

- critical: -30
- high: -18
- medium: -9
- low: -3
- info: 0

Categories: `commands`, `files`, `claims`, `workspace`.
