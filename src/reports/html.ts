import type { ScanResult } from "../types.js";
import { VERSION } from "../version.js";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function renderHtml(result: ScanResult): string {
  const rows = result.findings.map((item) => `<tr><td><span class="sev ${item.severity}">${escapeHtml(item.severity)}</span></td><td>${escapeHtml(item.ruleId)}</td><td>${escapeHtml(item.title)}</td><td>${escapeHtml(item.detail)}</td><td><code>${escapeHtml(item.evidence)}</code></td><td>${escapeHtml(item.suggestion)}</td></tr>`).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TaskProof report</title>
<style>
:root{color-scheme:dark;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
body{margin:0;background:#0b1020;color:#e8edf7} main{max-width:1200px;margin:0 auto;padding:32px 20px 64px}
h1{margin:0 0 4px;font-size:24px} h2{margin-top:32px;font-size:15px;color:#9aa7c2;text-transform:uppercase;letter-spacing:.08em}
.meta{color:#9aa7c2;margin-bottom:24px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.card{background:#151d33;border:1px solid #26324d;border-radius:8px;padding:14px}.label{color:#9aa7c2;font-size:12px;text-transform:uppercase}.card strong{display:block;font-size:28px;margin:6px 0 2px}
table{width:100%;border-collapse:collapse;font-size:13px} th,td{text-align:left;vertical-align:top;padding:10px 8px;border-bottom:1px solid #26324d} th{color:#9aa7c2}
.sev{padding:2px 6px;border-radius:4px;font-size:11px;text-transform:uppercase}.critical,.high{background:#5a1d2b;color:#ffd7de}.medium{background:#5a4412;color:#ffe9b0}.low,.info{background:#133f52;color:#cdf3ff}
code{color:#ffd7de}
</style>
</head>
<body>
<main>
<h1>TaskProof report</h1>
<div class="meta">v${VERSION} · ${escapeHtml(result.root)} · ${escapeHtml(result.generatedAt)}</div>
<h2>Summary</h2>
<div class="grid">
<div class="card"><span class="label">Verdict</span><strong>${escapeHtml(result.score.verdict.toUpperCase())}</strong><span>${result.score.overall}/100</span></div>
<div class="card"><span class="label">Commands</span><strong>${result.stats.commandsPassed}/${result.stats.commands}</strong><span>passed</span></div>
<div class="card"><span class="label">Claimed files</span><strong>${result.stats.changedFiles}/${result.stats.claimedFiles}</strong><span>changed</span></div>
<div class="card"><span class="label">Findings</span><strong>${result.counts.total}</strong><span>${result.counts.critical} critical · ${result.counts.high} high</span></div>
</div>
<h2>Findings</h2>
<table><thead><tr><th>Severity</th><th>Rule</th><th>Title</th><th>Detail</th><th>Evidence</th><th>Fix</th></tr></thead><tbody>${rows || '<tr><td colspan="6">No findings.</td></tr>'}</tbody></table>
</main>
</body>
</html>`;
}
