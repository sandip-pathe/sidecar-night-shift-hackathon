#!/usr/bin/env node
import chalk from "chalk";
import { Command } from "commander";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  resumeSidecarShift,
  runSidecarShift,
} from "./runner.js";
import { loadCheckpoint } from "./state.js";
import { writeDualMorningReport } from "./report/index.js";
import type { OracleResult } from "./types.js";
import type { WorkerMode } from "./types.js";
import { runOvernightShift } from "./omega/overnight.js";
import { validateStartupModelConfig } from "./proposer/router.js";
import { runCiFixer } from "./ciFixer.js";
import { runPrReview } from "./prReview.js";
import { GhCommentClient } from "./github/comment.js";
import { emitGitHubOutputs } from "./github/status.js";
import { runBenchmark } from "../benchmarks/run.js";
import { runVerify } from "./verify.js";
import { runInit } from "./init.js";
import { startMcpServer } from "./mcp.js";

function loadLocalEnv(): void {
  const envPath = resolve(process.cwd(), ".env");

  if (existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

loadLocalEnv();

const program = new Command();

program
  .name("sidecar")
  .description("AI proposes; deterministic oracles decide.")
  .version("0.1.3");

function printGateResult(issueId: string, result: OracleResult): void {
  const mark = result.passed ? chalk.green("✔") : chalk.red("✘");
  const status = result.passed
    ? chalk.green("PASS")
    : chalk.red(result.status.toUpperCase());
  console.log(
    `${mark} ${chalk.bold(result.gate)} ${status} ${chalk.dim(issueId)} ${chalk.dim(result.summary)}`,
  );
}

function printCompletion(
  processedCount: number,
  markdownPath: string,
  htmlPath: string,
): void {
  console.log();
  console.log(chalk.bold("Sidecar shift complete"));
  console.log(`Processed issues: ${processedCount}`);
  console.log(`Markdown report: ${markdownPath}`);
  console.log(`HTML report: ${htmlPath}`);
}

function collectOption(value: string, previous: string[]): string[] {
  return [...previous, value];
}

function parseWorkerMode(value: string | undefined): WorkerMode | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === "tirion" || value === "api") {
    return value;
  }

  throw new Error("--worker must be either 'tirion' or 'api'");
}

function assertApiWorkerAllowed(mode: WorkerMode | undefined): void {
  if (mode !== "api") {
    return;
  }

  const allowed =
    process.env.CI === "true" ||
    process.env.CI === "1" ||
    process.env.NODE_ENV === "test" ||
    process.env.SIDECAR_ALLOW_API_WORKER === "1";

  if (!allowed) {
    throw new Error(
      "--worker=api is a CI/unit-test fallback only; use --worker=tirion in production",
    );
  }
}

