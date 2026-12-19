export function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function truncate(value: string, length = 160): string {
  const normalized = normalizeText(value);
  if (normalized.length <= length) {
    return normalized;
  }
  return `${normalized.slice(0, length - 1)}…`;
}

export function summarizeOutput(output: string): string {
  const lines = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const interesting = lines.filter((line) =>
    /pass|fail|error|warn|ok\b|tests?|summary|exit|tsc|eslint|✔|✖|✓|✗/i.test(line)
  );
  const picked = (interesting.length > 0 ? interesting : lines).slice(-3);
  return truncate(picked.join(' | '), 180);
}

export function hasClaim(text: string | undefined, pattern: RegExp): boolean {
  return pattern.test(text ?? '');
}
