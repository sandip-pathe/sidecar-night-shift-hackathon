import { mkdirSync, readFileSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MORNING_REPORT_FILE,
  MORNING_REPORT_HTML_FILE,
  findLatestShiftDir,
  renderDualMorningReport,
  writeDualMorningReport,
} from "../src/report/index.js";
import { renderHtmlReport } from "../src/report/html.js";
import { renderMarkdownReport } from "../src/report/markdown.js";
import {
  deriveNeedsYouItems,
  sonarReportStatus,
} from "../src/report/model.js";
import { createInitialShiftState } from "../src/state.js";
import type {
  OracleResult,
  ShiftState,
  SlopFinding,
} from "../src/types.js";
import { cleanupTempDir, createTempDir } from "./helpers.js";

const oracleResult: OracleResult = {
  gate: "slop_detector",
  passed: true,
  status: "pass",
  durationMs: 12,
  summary: "No new slop findings",
};

const slopFinding: SlopFinding = {
  ruleId: "todo_fixme_stub",
  filePath: "src/example.ts",
  line: 4,
  column: 1,
  snippet: "// TODO: fix with fw_secret_key_123",
  message: "TODO stub detected",
  baseline: false,
  fingerprint: "fingerprint",
};

function buildState(): ShiftState {
  const state = createInitialShiftState({
    shiftId: "sidecar-report",
    repoPath: "D:/repo",
    model: "test-model",
    now: "2026-12-19T12:00:00.000Z",
    baseline: {
      failingTests: [],
      slopFingerprints: [],
      typecheckDiagnostics: [],
      lintDiagnostics: [],
      capturedAt: "2026-12-19T12:00:00.000Z",
    },
  });

  return {
    ...state,
    updatedAt: "2026-12-19T12:01:00.000Z",
    totals: {
      tokensIn: 10,
      tokensOut: 20,
      costUsd: 0.5,
      memoryHits: 2,
      slopBlocked: 1,
    },
    fixedBranches: [
      {
        issueId: "issue-fixed",
        branch: "sidecar/issue-fixed",
        commitSha: "abc123",
        filesChanged: 1,
        diffStats: {
          filesChanged: 1,
          linesAdded: 1,
          linesDeleted: 1,
          files: [
            {
              path: "src/example.ts",
              linesAdded: 1,
              linesDeleted: 1,
              binary: false,
            },
          ],
        },
        costUsd: 0,
        latencyMs: 123,
        oracleResults: [oracleResult],
      },
    ],
    slopCaught: [
      {
        issueId: "issue-slop",
        attempt: 1,
        source: "proposal",
        findings: [slopFinding],
        blocked: true,
      },
    ],
    quarantined: [
      {
        issueId: "issue-quarantined",
        filePath: "src/quarantine.ts",
        attempts: 2,
        failedGates: ["slop_detector", "tests"],
        reason: "Failed gates: slop_detector, tests. fw_secret_key_123",
        proposedDiffStats: {
          filesChanged: 1,
          linesAdded: 2,
          linesDeleted: 3,
          files: [
            {
              path: "src/quarantine.ts",
              linesAdded: 2,
              linesDeleted: 3,
              binary: false,
            },
          ],
        },
        rollbackConfirmed: true,
        slopIncidents: [
          {
            issueId: "issue-quarantined",
            attempt: 1,
            source: "proposal",
            findings: [slopFinding],
            blocked: true,
          },
        ],
      },
    ],
  };
}

