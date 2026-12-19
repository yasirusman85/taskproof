import path from "node:path";
import { runShellCommand } from "./process.js";
import { toRelative } from "./files.js";

export interface GitStatusEntry {
  path: string;
  status: string;
}

export function gitChangedFiles(root: string): GitStatusEntry[] {
  const run = runShellCommand("git status --porcelain", root);
  if (run.exitCode !== 0) {
    return [];
  }
  return run.output
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter(Boolean)
    .map((line) => {
      const status = line.slice(0, 2).trim() || "?";
      const rawPath = line.slice(3).trim();
      const resolvedPath = rawPath.includes(" -> ") ? rawPath.split(" -> ").pop() ?? rawPath : rawPath;
      return { path: toRelative(root, path.resolve(root, resolvedPath)), status };
    });
}

export function isGitRepo(root: string): boolean {
  return runShellCommand("git rev-parse --is-inside-work-tree", root).exitCode === 0;
}
