import { redactValue } from "../redact.js";
import type {
  CrashRecoveryEntry,
  ShiftState,
} from "../types.js";
import {
  deriveNeedsYouItems,
  sonarReportStatus,
} from "./model.js";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function oracleBadge(
  gate: string,
  passed: boolean,
  summary: string,
): string {
  const className = passed ? "pass" : "fail";
  const verdict = passed ? "PASS" : "FAIL";

  return [
    `<div class="oracle ${className}">`,
    `<strong>${escapeHtml(gate)}</strong>`,
    `<span>${verdict}</span>`,
    `<span>${escapeHtml(summary)}</span>`,
    "</div>",
  ].join("");
}

function fixedBranchCards(state: ShiftState): string {
  if (state.fixedBranches.length === 0) {
    return "<p class=\"empty\">No fixes passed all five deterministic oracles.</p>";
  }

  return state.fixedBranches
    .map((fixed) => {
      const oracles = fixed.oracleResults
        .map((result) =>
          oracleBadge(result.gate, result.passed, result.summary),
        )
        .join("");
      const files =
        fixed.diffStats === undefined || fixed.diffStats.files.length === 0
          ? "none recorded"
          : fixed.diffStats.files
              .map((file) => `<code>${escapeHtml(file.path)}</code>`)
              .join(", ");

      return [
        "<article>",
        `<h3>${escapeHtml(fixed.issueId)}</h3>`,
        `<p><strong>Branch:</strong> <code>${escapeHtml(fixed.branch)}</code></p>`,
        `<p><strong>Commit:</strong> <code>${escapeHtml(fixed.commitSha)}</code></p>`,
        `<p><strong>Diff stat:</strong> ${
          fixed.diffStats === undefined
            ? `${fixed.filesChanged} file(s)`
            : `${fixed.diffStats.filesChanged} file(s), +${fixed.diffStats.linesAdded}/-${fixed.diffStats.linesDeleted}`
        }</p>`,
        `<p><strong>Files changed:</strong> ${files}</p>`,
        `<p><strong>Latency:</strong> ${fixed.latencyMs}ms</p>`,
        "<section class=\"oracles\">",
        oracles,
        "</section>",
        "</article>",
      ].join("");
    })
    .join("");
}

function slopCards(state: ShiftState): string {
  if (state.slopCaught.length === 0) {
    return "<p class=\"empty\">No slop findings were detected by the deterministic v1 rules.</p>";
  }

  return state.slopCaught
    .flatMap((incident) =>
      incident.findings.map((finding) => {
        const status = incident.blocked ? "caught" : "observed";

        return [
          "<article>",
          `<h3>${escapeHtml(finding.ruleId)}</h3>`,
          `<p><strong>File:</strong> <code>${escapeHtml(`${finding.filePath}:${finding.line}:${finding.column}`)}</code></p>`,
          `<p><strong>Snippet:</strong> <code>${escapeHtml(finding.snippet)}</code></p>`,
          `<p><strong>Status:</strong> ${status}</p>`,
          `<p><strong>Message:</strong> ${escapeHtml(finding.message)}</p>`,
          "</article>",
        ].join("");
      }),
    )
    .join("");
}

function quarantineCards(state: ShiftState): string {
  if (state.quarantined.length === 0) {
    return "<p class=\"empty\">No issues were quarantined.</p>";
  }

  return state.quarantined
    .map((entry) => {
      const failedGates = entry.failedGates.map(escapeHtml).join(", ");
      const diff = `${entry.proposedDiffStats.filesChanged} file(s), +${entry.proposedDiffStats.linesAdded}/-${entry.proposedDiffStats.linesDeleted}`;
      const slopIncidentLine =
        entry.slopIncidents !== undefined && entry.slopIncidents.length > 0
          ? `<p><strong>Slop incidents:</strong> ${entry.slopIncidents.length}</p>`
          : "";

      return [
        "<article>",
        `<h3>${escapeHtml(entry.issueId)}</h3>`,
        `<p><strong>File:</strong> <code>${escapeHtml(entry.filePath)}</code></p>`,
        `<p><strong>Failed gates:</strong> ${failedGates}</p>`,
        `<p><strong>Attempts:</strong> ${entry.attempts}</p>`,
        `<p><strong>Reason:</strong> ${escapeHtml(entry.reason)}</p>`,
        `<p><strong>Proposed diff:</strong> ${diff}</p>`,
        slopIncidentLine,
        `<p><strong>Rollback confirmed:</strong> ${entry.rollbackConfirmed ? "yes" : "no"}</p>`,
        "</article>",
      ].join("");
    })
    .join("");
}

function sonarSummaryText(state: ShiftState): string {
  const summary = sonarReportStatus(state);

  if (summary.verdict === "NOT CONFIGURED") {
    return "NOT CONFIGURED (local-only scan)";
  }

  return `${summary.verdict} (status: ${summary.status}, issue delta: ${summary.delta})`;
}

function sonarVerdictText(state: ShiftState): string {
  const summary = sonarReportStatus(state);
  return summary.verdict === "NOT CONFIGURED" ? "N/A" : summary.verdict;
}