describe("dual morning report", () => {
  it("renders the triage sections, metrics, and no leaked secrets", () => {
    const state = buildState();
    const markdown = renderMarkdownReport(state);
    const html = renderHtmlReport(state);

    for (const report of [markdown, html]) {
      expect(report).toContain("Proven Fixes");
      expect(report).toContain("Slop Caught Before Commit");
      expect(report).toContain("Rolled Back (Quarantine Autopsy)");
      expect(report).toContain("sidecar/issue-fixed");
      expect(report).toContain("+1/-1");
      expect(report).toContain("slop_detector");
      expect(report).toContain("src/example.ts:4:1");
      expect(report).toContain("Rollback confirmed");
      expect(report).toContain("Slop incidents");
      expect(report).not.toContain("fw_secret_key_123");
    }

    expect(markdown).toContain("Proven: **1**");
    expect(markdown).toContain("Quarantined: **1**");
    expect(markdown).toContain("Slop caught: **1**");
    expect(markdown).toContain("Memory hits: **2**");
    expect(markdown).toContain("Tokens: **30**");
    expect(markdown).toContain("Cost per verified fix: **$0.5000**");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("http://");
    expect(html).not.toContain("https://");
    expect(renderDualMorningReport(state)).toEqual({ markdown, html });
  });

  it("writes both report files atomically into the run directory", () => {
    const runDir = createTempDir("sidecar-report-");
    const state = buildState();
    const paths = writeDualMorningReport(runDir, state);
    const markdownPath = join(runDir, MORNING_REPORT_FILE);
    const htmlPath = join(runDir, MORNING_REPORT_HTML_FILE);

    expect(paths.markdownPath).toBe(markdownPath);
    expect(paths.htmlPath).toBe(htmlPath);
    expect(readFileSync(markdownPath, "utf8")).toContain(
      "Proven Fixes",
    );
    expect(readFileSync(htmlPath, "utf8")).toContain(
      "Rolled Back (Quarantine Autopsy)",
    );

    cleanupTempDir(runDir);
  });

  it("derives SonarQube status, issue delta, and human decision items", () => {
    const state = buildState();
    const withSonar: ShiftState = {
      ...state,
      sonar: {
        configured: true,
        status: "OK",
        passed: true,
        projectKey: "sidecar-project",
        conditions: [],
        fetchedAt: "2026-12-22T00:00:00.000Z",
        initialOpenIssues: 5,
        finalOpenIssues: 3,
        issueDelta: -2,
      },
      needsYou: [],
    };

    expect(sonarReportStatus(withSonar)).toMatchObject({
      verdict: "PASSED",
      status: "OK",
      delta: "-2",
    });
    expect(sonarReportStatus(state).verdict).toBe("NOT CONFIGURED");
    expect(deriveNeedsYouItems(withSonar)).toHaveLength(2);
  });
});

