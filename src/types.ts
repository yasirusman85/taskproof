export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type Category = 'commands' | 'files' | 'claims' | 'workspace';
export type Verdict = 'verified' | 'failed' | 'unproven';

export interface CommandResult {
  command: string;
  exitCode: number | null;
  durationMs: number;
  passed: boolean;
  outputSummary: string;
}

export interface FileEvidence {
  path: string;
  exists: boolean;
  changed: boolean;
  gitStatus: string | undefined;
}

export interface Finding {
  id: string;
  ruleId: string;
  category: Category;
  severity: Severity;
  title: string;
  detail: string;
  evidence: string;
  suggestion: string;
}

export interface FindingCounts {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  total: number;
}

export interface CategoryScore {
  category: Category;
  score: number;
  deductions: number;
}

export interface ProofScore {
  overall: number;
  verdict: Verdict;
  categories: CategoryScore[];
}

export interface ScanStats {
  commands: number;
  commandsPassed: number;
  commandsFailed: number;
  claimedFiles: number;
  changedFiles: number;
  missingFiles: number;
  findings: number;
}

export interface ScanResult {
  version: string;
  root: string;
  generatedAt: string;
  claim: string | undefined;
  commands: CommandResult[];
  files: FileEvidence[];
  findings: Finding[];
  stats: ScanStats;
  score: ProofScore;
  counts: FindingCounts;
}

export interface ScanOptions {
  claim: string | undefined;
  files: string[];
  commands: string[];
  runTests: string | undefined;
}

export interface CommandOptions {
  json: boolean;
  html: boolean;
  sarif: boolean;
  out: string | undefined;
  claim: string | undefined;
  files: string[];
  commands: string[];
  tests: string | undefined;
  noColor: boolean;
}
