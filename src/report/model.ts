import type { ShiftState } from "../types.js";

export interface SonarReportStatus {
  verdict: "PASSED" | "FAILED" | "NOT CONFIGURED";
  status: string;
  delta: string;
  error?: string | undefined;
}

export function sonarReportStatus(state: ShiftState): SonarReportStatus {
  const sonar = state.sonar;

  if (sonar === undefined || !sonar.configured) {
    return {
      verdict: "NOT CONFIGURED",
      status: "NOT_CONFIGURED",
      delta: "n/a",
    };
  }

  const delta =
    sonar.issueDelta === undefined
      ? "n/a"
      : `${sonar.issueDelta > 0 ? "+" : ""}${sonar.issueDelta}`;

  return {
    verdict: sonar.passed ? "PASSED" : "FAILED",
    status: sonar.status,
    delta,
    ...(sonar.error === undefined ? {} : { error: sonar.error }),
  };
}

export function deriveNeedsYouItems(state: ShiftState): string[] {
  if (state.needsYou !== undefined && state.needsYou.length > 0) {
    return [...state.needsYou];
  }

  const items: string[] = [];

  for (const fixed of state.fixedBranches) {
    items.push(
      `PR-ready: ${fixed.branch} (commit ${fixed.commitSha}) for ${fixed.issueId}` +
        (fixed.prUrl === undefined ? "" : ` — ${fixed.prUrl}`),
    );
  }

  for (const entry of state.quarantined) {
    items.push(`Review quarantine for ${entry.issueId}: ${entry.reason}`);
  }

  if (state.sonar?.configured === true && !state.sonar.passed) {
    items.push(`Review SonarQube Cloud Quality Gate: ${state.sonar.status}`);
  }

  return items;
}

export interface WallOfShameEntry {
  rule: string;
  location: string;
  message: string;
  outcome: string;
}

export function deriveWallOfShameEntries(
  state: ShiftState,
): WallOfShameEntry[] {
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

  return [...caughtSlop, ...caughtQuarantine];
}