function flakyTestsCards(state: ShiftState): string {
  const flakyTests = state.flakyTests ?? [];

  if (flakyTests.length === 0) {
    return "<p class=\"empty\">No flaky tests were observed during this shift.</p>";
  }

  return `<ul>${flakyTests
    .map((testId) => `<li><code>${escapeHtml(testId)}</code></li>`)
    .join("")}</ul>`;
}

function crashEntryCard(entry: CrashRecoveryEntry): string {
  const resumed =
    entry.resumedAt === undefined
      ? ""
      : ` &rarr; <strong>RESUMED_AT:</strong> <code>${escapeHtml(entry.resumedAt)}</code> step ${entry.stepIndex} of ${entry.totalSteps}`;

  return [
    "<article>",
    `<p><strong>STOPPED_AT:</strong> <code>${escapeHtml(entry.stoppedAt)}</code> at step <code>${escapeHtml(entry.step)}</code> (${entry.stepIndex} of ${entry.totalSteps})${resumed}</p>`,
    "</article>",
  ].join("");
}

function crashRecoveryCards(state: ShiftState): string {
  const entries = state.crashRecovery ?? [];

  if (entries.length === 0) {
    return "<p class=\"empty\">No crashes or recoveries were recorded.</p>";
  }

  return entries.map(crashEntryCard).join("");
}

function linkify(value: string): string {
  return escapeHtml(value).replace(
    /https:\/\/[^\s]+/g,
    (url) => `<a href="${url}">${url}</a>`,
  );
}

function wallOfShameCards(state: ShiftState): string {
  const caughtSlop = state.slopCaught
    .filter((incident) => incident.blocked)
    .flatMap((incident) =>
      incident.findings.map((finding) => ({
        rule: finding.ruleId,
        location: `${finding.filePath}:${finding.line}:${finding.column}`,
        message: finding.message,
        outcome: `Gatekeeper rolled back attempt ${incident.attempt} for ${incident.issueId}`,
      })),
    );
  const caughtQuarantine = state.quarantined.map((entry) => ({
    rule: entry.failedGates.join(" / "),
    location: entry.filePath,
    message: entry.reason,
    outcome: entry.rollbackConfirmed
      ? "Gatekeeper rolled back the branch (rollback confirmed)"
      : "Gatekeeper quarantined the patch (rollback unconfirmed)",
  }));
  const entries = [...caughtSlop, ...caughtQuarantine];

  if (entries.length === 0) {
    return "<p class=\"empty\">Nothing was caught cheating during this shift.</p>";
  }

  return entries
    .map((entry) => [
      "<article class=\"shame\">",
      `<p><span class='rule'>${escapeHtml(entry.rule)}</span></p>`,
      `<p><strong>File:</strong> <code>${escapeHtml(entry.location)}</code></p>`,
      `<p><strong>What happened:</strong> ${escapeHtml(entry.message)}</p>`,
      `<p><strong>Outcome:</strong> ${escapeHtml(entry.outcome)}</p>`,
      "</article>",
    ].join(""))
    .join("");
}

function crashTimelineStrip(state: ShiftState): string {
  const cycles = state.cyclesRun ?? 1;
  const beats = Array.from({ length: cycles }, () => '<li class="beat"></li>')
    .join("");
  const entries = state.crashRecovery ?? [];

  if (entries.length === 0) {
    return [
      `<ol class="timeline">${beats}</ol>`,
      "<p class=\"empty\">Every cycle completed without a crash.</p>",
    ].join("");
  }

  const markers = entries
    .map((entry) => [
      '<li class="crash">',
      `<span class="stop">STOPPED_AT ${escapeHtml(entry.stoppedAt)}</span>`,
      `<span class="step">step ${entry.stepIndex} of ${entry.totalSteps}</span>`,
      entry.resumedAt === undefined
        ? '<span class="resume pending">NOT YET RESUMED</span>'
        : `<span class="resume">RESUMED_AT ${escapeHtml(entry.resumedAt)}</span>`,
      "</li>",
    ].join(""))
    .join("");

  return `<ol class="timeline">${beats}${markers}</ol>`;
}

function needsYouCards(state: ShiftState): string {
  const items = deriveNeedsYouItems(state);

  if (items.length === 0) {
    return "<p class=\"empty\">Nothing is waiting on a human.</p>";
  }

  return `<ul>${items
    .map((item) => `<li>${linkify(item)}</li>`)
    .join("")}</ul>`;
}