describe("morning report upgrade", () => {
  function buildEnrichedState(): ShiftState {
    const state = buildState();

    return {
      ...state,
      cyclesRun: 3,
      crashRecovery: [
        {
          stoppedAt: "2026-12-19T03:14:00.000Z",
          resumedAt: "2026-12-19T09:05:00.000Z",
          step: "mechanic_fixing",
          stepIndex: 3,
          totalSteps: 8,
        },
        {
          stoppedAt: "2026-12-19T23:59:00.000Z",
          step: "committed",
          stepIndex: 6,
          totalSteps: 8,
        },
      ],
      fixedBranches: state.fixedBranches.map((fixed) => ({
        ...fixed,
        prUrl: "https://github.com/acme/repo/pull/12",
      })),
    };
  }

  it("reports rolled-back evidence neutrally without shaming framing", () => {
    const state = buildEnrichedState();
    const markdown = renderMarkdownReport(state);
    const html = renderHtmlReport(state);

    for (const report of [markdown, html]) {
      expect(report).toContain("Rolled Back (Quarantine Autopsy)");
      expect(report).toContain("todo_fixme_stub");
      expect(report).toContain("src/example.ts:4:1");
      expect(report).toContain("slop_detector, tests");
      expect(report).toContain("src/quarantine.ts");
      expect(report).toContain("Rollback confirmed");
      expect(report).not.toContain("Wall of Shame");
      expect(report).not.toContain("Caught Cheating");
      expect(report).not.toContain("fw_secret_key_123");
    }

    expect(html).not.toContain('class="shame"');
    expect(html).toContain("<details>");
  });

  it("puts attention items first and collapses detail sections in HTML", () => {
    const state = buildEnrichedState();
    const markdown = renderMarkdownReport(state);
    const html = renderHtmlReport(state);

    const needsYouIndex = markdown.indexOf("## Needs You");
    const provenIndex = markdown.indexOf("## Proven Fixes");
    const glanceIndex = markdown.indexOf("## Shift at a Glance");
    const detailsIndex = markdown.indexOf("## Rolled Back");
    expect(needsYouIndex).toBeGreaterThanOrEqual(0);
    expect(provenIndex).toBeGreaterThan(needsYouIndex);
    expect(glanceIndex).toBeGreaterThan(provenIndex);
    expect(detailsIndex).toBeGreaterThan(glanceIndex);

    expect(html.indexOf("Needs You")).toBeLessThan(
      html.indexOf("Proven Fixes"),
    );
    expect(html).not.toContain("<details open");
  });

  it("renders a crash and recovery timeline with heartbeats and exact markers", () => {
    const state = buildEnrichedState();
    const markdown = renderMarkdownReport(state);
    const html = renderHtmlReport(state);

    for (const report of [markdown, html]) {
      expect(report).toContain("STOPPED_AT 2026-12-19T03:14:00.000Z");
      expect(report).toContain("RESUMED_AT 2026-12-19T09:05:00.000Z");
      expect(report).toContain("STOPPED_AT 2026-12-19T23:59:00.000Z");
    }

    expect(markdown).toContain("Crash & Recovery Timeline");
    expect(html).toContain("Crash &amp; Recovery Timeline");
    expect(markdown).toContain("C1 · C2 · C3");
    expect(markdown).toContain("NOT YET RESUMED");
    expect(html).toContain('class="timeline"');
    expect(html).toContain('class="beat"');
    expect(html).toContain('class="crash"');
    expect(html).toContain("step 3 of 8");
  });

  it("linkifies PR URLs in Needs You while staying script-free", () => {
    const state = buildEnrichedState();
    const markdown = renderMarkdownReport(state);
    const html = renderHtmlReport(state);

    const needsYou = deriveNeedsYouItems(state);
    expect(
      needsYou.some((item) =>
        item.includes("https://github.com/acme/repo/pull/12"),
      ),
    ).toBe(true);
    expect(markdown).toContain("Ready for your review/merge: sidecar/issue-fixed");
    expect(markdown).toContain("https://github.com/acme/repo/pull/12");
    expect(html).toContain(
      '<a href="https://github.com/acme/repo/pull/12">https://github.com/acme/repo/pull/12</a>',
    );
    expect(html).not.toContain("<script");
  });

  it("omits empty detail sections so the report stays short", () => {
    const state = buildState();
    const clean: ShiftState = {
      ...state,
      slopCaught: [],
      quarantined: [],
      crashRecovery: [],
      flakyTests: [],
      cyclesRun: 2,
    };
    const markdown = renderMarkdownReport(clean);
    const html = renderHtmlReport(clean);

    for (const report of [markdown, html]) {
      expect(report).not.toContain("Rolled Back (Quarantine Autopsy)");
      expect(report).not.toContain("Slop Caught Before Commit");
      expect(report).not.toContain("Crash & Recovery Timeline");
      expect(report).not.toContain("Crash &amp; Recovery Timeline");
    }

    expect(markdown).toContain("C1 · C2");
    expect(markdown).toContain("## Needs You");
    expect(markdown).toContain("Ready for your review/merge: sidecar/issue-fixed");
    expect(html).not.toContain("<details");
    expect(html).not.toContain('class="crash"');
  });
});

describe("findLatestShiftDir", () => {
  it("returns null when the runs dir is missing or has no checkpoints", () => {
    const root = createTempDir("sidecar-report-latest-");
    try {
      expect(findLatestShiftDir(join(root, "missing"))).toBeNull();
      mkdirSync(join(root, "empty"), { recursive: true });
      expect(findLatestShiftDir(root)).toBeNull();
    } finally {
      cleanupTempDir(root);
    }
  });

  it("returns the newest checkpoint directory by state.json mtime", () => {
    const root = createTempDir("sidecar-report-latest-");
    try {
      const older = join(root, "shift-old");
      const newer = join(root, "shift-new");
      mkdirSync(older, { recursive: true });
      mkdirSync(newer, { recursive: true });
      writeFileSync(join(older, "state.json"), "{}", "utf8");
      writeFileSync(join(newer, "state.json"), "{}", "utf8");
      const past = new Date(Date.now() - 60_000);
      utimesSync(join(older, "state.json"), past, past);
      mkdirSync(join(root, "not-a-shift"), { recursive: true });

      expect(findLatestShiftDir(root)).toBe(newer);
    } finally {
      cleanupTempDir(root);
    }
  });
});
