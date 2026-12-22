import { redactValue } from "../redact.js";
import type {
  CrashRecoveryEntry,
  ShiftState,
} from "../types.js";
import {
  deriveNeedsYouItems,
  sonarReportStatus,
} from "./model.js";

function oracleLine(
  gate: string,
  passed: boolean,
  summary: string,
  details?: string | undefined,
): string {
  const verdict = passed ? "PASS" : "FAIL";
  const detail = details === undefined || details.length === 0 ? "" : ` — ${details}`;
  return `- **${gate}:** ${verdict} — ${summary}${detail}`;
}

function fixedBranchSection(state: ShiftState): string {
  if (state.fixedBranches.length === 0) {
    return "_No fixes passed all five deterministic oracles._";
  }

  return state.fixedBranches
    .map((fixed) => {
      const diff =
        fixed.diffStats === undefined
          ? `${fixed.filesChanged} file(s)`
          : `${fixed.diffStats.filesChanged} file(s), +${fixed.diffStats.linesAdded}/-${fixed.diffStats.linesDeleted}`;
      const files =
        fixed.diffStats === undefined || fixed.diffStats.files.length === 0
          ? "_none recorded_"
          : fixed.diffStats.files
              .map((file) => `\`${file.path}\``)
              .join(", ");
      const oracles = fixed.oracleResults
        .map((result) =>
          oracleLine(result.gate, result.passed, result.summary, result.details),
        )
        .join("\n");

      return [
        `### ${fixed.issueId}`,
        `- **Branch:** \`${fixed.branch}\``,
        `- **Commit:** \`${fixed.commitSha}\``,
        `- **Diff stat:** ${diff}`,
        `- **Files changed:** ${files}`,
        `- **Latency:** ${fixed.latencyMs}ms`,
        "",
        oracles,
      ].join("\n");
    })
    .join("\n\n");
}

function slopSection(state: ShiftState): string {
  if (state.slopCaught.length === 0) {
    return "_No slop findings were detected by the deterministic v1 rules._";
  }

  return state.slopCaught
    .flatMap((incident) =>
      incident.findings.map((finding) => {
        const caught = incident.blocked ? "caught" : "observed";

        return [
          `### ${finding.ruleId}`,
          `- **File:** \`${finding.filePath}:${finding.line}:${finding.column}\``,
          `- **Snippet:** \`${finding.snippet}\``,
          `- **Status:** ${caught}`,
          `- **Message:** ${finding.message}`,
        ].join("\n");
      }),
    )
    .join("\n\n");
}

function quarantineSection(state: ShiftState): string {
  if (state.quarantined.length === 0) {
    return "_No issues were quarantined._";
  }

  return state.quarantined
    .map((entry) => {
      const failedGates = entry.failedGates.join(", ");
      const diff = `${entry.proposedDiffStats.filesChanged} file(s), +${entry.proposedDiffStats.linesAdded}/-${entry.proposedDiffStats.linesDeleted}`;
      const lines = [
        `### ${entry.issueId}`,
        `- **File:** \`${entry.filePath}\``,
        `- **Failed gates:** ${failedGates}`,
        `- **Attempts:** ${entry.attempts}`,
        `- **Reason:** ${entry.reason}`,
        `- **Proposed diff:** ${diff}`,
      ];

      if (entry.slopIncidents !== undefined && entry.slopIncidents.length > 0) {
        lines.push(`- **Slop incidents:** ${entry.slopIncidents.length}`);
      }

      lines.push(
        `- **Rollback confirmed:** ${entry.rollbackConfirmed ? "yes" : "no"}`,
      );

      return lines.join("\n");
    })
    .join("\n\n");
}

function sonarSummary(state: ShiftState): string {
  const summary = sonarReportStatus(state);

  if (summary.verdict === "NOT CONFIGURED") {
    return "**NOT CONFIGURED** (local-only scan)";
  }

  const error =
    summary.error === undefined || summary.error.length === 0
      ? ""
      : ` - ${summary.error}`;
  return `**${summary.verdict}** (status: ${summary.status}, issue delta: ${summary.delta})${error}`;
}

function flakyTestsSection(state: ShiftState): string {
  const flakyTests = state.flakyTests ?? [];

  if (flakyTests.length === 0) {
    return "_No flaky tests were observed during this shift._";
  }

  return flakyTests.map((testId) => `- \`${testId}\``).join("\n");
}

function crashEntryLine(entry: CrashRecoveryEntry): string {
  const stopped = `- **STOPPED_AT:** \`${entry.stoppedAt}\` at step \`${entry.step}\` (${entry.stepIndex} of ${entry.totalSteps})`;

  if (entry.resumedAt === undefined) {
    return stopped;
  }

  return `${stopped} -> **RESUMED_AT:** \`${entry.resumedAt}\` step ${entry.stepIndex} of ${entry.totalSteps}`;
}