function parseOptionalPositiveInteger(
  value: string | undefined,
  flagName: string,
): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${flagName} must be a positive integer`);
  }

  return parsed;
}

program
  .command("run")
  .description("Scan a repo, propose fixes, verify them, and write reports")
  .option("--repo <path>", "target repository path", ".")
  .option("--max-issues <count>", "maximum issues to process", "5")
  .option("--dry-run", "scan and checkpoint without proposing changes")
  .option("--model <id>", "Fireworks model ID")
  .option("--test-cmd <command>", "override test command")
  .option("--typecheck-cmd <command>", "override typecheck command")
  .option("--lint-cmd <command>", "override lint command")
  .option("--runs-dir <path>", "runs directory", "runs")
  .option("--until-complete", "process every pending issue until the queue is empty")
  .option("--max-hours <n>", "stop before starting another issue after this many hours")
  .option("--max-cost-usd <n>", "stop before starting another issue after spending this many USD")
  .option("--reserve-usd <n>", "keep this USD amount (or fraction of --max-cost-usd when <= 1) unspent")
  .option("--file <path>", "only process issues in this repo-relative path (repeatable)", collectOption, [])
  .option("--rule <ruleId>", "only process issues with this rule id (repeatable)", collectOption, [])
  .option("--issue-id <id>", "only process these issue ids (repeatable)", collectOption, [])
  .option("--resume", "resume the latest incomplete checkpoint if one exists")
  .option("--worker <mode>", "coding worker mode: tirion or api (api is CI/test only)", "tirion")
  .option("--tirion-bin <path>", "path to the Tirion binary")
  .option("--tirion-timeout-ms <ms>", "Tirion timeout in milliseconds")
  .option("--open-pr", "push each proven fix branch and open/update a GitHub PR via gh (falls back to local-only commit when gh is unavailable)")
  .option("--pr-base <branch>", "base branch for PRs opened with --open-pr", "main")
  .option("--json", "emit machine-readable JSON")
  .action(async (options) => {
    const maxIssues = Number.parseInt(options.maxIssues, 10);

    if (!Number.isFinite(maxIssues) || maxIssues <= 0) {
      throw new Error("--max-issues must be a positive integer");
    }

    const maxHours =
      options.maxHours === undefined
        ? undefined
        : Number.parseFloat(options.maxHours);
    const maxCostUsd =
      options.maxCostUsd === undefined
        ? undefined
        : Number.parseFloat(options.maxCostUsd);
    const reserveUsd =
      options.reserveUsd === undefined
        ? undefined
        : Number.parseFloat(options.reserveUsd);

    if (maxHours !== undefined && (!Number.isFinite(maxHours) || maxHours <= 0)) {
      throw new Error("--max-hours must be a positive number");
    }

    if (
      maxCostUsd !== undefined &&
      (!Number.isFinite(maxCostUsd) || maxCostUsd < 0)
    ) {
      throw new Error("--max-cost-usd must be a non-negative number");
    }

    if (
      reserveUsd !== undefined &&
      (!Number.isFinite(reserveUsd) || reserveUsd < 0)
    ) {
      throw new Error("--reserve-usd must be a non-negative number");
    }

    validateStartupModelConfig({ fallbackModel: options.model });

    const worker = parseWorkerMode(options.worker);
    assertApiWorkerAllowed(worker);
    const tirionTimeoutMs = parseOptionalPositiveInteger(
      options.tirionTimeoutMs,
      "--tirion-timeout-ms",
    );

    const jsonOutput = options.json === true;
    const result = await runSidecarShift({
      repoPath: resolve(options.repo),
      runsDir: options.runsDir,
      maxIssues,
      dryRun: options.dryRun === true,
      model: options.model,
      testCommand: options.testCmd,
      typecheckCommand: options.typecheckCmd,
      lintCommand: options.lintCmd,
      untilComplete: options.untilComplete === true,
      maxHours,
      maxCostUsd,
      reserveUsd,
      fileFilters: options.file,
      ruleFilters: options.rule,
      issueIdFilters: options.issueId,
      resume: options.resume === true,
      worker,
      tirionBin: options.tirionBin,
      tirionTimeoutMs,
      openPr: options.openPr === true,
      prBaseBranch: options.prBase,
      onGateResult: jsonOutput ? undefined : printGateResult,
    });

    if (jsonOutput) {
      console.log(
        JSON.stringify(
          {
            runDir: result.runDir,
            processedCount: result.processedCount,
            markdownPath: result.markdownPath,
            htmlPath: result.htmlPath,
            shiftId: result.state.shiftId,
            totals: result.state.totals,
            fixedBranches: result.state.fixedBranches,
            quarantined: result.state.quarantined,
            slopCaught: result.state.slopCaught,
            sonar: result.state.sonar ?? null,
            checkpointPath:
              "checkpointPath" in result ? result.checkpointPath : null,
            logPaths: result.state.logPaths ?? null,
          },
          null,
          2,
        ),
      );
    } else {
      printCompletion(
        result.processedCount,
        result.markdownPath,
        result.htmlPath,
      );
    }
  });

program
  .command("resume")
  .description("Resume a checkpointed Sidecar shift")
  .option("--shift <shiftId>", "shift ID to resume (defaults to the latest incomplete checkpoint)")
  .option("--repo <path>", "target repository path", ".")
  .option("--max-issues <count>", "maximum additional issues to process", "5")
  .option("--model <id>", "Fireworks model ID")
  .option("--test-cmd <command>", "override test command")
  .option("--typecheck-cmd <command>", "override typecheck command")
  .option("--lint-cmd <command>", "override lint command")
  .option("--runs-dir <path>", "runs directory", "runs")
  .option("--until-complete", "resume until every pending issue is complete")
  .option("--max-hours <n>", "stop before starting another issue after this many hours")
  .option("--max-cost-usd <n>", "stop before starting another issue after spending this many USD")
  .option("--reserve-usd <n>", "keep this USD amount (or fraction of --max-cost-usd when <= 1) unspent")
  .option("--file <path>", "only process issues in this repo-relative path (repeatable)", collectOption, [])
  .option("--rule <ruleId>", "only process issues with this rule id (repeatable)", collectOption, [])
  .option("--issue-id <id>", "only process these issue ids (repeatable)", collectOption, [])
  .option("--worker <mode>", "coding worker mode: tirion or api (api is CI/test only)")
  .option("--tirion-bin <path>", "path to the Tirion binary")
  .option("--tirion-timeout-ms <ms>", "Tirion timeout in milliseconds")
  .option("--json", "emit machine-readable JSON")
  .action(async (options) => {
    const runsDir = options.runsDir;
    const shiftId = options.shift;

    const maxIssues = Number.parseInt(options.maxIssues, 10);

    if (!Number.isFinite(maxIssues) || maxIssues <= 0) {
      throw new Error("--max-issues must be a positive integer");
    }

    const maxHours =
      options.maxHours === undefined
        ? undefined
        : Number.parseFloat(options.maxHours);
    const maxCostUsd =
      options.maxCostUsd === undefined
        ? undefined
        : Number.parseFloat(options.maxCostUsd);
    const reserveUsd =
      options.reserveUsd === undefined
        ? undefined
        : Number.parseFloat(options.reserveUsd);

    if (maxHours !== undefined && (!Number.isFinite(maxHours) || maxHours <= 0)) {
      throw new Error("--max-hours must be a positive number");
    }

    if (
      maxCostUsd !== undefined &&
      (!Number.isFinite(maxCostUsd) || maxCostUsd < 0)
    ) {
      throw new Error("--max-cost-usd must be a non-negative number");
    }

    if (
      reserveUsd !== undefined &&
      (!Number.isFinite(reserveUsd) || reserveUsd < 0)
    ) {
      throw new Error("--reserve-usd must be a non-negative number");
    }

    validateStartupModelConfig({ fallbackModel: options.model });

    const worker = parseWorkerMode(options.worker);
    assertApiWorkerAllowed(worker);
    const tirionTimeoutMs = parseOptionalPositiveInteger(
      options.tirionTimeoutMs,
      "--tirion-timeout-ms",
    );

    const result = await resumeSidecarShift({
      repoPath: resolve(options.repo),
      runsDir,
      shiftId,
      maxIssues,
      model: options.model,
      testCommand: options.testCmd,
      typecheckCommand: options.typecheckCmd,
      lintCommand: options.lintCmd,
      untilComplete: options.untilComplete === true,
      maxHours,
      maxCostUsd,
      reserveUsd,
      fileFilters: options.file,
      ruleFilters: options.rule,
      issueIdFilters: options.issueId,
      worker,
      tirionBin: options.tirionBin,
      tirionTimeoutMs,
      onGateResult: options.json === true ? undefined : printGateResult,
    });

    if (options.json === true) {
      console.log(
        JSON.stringify(
          {
            runDir: result.runDir,
            processedCount: result.processedCount,
            markdownPath: result.markdownPath,
            htmlPath: result.htmlPath,
            shiftId: result.state.shiftId,
            crashRecovery: result.state.crashRecovery ?? [],
            fixedBranches: result.state.fixedBranches,
            quarantined: result.state.quarantined,
          },
          null,
          2,
        ),
      );
    } else {
      printCompletion(
        result.processedCount,
        result.markdownPath,
        result.htmlPath,
      );
    }
  });

program
  .command("overnight")
  .description("Run continuous overnight Sidecar cycles with structured run logs")
  .option("--repo <path>", "target repository path", ".")
  .requiredOption("--hours <n>", "shift duration in hours")
  .option("--interval-min <m>", "poll interval in minutes", "15")
  .option("--max-cycles <n>", "maximum number of cycles (useful for smoke tests)")
  .option("--max-cost-usd <n>", "per-cycle USD budget cap")
  .option("--reserve-usd <n>", "keep this USD amount (or fraction when <= 1) unspent")
  .option("--max-issues <count>", "maximum issues per cycle", "5")
  .option("--until-complete", "process every pending issue in each cycle")
  .option("--worker <mode>", "coding worker mode: tirion or api (api is CI/test only)", "tirion")
  .option("--model <id>", "Fireworks model ID for API fallback")
  .option("--tirion-bin <path>", "path to the Tirion binary")
  .option("--tirion-timeout-ms <ms>", "Tirion timeout in milliseconds")
  .option("--test-cmd <command>", "override test command")
  .option("--typecheck-cmd <command>", "override typecheck command")
  .option("--lint-cmd <command>", "override lint command")
  .option("--runs-dir <path>", "runs directory", "runs")
  .option("--open-pr", "push each proven fix branch and open/update a GitHub PR via gh (falls back to local-only commit when gh is unavailable)")
  .option("--pr-base <branch>", "base branch for PRs opened with --open-pr", "main")
  .option("--json", "emit machine-readable JSON")
  .action(async (options) => {
    const hours = Number.parseFloat(options.hours);
    const intervalMin = Number.parseFloat(options.intervalMin);
    const maxIssues = Number.parseInt(options.maxIssues, 10);
    const maxCycles = parseOptionalPositiveInteger(
      options.maxCycles,
      "--max-cycles",
    );
    const tirionTimeoutMs = parseOptionalPositiveInteger(
      options.tirionTimeoutMs,
      "--tirion-timeout-ms",
    );

    if (!Number.isFinite(hours) || hours <= 0) {
      throw new Error("--hours must be a positive number");
    }

    if (!Number.isFinite(intervalMin) || intervalMin < 0) {
      throw new Error("--interval-min must be a non-negative number");
    }

    if (!Number.isFinite(maxIssues) || maxIssues <= 0) {
      throw new Error("--max-issues must be a positive integer");
    }

    const maxCostUsd =
      options.maxCostUsd === undefined
        ? undefined
        : Number.parseFloat(options.maxCostUsd);
    const reserveUsd =
      options.reserveUsd === undefined
        ? undefined
        : Number.parseFloat(options.reserveUsd);

    if (
      maxCostUsd !== undefined &&
      (!Number.isFinite(maxCostUsd) || maxCostUsd < 0)
    ) {
      throw new Error("--max-cost-usd must be a non-negative number");
    }

    if (
      reserveUsd !== undefined &&
      (!Number.isFinite(reserveUsd) || reserveUsd < 0)
    ) {
      throw new Error("--reserve-usd must be a non-negative number");
    }

    const worker = parseWorkerMode(options.worker);
    assertApiWorkerAllowed(worker);
    validateStartupModelConfig({ fallbackModel: options.model });
    const result = await runOvernightShift({
      repoPath: resolve(options.repo),
      runsDir: options.runsDir,
      hours,
      intervalMin,
      maxCycles,
      maxIssues,
      maxCostUsd,
      reserveUsd,
      untilComplete: options.untilComplete === true,
      worker,
      model: options.model,
      tirionBin: options.tirionBin,
      tirionTimeoutMs,
      testCommand: options.testCmd,
      typecheckCommand: options.typecheckCmd,
      lintCommand: options.lintCmd,
      openPr: options.openPr === true,
      prBaseBranch: options.prBase,
    });

    if (options.json === true) {
      console.log(
        JSON.stringify(
          {
            cyclesRun: result.cyclesRun,
            shiftId: result.state.shiftId,
            fixedBranches: result.state.fixedBranches,
            quarantined: result.state.quarantined,
            sonar: result.state.sonar ?? null,
            report: result.report,
            latestReport: result.latestReport,
            logPaths: result.logPaths,
          },
          null,
          2,
        ),
      );
    } else {
      console.log(`Overnight shift complete (${result.cyclesRun} cycle(s))`);
      console.log(`Human log: ${result.logPaths.human}`);
      console.log(`JSONL log: ${result.logPaths.jsonl}`);
      console.log(`Markdown report: ${result.report.markdownPath}`);
      console.log(`HTML report: ${result.report.htmlPath}`);
    }
  });

program
  .command("report")
  .description("Regenerate the dual Morning Report for a completed shift")
  .requiredOption("--shift <shiftId>", "shift ID to report")
  .option("--runs-dir <path>", "runs directory", "runs")
  .action((options) => {
    const runsDir = resolve(options.runsDir);
    const shiftId = options.shift;
    const state = loadCheckpoint(resolve(runsDir, shiftId));

    if (state === null) {
      throw new Error(`No Sidecar checkpoint found for shift ${shiftId}`);
    }

    const report = writeDualMorningReport(resolve(runsDir, shiftId), state);
    printCompletion(0, report.markdownPath, report.htmlPath);
  });

program
  .command("review")
  .description("Verify a pull request, update the living dashboard, and emit three status signals")
  .option("--repo <path>", "target repository path", ".")
  .option("--pr <number>", "pull request number")
  .option("--repository <owner/name>", "GitHub repository in owner/name format")
  .option("--base-ref <ref>", "base ref for the pull request diff", "origin/main")
  .option("--default-branch <name>", "default branch used for governance policy", "main")
  .option("--test-cmd <command>", "override test command")
  .option("--typecheck-cmd <command>", "override typecheck command")
  .option("--lint-cmd <command>", "override lint command")
  .option("--json", "emit machine-readable JSON")
  .action(async (options) => {
    const prNumber =
      options.pr === undefined
        ? undefined
        : Number.parseInt(options.pr, 10);

    if (prNumber !== undefined && (!Number.isFinite(prNumber) || prNumber <= 0)) {
      throw new Error("--pr must be a positive integer");
    }

    const repository =
      options.repository ?? process.env.GITHUB_REPOSITORY ?? undefined;
    const commentClient =
      prNumber !== undefined && repository !== undefined
        ? new GhCommentClient({ repository })
        : undefined;

    const result = await runPrReview({
      repoPath: resolve(options.repo),
      baseRef: options.baseRef,
      defaultBranch: options.defaultBranch,
      prNumber,
      repository,
      commentClient,
      testCommand: options.testCmd,
      typecheckCommand: options.typecheckCmd,
      lintCommand: options.lintCmd,
    });

    if (options.json === true) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`Processed: ${result.processed ? "pass" : "infra_error"}`);
      console.log(`Review verdict: ${result.statusOutputs.reviewVerdict}`);
      console.log(
        `Auto-merge eligible: ${result.statusOutputs.autoMergeEligible ? "true" : "false"}`,
      );
      console.log(`Summary: ${result.summary}`);
    }

    if (!result.processed) {
      process.exitCode = 1;
    }
  });

program
  .command("ci-fix")
  .description("Diagnose a failing CI run, filter flakes, propose a verified fix, and push it safely")
  .option("--repo <path>", "target repository path", ".")
  .option("--log-file <path>", "path to failing CI logs")
  .option("--pr <number>", "pull request number for the living dashboard")
  .option("--repository <owner/name>", "GitHub repository in owner/name format")
  .option("--test-cmd <command>", "override test command")
  .option("--typecheck-cmd <command>", "override typecheck command")
  .option("--lint-cmd <command>", "override lint command")
  .option("--allow-human-head", "allow Sidecar to run when the latest commit is human-authored")
  .option("--max-sidecar-commits <count>", "maximum consecutive Sidecar commits", "2")
  .option("--default-branch <name>", "default branch that Sidecar must never push to", "main")
  .option("--json", "emit machine-readable JSON")
  .action(async (options) => {
    const maxSidecarCommits = Number.parseInt(
      options.maxSidecarCommits,
      10,
    );

    if (
      !Number.isFinite(maxSidecarCommits) ||
      maxSidecarCommits <= 0
    ) {
      throw new Error("--max-sidecar-commits must be a positive integer");
    }

    const prNumber =
      options.pr === undefined
        ? undefined
        : Number.parseInt(options.pr, 10);

    if (prNumber !== undefined && (!Number.isFinite(prNumber) || prNumber <= 0)) {
      throw new Error("--pr must be a positive integer");
    }

    const repository =
      options.repository ?? process.env.GITHUB_REPOSITORY ?? undefined;
    const commentClient =
      prNumber !== undefined && repository !== undefined
        ? new GhCommentClient({ repository })
        : undefined;

    const result = await runCiFixer({
      repoPath: resolve(options.repo),
      logFile: options.logFile,
      testCommand: options.testCmd,
      typecheckCommand: options.typecheckCmd,
      lintCommand: options.lintCmd,
      allowHumanHead: options.allowHumanHead === true,
      maxSidecarCommits,
      defaultBranch: options.defaultBranch,
      prNumber,
      repository,
      commentClient,
    });

    if (options.json === true) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`CI fix status: ${result.status}`);
      console.log(`Reason: ${result.reason}`);
      emitGitHubOutputs(result.statusOutputs);

      if (result.commitSha !== undefined) {
        console.log(`Commit: ${result.commitSha}`);
      }
    }

    if (
      result.status !== "fixed" &&
      result.status !== "flaky" &&
      result.status !== "no_failures"
    ) {
      process.exitCode = 1;
    }
  });

program
  .command("verify")
  .description("Run all five deterministic oracles against the current diff")
  .option("--repo <path>", "target repository path", ".")
  .option("--base-ref <ref>", "git ref to diff against (defaults to origin/main, main, then HEAD)")
  .option("--test-cmd <command>", "override test command")
  .option("--typecheck-cmd <command>", "override typecheck command")
  .option("--lint-cmd <command>", "override lint command")
  .option("--timeout-ms <ms>", "per-oracle timeout in milliseconds")
  .option("--json", "emit machine-readable JSON")
  .action(async (options) => {
    const timeoutMs =
      options.timeoutMs === undefined
        ? undefined
        : Number.parseInt(options.timeoutMs, 10);

    if (
      timeoutMs !== undefined &&
      (!Number.isFinite(timeoutMs) || timeoutMs <= 0)
    ) {
      throw new Error("--timeout-ms must be a positive integer");
    }

    const result = await runVerify({
      repoPath: resolve(options.repo),
      baseRef: options.baseRef,
      testCommand: options.testCmd,
      typecheckCommand: options.typecheckCmd,
      lintCommand: options.lintCmd,
      timeoutMs,
    });

    if (options.json === true) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      for (const oracle of result.oracles) {
        printGateResult("verify", oracle);
      }

      console.log(
        `Sidecar verify: ${result.status} (${result.summary.passed}/${result.summary.total} oracles passed)`,
      );
      console.log(`Base ref: ${result.baseRef}`);
      console.log(`Changed files: ${result.changedFiles.length}`);

      if (result.error !== undefined) {
        console.log(`Error: ${result.error}`);
      }
    }

    process.exitCode = result.exitCode;
  });

program
  .command("init")
  .description("Create safe Sidecar config defaults, a PR workflow, and an AGENTS.md section")
  .option("--repo <path>", "target repository path", ".")
  .option("--json", "emit machine-readable JSON")
  .action((options) => {
    const result = runInit({ repoPath: resolve(options.repo) });

    if (options.json === true) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log("Sidecar init complete");

      for (const filePath of result.created) {
        console.log(`created ${filePath}`);
      }

      for (const filePath of result.skipped) {
        console.log(`skipped ${filePath} (already exists)`);
      }

      if (result.agentsUpdated && !result.agentsCreated) {
        console.log("updated AGENTS.md with a Verify with Sidecar section");
      }
    }
  });

program
  .command("mcp")
  .description("Start the Sidecar MCP stdio JSON-RPC server")
  .option("--repo <path>", "default repository path", ".")
  .action(async (options) => {
    await startMcpServer({ repoPath: resolve(options.repo) });
  });

program
  .command("benchmark")
  .description("Run the Sidecar vs regular coding agent ablation benchmark")
  .option("--mock", "run the deterministic mock benchmark")
  .option("--live", "run the benchmark with the configured Fireworks model")
  .option("--model <id>", "Fireworks model ID")
  .option("--runs-dir <path>", "runs directory", "runs")
  .action(async (options) => {
    const mode = options.live === true ? "live" : "mock";
    const result = await runBenchmark({
      mode,
      runsDir: options.runsDir,
      model: options.model,
    });

    console.log(result.markdown);
    console.log(`Summary JSON: ${result.jsonPath}`);
    console.log(`Summary Markdown: ${result.markdownPath}`);
  });

program.parseAsync(process.argv).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(chalk.red(`Sidecar error: ${message}`));
  process.exitCode = 1;
});