export function renderHtmlReport(inputState: ShiftState): string {
  const state = redactValue(inputState);
  const proven = state.fixedBranches.length;
  const quarantined = state.quarantined.length;
  const slopCaught = state.slopCaught.reduce(
    (total, incident) => total + incident.findings.length,
    0,
  );
  const memoryHits = state.totals.memoryHits;
  const tokens = state.totals.tokensIn + state.totals.tokensOut;
  const costPerVerifiedFix =
    proven > 0 ? state.totals.costUsd / proven : 0;
  const elapsedMs = Math.max(
    0,
    new Date(state.updatedAt).getTime() - new Date(state.startedAt).getTime(),
  );
  const cycles = state.cyclesRun ?? 1;
  const sonarVerdict = sonarVerdictText(state);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sidecar Morning Report</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f6f8fa;
      --fg: #111827;
      --card: #ffffff;
      --muted: #4b5563;
      --pass: #047857;
      --fail: #b91c1c;
      --accent: #2563eb;
      --border: #d1d5db;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0b1220;
        --fg: #f9fafb;
        --card: #111827;
        --muted: #9ca3af;
        --pass: #34d399;
        --fail: #f87171;
        --accent: #60a5fa;
        --border: #374151;
      }
    }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--fg);
      line-height: 1.5;
    }
    main {
      max-width: 960px;
      margin: 0 auto;
      padding: 24px;
    }
    header {
      margin-bottom: 24px;
    }
    h1, h2, h3 {
      margin: 0 0 8px;
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 8px;
      margin-bottom: 24px;
    }
    .metric {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px;
    }
    .metric strong {
      display: block;
      font-size: 20px;
      color: var(--accent);
    }
    .metric span {
      color: var(--muted);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: .04em;
    }
    article {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
    }
    .oracles {
      display: grid;
      gap: 4px;
      margin-top: 12px;
    }
    .oracle {
      display: grid;
      grid-template-columns: 130px 50px 1fr;
      gap: 8px;
      align-items: center;
      font-size: 13px;
    }
    .oracle.pass strong, .oracle.pass span:nth-child(2) {
      color: var(--pass);
    }
    .oracle.fail strong, .oracle.fail span:nth-child(2) {
      color: var(--fail);
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 12px;
    }
    .empty {
      color: var(--muted);
    }
    section {
      margin-bottom: 32px;
    }
    .shame {
      border-color: var(--fail);
    }
    .shame .rule {
      display: inline-block;
      background: var(--fail);
      color: var(--card);
      border-radius: 6px;
      padding: 2px 8px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .04em;
    }
    .timeline {
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      padding: 0;
      margin: 12px 0 4px;
    }
    .timeline .beat {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--pass);
      border: 2px solid var(--border);
    }
    .timeline .crash {
      display: flex;
      gap: 8px;
      align-items: center;
      background: var(--card);
      border: 1px solid var(--fail);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 12px;
    }
    .timeline .crash::before {
      content: "\\2192";
      color: var(--fail);
      font-weight: 700;
    }
    .timeline .stop {
      color: var(--fail);
      font-weight: 700;
    }
    .timeline .resume {
      color: var(--pass);
      font-weight: 700;
    }
    .timeline .resume.pending {
      color: var(--muted);
    }
    .timeline .step {
      color: var(--muted);
    }
  </style>
</head>
<body>
<main>
  <header>
    <h1>Sidecar Morning Report</h1>
    <p>Shift <code>${escapeHtml(state.shiftId)}</code> · Repo <code>${escapeHtml(state.repoPath)}</code> · Model <code>${escapeHtml(state.model)}</code></p>
  </header>
  <section class="metrics" aria-label="Shift metrics">
    <div class="metric"><strong>${proven}</strong><span>Proven</span></div>
    <div class="metric"><strong>${quarantined}</strong><span>Quarantined</span></div>
    <div class="metric"><strong>${slopCaught}</strong><span>Slop caught</span></div>
    <div class="metric"><strong>${memoryHits}</strong><span>Memory hits</span></div>
    <div class="metric"><strong>${tokens}</strong><span>Tokens</span></div>
    <div class="metric"><strong>$${costPerVerifiedFix.toFixed(4)}</strong><span>Cost / verified fix</span></div>
    <div class="metric"><strong>${elapsedMs}ms</strong><span>Elapsed</span></div>
    <div class="metric"><strong>${cycles}</strong><span>Cycles run</span></div>
    <div class="metric"><strong>${escapeHtml(sonarVerdict)}</strong><span>SonarQube gate</span></div>
  </section>
  <section>
    <h2>What Got Fixed (What Is Deterministically Proven to Work)</h2>
    ${fixedBranchCards(state)}
  </section>
  <section>
    <h2>What Broke / What I Quarantined</h2>
    <p><strong>SonarQube Quality Gate:</strong> ${escapeHtml(sonarSummaryText(state))}</p>
    <h3>Flaky Tests Observed</h3>
    ${flakyTestsCards(state)}
    <h3>What Sidecar Refused to Touch (Quarantine Autopsy)</h3>
    ${quarantineCards(state)}
  </section>
  <section>
    <h2>What AI Faked/Skipped (Slop Caught)</h2>
    ${slopCards(state)}
  </section>
  <section>
    <h2>Caught Cheating (Wall of Shame)</h2>
    ${wallOfShameCards(state)}
  </section>
  <section>
    <h2>Crash &amp; Recovery Log</h2>
    ${crashRecoveryCards(state)}
  </section>
  <section>
    <h2>Crash &amp; Recovery Timeline</h2>
    ${crashTimelineStrip(state)}
  </section>
  <section>
    <h2>Needs You</h2>
    ${needsYouCards(state)}
  </section>
</main>
</body>
</html>
`;
}
