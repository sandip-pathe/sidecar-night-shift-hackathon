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

export function countSlopFindings(state: ShiftState): number {
  return state.slopCaught.reduce(
    (total, incident) => total + incident.findings.length,
    0,
  );
}

export function heartbeatLabel(cycles: number): string {
  return Array.from({ length: cycles }, (_, index) => `C${index + 1}`).join(
    " · ",
  );
}

export function deriveNeedsYouItems(state: ShiftState): string[] {
  if (state.needsYou !== undefined && state.needsYou.length > 0) {
    return [...state.needsYou];
  }

  const items: string[] = [];

  for (const fixed of state.fixedBranches) {
    items.push(
      `Ready for your review/merge: ${fixed.branch} (commit ${fixed.commitSha}) for ${fixed.issueId}` +
        (fixed.prUrl === undefined ? "" : ` — ${fixed.prUrl}`),
    );
  }

  for (const entry of state.quarantined) {
    items.push(
      `Decision needed: review quarantine for ${entry.issueId}: ${entry.reason}`,
    );
  }

  if (state.sonar?.configured === true && !state.sonar.passed) {
    items.push(
      `Decision needed: review SonarQube Cloud Quality Gate: ${state.sonar.status}`,
    );
  }

  return items;
}
