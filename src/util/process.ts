import { spawnSync } from 'node:child_process';

export interface ShellRun {
  exitCode: number | null;
  durationMs: number;
  output: string;
}

export function runShellCommand(command: string, cwd: string): ShellRun {
  const started = Date.now();
  const result = spawnSync(command, {
    cwd,
    shell: true,
    encoding: 'utf8',
    timeout: 120_000,
    maxBuffer: 2_000_000,
    env: process.env
  });
  const output = [result.stdout ?? '', result.stderr ?? '']
    .filter(Boolean)
    .join('\n');
  return {
    exitCode: typeof result.status === 'number' ? result.status : null,
    durationMs: Date.now() - started,
    output
  };
}