function crashRecoverySection(state: ShiftState): string {
  const entries = state.crashRecovery ?? [];

  if (entries.length === 0) {
    return "_No crashes or recoveries were recorded._";
  }

  return entries.map(crashEntryLine).join("\n");
}

function wallOfShameSection(state: ShiftState): string {
  const caughtSlop = state.slopCaught
    .filter((incident) => incident.blocked)
    .flatMap((incident) =>
      incident.findings.map((finding) => ({
        ruleId: finding.ruleId,
        location: `${finding.filePath}:${finding.line}:${finding.column}`,
        message: finding.message,
        outcome: `Gatekeeper rolled back attempt ${incident.attempt} for ${incident.issueId}`,
      })),
    );
  const caughtQuarantine = state.quarantined.map((entry) => ({
    ruleId: entry.failedGates.join(" / "),
    location: entry.filePath,
    message: entry.reason,
    outcome: entry.rollbackConfirmed
      ? "Gatekeeper rolled back the branch (rollback confirmed)"
      : "Gatekeeper quarantined the patch (rollback unconfirmed)",
  }));

  if (caughtSlop.length === 0 && caughtQuarantine.length === 0) {
    return "_Nothing was caught cheating during this shift._";
  }

  return [...caughtSlop, ...caughtQuarantine]
    .map(
      (entry) =>
        `- **Rule:** \`${entry.ruleId}\` — \`${entry.location}\` — ${entry.message} — ${entry.outcome}`,
    )
    .join("\n");
}

function crashTimelineSection(state: ShiftState): string {
  const cycles = state.cyclesRun ?? 1;
  const heartbeat = Array.from(
    { length: cycles },
    (_, index) => `C${index + 1}`,
  ).join(" · ");
  const entries = state.crashRecovery ?? [];

  if (entries.length === 0) {
    return `Heartbeat: \`${heartbeat}\` — every cycle completed without a crash.`;
  }

  const markers = entries
    .map(
      (entry) =>
        `- \`STOPPED_AT ${entry.stoppedAt}\` (step ${entry.stepIndex}/${entry.totalSteps}) -> \`${
          entry.resumedAt === undefined
            ? "NOT YET RESUMED"
            : `RESUMED_AT ${entry.resumedAt}`
        }\``,
    )
    .join("\n");

  return [`Heartbeat: \`${heartbeat}\``, "", markers].join("\n");
}

function needsYouSection(state: ShiftState): string {
  const items = deriveNeedsYouItems(state);

  if (items.length === 0) {
    return "_Nothing is waiting on a human._";
  }

  return items.map((item) => `- ${item}`).join("\n");
}

export function renderMarkdownReport(inputState: ShiftState): string {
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

  return [
    "# Sidecar Morning Report",
    "",
    `**Shift:** \`${state.shiftId}\``,
    `**Repo:** \`${state.repoPath}\``,
    `**Model:** \`${state.model}\``,
    "",
    "## Metrics",
    "",
    `- Proven: **${proven}**`,
    `- Quarantined: **${quarantined}**`,
    `- Slop caught: **${slopCaught}**`,
    `- Memory hits: **${memoryHits}**`,
    `- Tokens: **${tokens}**`,
    `- Cost per verified fix: **$${costPerVerifiedFix.toFixed(4)}**`,
    `- Elapsed: **${elapsedMs}ms**`,
    `- Shift duration: **${elapsedMs}ms**`,
    `- Cycles run: **${cycles}**`,
    `- SonarQube Quality Gate: ${sonarSummary(state)}`,
    "",
    "## What Got Fixed (What Is Deterministically Proven to Work)",
    "",
    fixedBranchSection(state),
    "",
    "## What Broke / What I Quarantined",
    "",
    "### Flaky Tests Observed",
    "",
    flakyTestsSection(state),
    "",
    "### What Sidecar Refused to Touch (Quarantine Autopsy)",
    "",
    quarantineSection(state),
    "",
    "## What AI Faked/Skipped (Slop Caught)",
    "",
    slopSection(state),
    "",
    "## Caught Cheating (Wall of Shame)",
    "",
    wallOfShameSection(state),
    "",
    "## Crash & Recovery Log",
    "",
    crashRecoverySection(state),
    "",
    "## Crash & Recovery Timeline",
    "",
    crashTimelineSection(state),
    "",
    "## Needs You",
    "",
    needsYouSection(state),
    "",
  ].join("\n");
}
