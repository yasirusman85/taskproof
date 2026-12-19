import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { verify } from "../src/index.js";
import { renderHtml } from "../src/reports/html.js";
import { renderSarif } from "../src/reports/sarif.js";

function sh(command: string, cwd: string): void {
  const result = spawnSync(command, { cwd, shell: true, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `Command failed: ${command}`);
  }
}

function makeRepo(): string {
  const root = mkdtempSync(path.join(os.tmpdir(), "taskproof-"));
  sh("git init", root);
  sh("git config user.email test@example.com", root);
  sh("git config user.name TaskProof Test", root);
  mkdirSync(path.join(root, "src"), { recursive: true });
  writeFileSync(path.join(root, "src", "auth.ts"), "export const auth = () => 'ok';\n", "utf8");
  writeFileSync(path.join(root, "package.json"), "{\"name\":\"demo\"}\n", "utf8");
  sh("git add .", root);
  sh("git commit -m init", root);
  writeFileSync(path.join(root, "src", "auth.ts"), "export const auth = () => 'fixed';\n", "utf8");
  return root;
}

test("verifies a passing command and changed claimed file", () => {
  const root = makeRepo();
  try {
    const result = verify(root, {
      claim: "fixed auth bug",
      files: ["src/auth.ts"],
      commands: ["node --version"],
      runTests: undefined
    });
    assert.equal(result.score.verdict, "verified");
    assert.equal(result.stats.commandsPassed, 1);
    assert.equal(result.stats.changedFiles, 1);
    assert.ok(result.findings.some((item) => item.ruleId === "TP_CMD_002"));
    assert.ok(result.findings.some((item) => item.ruleId === "TP_FILE_003"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("fails when a claimed test command fails", () => {
  const root = makeRepo();
  try {
    const result = verify(root, {
      claim: "tests pass",
      files: ["src/auth.ts"],
      commands: ["node -e \"process.exit(1)\""],
      runTests: undefined
    });
    assert.equal(result.score.verdict, "failed");
    assert.ok(result.findings.some((item) => item.ruleId === "TP_CMD_001"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("marks test claims as unproven without command evidence", () => {
  const root = makeRepo();
  try {
    const result = verify(root, {
      claim: "all tests passed",
      files: ["src/auth.ts"],
      commands: [],
      runTests: undefined
    });
    assert.equal(result.score.verdict, "unproven");
    assert.ok(result.findings.some((item) => item.ruleId === "TP_CMD_004"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("renders html and sarif", () => {
  const root = makeRepo();
  try {
    const result = verify(root, { claim: "fixed auth bug", files: ["src/auth.ts"], commands: ["node --version"], runTests: undefined });
    assert.ok(renderHtml(result).includes("<!doctype html>"));
    const sarif = JSON.parse(renderSarif(result)) as { version: string; runs: unknown[] };
    assert.equal(sarif.version, "2.1.0");
    assert.equal(sarif.runs.length, 1);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
