import { costUsdNote } from "../cost.js";
import { redactValue } from "../redact.js";
import type {
  CrashRecoveryEntry,
  ShiftState,
} from "../types.js";
import {
  countSlopFindings,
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

function linkify(value: string): string {
  return escapeHtml(value).replace(
    /https:\/\/[^\s]+/g,
    (url) => `<a href="${url}">${url}</a>`,
  );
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
      const prLine =
        fixed.prUrl === undefined
          ? ""
          : `<p><strong>PR:</strong> ${linkify(fixed.prUrl)}</p>`;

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
        prLine,
        "<section class=\"oracles\">",
        oracles,
        "</section>",
        "</article>",
      ].join("");
    })
    .join("");
}

function slopCards(state: ShiftState): string {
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
  return entries.map(crashEntryCard).join("");
}

function crashTimelineStrip(state: ShiftState): string {
  const cycles = state.cyclesRun ?? 1;
  const beats = '<li class="beat"></li>'.repeat(cycles);
  const entries = state.crashRecovery ?? [];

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

function detailBlocks(state: ShiftState): string {
  const blocks: string[] = [];
  const slopFindings = countSlopFindings(state);

  if (state.settlement !== undefined) {
    const settlement = state.settlement;
    const finished = settlement.finished
      .map((item) => `<li><code>${escapeHtml(item.issueId)}</code> (${escapeHtml(item.status)})</li>`)
      .join("");
    const notStarted = settlement.notStarted
      .map(
        (item) =>
          `<li><code>${escapeHtml(item.issueId)}</code> (${escapeHtml(item.reason ?? "not_started")})</li>`,
      )
      .join("");
    blocks.push(
      `<details><summary>Shift Settlement (${escapeHtml(settlement.stopReason)})</summary>` +
        `<p>Currency: <code>${escapeHtml(settlement.currency)}</code> · Resumable: ${settlement.resumable ? "yes" : "no"} · Elapsed: ${settlement.elapsedHours.toFixed(4)}h</p>` +
        `<p>Finished:</p><ul>${finished || "<li>none</li>"}</ul>` +
        `<p>Not started:</p><ul>${notStarted || "<li>none</li>"}</ul>` +
        `</details>`,
    );
  }

  if (state.quarantined.length > 0) {
    blocks.push(
      `<details><summary>Rolled Back (Quarantine Autopsy) (${state.quarantined.length})</summary>${quarantineCards(state)}</details>`,
    );
  }

  if (slopFindings > 0) {
    blocks.push(
      `<details><summary>Slop Caught Before Commit (${slopFindings})</summary>${slopCards(state)}</details>`,
    );
  }

  const flakyTests = state.flakyTests ?? [];
  if (flakyTests.length > 0) {
    blocks.push(
      `<details><summary>Flaky Tests Observed (${flakyTests.length})</summary>${flakyTestsCards(state)}</details>`,
    );
  }

  const crashRecovery = state.crashRecovery ?? [];
  if (crashRecovery.length > 0) {
    blocks.push(
      `<details><summary>Crash &amp; Recovery Timeline (${crashRecovery.length})</summary>${crashTimelineStrip(state)}${crashRecoveryCards(state)}</details>`,
    );
  }

  return blocks.join("\n  ");
}

export function renderHtmlReport(inputState: ShiftState): string {
  const state = redactValue(inputState);
  const needsYou = deriveNeedsYouItems(state);
  const proven = state.fixedBranches.length;
  const quarantined = state.quarantined.length;
  const slopCaught = countSlopFindings(state);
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
  const sonarBlock =
    state.sonar?.configured === true
      ? `<div class="metric"><strong>${escapeHtml(sonarVerdict)}</strong><span>SonarQube gate</span></div>`
      : "";
  const sonarSummaryBlock =
    state.sonar?.configured === true
      ? `<p><strong>SonarQube Quality Gate:</strong> ${escapeHtml(sonarSummaryText(state))}</p>`
      : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sidecar Morning Report</title>
  <style>
    :root {
      --paper: #f5f1e8;
      --surface: #fffdf8;
      --ink: #221d16;
      --muted: #6f6455;
      --line: #e4dacc;
      --accent: #a25a11;
      --accent-soft: #fff3de;
      --accent-line: #ecd3a7;
      --accent-text: #77430e;
      --pass: #1f6a3f;
      --pass-soft: #e8f5ea;
      --pass-line: #c8e0cd;
      --fail: #b42318;
      --fail-soft: #fdeceb;
      --fail-line: #f2c8c4;
      --code-bg: #f0eadd;
      --shadow: 0 1px 2px rgba(34, 29, 22, 0.04), 0 12px 30px rgba(34, 29, 22, 0.05);
    }
    * {
      box-sizing: border-box;
    }
    html {
      background: var(--paper);
    }
    body {
      margin: 0;
      color: var(--ink);
      background:
        radial-gradient(1100px 420px at 12% -12%, #fffaf0 0%, transparent 62%),
        radial-gradient(900px 380px at 88% -8%, #f8ece0 0%, transparent 55%),
        var(--paper);
      font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
      line-height: 1.58;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }
    main {
      max-width: 1040px;
      margin: 0 auto;
      padding: 52px 24px 64px;
    }
    header {
      margin: 0 0 36px;
      padding-bottom: 28px;
      border-bottom: 1px solid var(--line);
    }
    .eyebrow {
      margin: 0 0 10px;
      color: var(--accent);
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.17em;
      text-transform: uppercase;
    }
    h1 {
      margin: 0 0 18px;
      color: var(--ink);
      font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
      font-size: clamp(36px, 5vw, 54px);
      font-weight: 600;
      letter-spacing: -0.025em;
      line-height: 1.04;
    }
    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 24px;
      margin: 0;
      color: var(--muted);
      font-size: 13px;
    }
    .meta strong {
      color: var(--ink);
      font-weight: 700;
      margin-right: 5px;
    }
    h2 {
      margin: 0;
      font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
      font-size: 27px;
      font-weight: 600;
      letter-spacing: -0.015em;
      line-height: 1.15;
    }
    h3 {
      margin: 0 0 8px;
      font-size: 16px;
      font-weight: 750;
    }
    section {
      margin: 0 0 38px;
    }
    .section-head {
      display: flex;
      align-items: baseline;
      gap: 10px;
      margin: 0 0 16px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--line);
    }
    .count {
      color: var(--muted);
      background: #ece3d2;
      border: 1px solid #e0d4bf;
      border-radius: 999px;
      padding: 2px 9px;
      font-size: 12px;
      font-weight: 800;
    }
    .lede {
      margin: 0 0 14px;
      color: var(--muted);
      font-size: 14px;
    }
    section.needs-you {
      padding: 22px 24px 24px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-line);
      border-left: 5px solid var(--accent);
      border-radius: 14px;
      box-shadow: var(--shadow);
    }
    section.needs-you .section-head {
      border-bottom-color: var(--accent-line);
    }
    section.needs-you h2 {
      color: var(--accent-text);
    }
    .needs-you ul {
      margin: 0;
      padding-left: 20px;
    }
    .needs-you li {
      margin: 7px 0;
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      margin: 0 0 16px;
    }
    .metric {
      padding: 16px 18px 14px;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 14px;
      box-shadow: var(--shadow);
    }
    .metric strong {
      display: block;
      margin: 0 0 7px;
      color: var(--ink);
      font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
      font-size: 29px;
      font-weight: 600;
      line-height: 1.05;
    }
    .metric span {
      display: block;
      color: var(--muted);
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      line-height: 1.4;
      text-transform: uppercase;
    }
    article {
      padding: 18px 20px 20px;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 14px;
      box-shadow: var(--shadow);
      margin: 0 0 12px;
    }
    article p {
      margin: 6px 0;
      color: #3a342c;
      font-size: 14px;
    }
    .oracles {
      display: grid;
      gap: 6px;
      margin-top: 14px;
    }
    .oracle {
      display: grid;
      grid-template-columns: 132px 58px 1fr;
      gap: 10px;
      align-items: center;
      padding: 8px 11px;
      border-radius: 9px;
      background: #faf7f0;
      border: 1px solid #eee6d8;
      font-size: 13px;
    }
    .oracle span:nth-child(2) {
      font-size: 11px;
      font-weight: 900;
      letter-spacing: 0.08em;
    }
    .oracle.pass {
      background: var(--pass-soft);
      border-color: var(--pass-line);
    }
    .oracle.pass strong,
    .oracle.pass span:nth-child(2) {
      color: var(--pass);
    }
    .oracle.fail {
      background: var(--fail-soft);
      border-color: var(--fail-line);
    }
    .oracle.fail strong,
    .oracle.fail span:nth-child(2) {
      color: var(--fail);
    }
    code {
      padding: 1px 5px;
      border: 1px solid #e2d9c8;
      border-radius: 5px;
      background: var(--code-bg);
      color: #4d4335;
      font-family: ui-monospace, SFMono-Regular, Consolas, "Cascadia Mono", monospace;
      font-size: 12px;
    }
    a {
      color: var(--accent);
      text-decoration-color: var(--accent-line);
      text-underline-offset: 3px;
    }
    .empty {
      margin: 0;
      padding: 18px 20px;
      border: 1px dashed var(--line);
      border-radius: 12px;
      background: var(--surface);
      color: var(--muted);
      font-style: italic;
    }
    details {
      padding: 14px 18px 16px;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 14px;
      box-shadow: var(--shadow);
      margin: 0 0 12px;
    }
    summary {
      cursor: pointer;
      color: var(--ink);
      font-size: 14px;
      font-weight: 800;
    }
    details[open] summary {
      margin-bottom: 14px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--line);
    }
    .timeline {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      list-style: none;
      margin: 12px 0 6px;
      padding: 0;
    }
    .timeline .beat {
      width: 14px;
      height: 14px;
      border: 2px solid var(--pass-line);
      border-radius: 50%;
      background: var(--pass);
    }
    .timeline .crash {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      background: var(--fail-soft);
      border: 1px solid var(--fail-line);
      border-radius: 8px;
      font-size: 12px;
    }
    .timeline .crash::before {
      content: "\\2192";
      color: var(--fail);
      font-weight: 800;
    }
    .timeline .stop {
      color: var(--fail);
      font-weight: 800;
    }
    .timeline .resume {
      color: var(--pass);
      font-weight: 800;
    }
    .timeline .resume.pending {
      color: var(--muted);
    }
    .timeline .step {
      color: var(--muted);
    }
    @media (max-width: 640px) {
      main {
        padding: 32px 16px 44px;
      }
      .oracle {
        grid-template-columns: 1fr;
      }
      .meta {
        gap: 6px 16px;
      }
    }
    @media print {
      body {
        background: #fff;
      }
      main {
        max-width: none;
        padding: 0;
      }
      .metric,
      article,
      details,
      section.needs-you {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
<main>
  <header>
    <p class="eyebrow">Sidecar · Overnight shift</p>
    <h1>Morning Report</h1>
    <p class="meta">
      <span><strong>Shift</strong> <code>${escapeHtml(state.shiftId)}</code></span>
      <span><strong>Repo</strong> <code>${escapeHtml(state.repoPath)}</code></span>
      <span><strong>Model</strong> <code>${escapeHtml(state.model)}</code></span>
    </p>
  </header>
  <section class="needs-you">
    <div class="section-head">
      <h2>Needs You</h2>
      <span class="count">${needsYou.length}</span>
    </div>
    <p class="lede">Ready for your review/merge, or decisions only you can make.</p>
    ${needsYouCards(state)}
  </section>
  <section>
    <div class="section-head">
      <h2>Proven Fixes</h2>
      <span class="count">${proven}</span>
    </div>
    ${fixedBranchCards(state)}
  </section>
  <section>
    <div class="section-head">
      <h2>Shift at a Glance</h2>
    </div>
    <div class="metrics" aria-label="Shift metrics">
      <div class="metric"><strong>${proven}</strong><span>Proven fixes</span></div>
      <div class="metric"><strong>${quarantined}</strong><span>Quarantined</span></div>
      <div class="metric"><strong>${slopCaught}</strong><span>Slop caught</span></div>
      <div class="metric"><strong>${memoryHits}</strong><span>Memory hits</span></div>
      <div class="metric"><strong>${tokens}</strong><span>Tokens</span></div>
      <div class="metric"><strong>$${costPerVerifiedFix.toFixed(4)}</strong><span>Cost / verified fix ${escapeHtml(costUsdNote(costPerVerifiedFix))}</span></div>
      <div class="metric"><strong>${elapsedMs}ms</strong><span>Elapsed</span></div>
      <div class="metric"><strong>${cycles}</strong><span>Cycles run</span></div>
      ${sonarBlock}
    </div>
    ${sonarSummaryBlock}
  </section>
  ${detailBlocks(state)}
</main>
</body>
</html>
`;
}
