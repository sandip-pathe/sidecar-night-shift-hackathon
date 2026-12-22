import { existsSync, readFileSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { execa } from "execa";
import { getAttemptBranchName } from "./git.js";
import { isSafeRelativePath } from "./patch.js";
import { redactSecrets } from "./redact.js";
import type {
  IssueItem,
  MemoryLesson,
  TirionRunResult,
  TirionRunStatus,
  WorkerMode,
} from "./types.js";

export const DEFAULT_TIRION_BIN = "tirion";
export const DEFAULT_TIRION_TIMEOUT_MS = 300_000;

function envPositiveInteger(name: string, fallback: number): number {
  const parsed = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const WORKER_ENV_KEYS = new Set([
  "path",
  "home",
  "homedrive",
  "homepath",
  "userprofile",
  "appdata",
  "localappdata",
  "temp",
  "tmp",
  "systemroot",
  "windir",
  "comspec",
  "pathext",
  "programdata",
  "programfiles",
  "programfiles(x86)",
  "os",
  "ci",
  "node_env",
  "openai_api_key",
  "openai_base_url",
  "openai_model",
  "fireworks_api_key",
  "fireworks_base_url",
  "fireworks_model",
]);

export interface TirionApiFallbackResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  durationMs?: number | undefined;
  status?: TirionRunStatus | undefined;
}

export type TirionApiFallback = (input: {
  prompt: string;
  repoPath: string;
}) => Promise<TirionApiFallbackResult>;

interface TirionExecaResult {
  code?: string | undefined;
  exitCode?: number | undefined;
  timedOut: boolean;
  stdout: string;
  stderr: string;
  shortMessage?: string | undefined;
}

export interface TirionWorkerOptions {
  repoPath: string;
  prompt: string;
  binary?: string | undefined;
  argsPrefix?: readonly string[] | undefined;
  timeoutMs?: number | undefined;
  env?: NodeJS.ProcessEnv | undefined;
  workerMode?: WorkerMode | undefined;
  apiFallback?: TirionApiFallback | undefined;
}

export interface TirionPromptInput {
  issue: IssueItem;
  repoPath: string;
  memoryLessons?: readonly MemoryLesson[] | undefined;
  priorFailure?: string | undefined;
  maxFilesChanged?: number | undefined;
  maxLinesChanged?: number | undefined;
}

function isWorkerEnvKey(key: string): boolean {
  const normalized = key.toLowerCase();
  return (
    WORKER_ENV_KEYS.has(normalized) ||
    normalized.startsWith("tirion_")
  );
}

export function buildWorkerEnv(
  overrides: NodeJS.ProcessEnv = {},
  baseEnv: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};

  for (const [key, value] of Object.entries(baseEnv)) {
    if (value !== undefined && isWorkerEnvKey(key)) {
      env[key] = value;
    }
  }

  for (const [key, value] of Object.entries(overrides)) {
    if (value !== undefined) {
      env[key] = value;
    }
  }

  return env;
}

function resolveWithinRepo(repoPath: string, relativePath: string): string | null {
  if (!isSafeRelativePath(relativePath)) {
    return null;
  }

  const absoluteRepo = resolve(repoPath);
  const absoluteTarget = resolve(join(absoluteRepo, relativePath));
  const repoPrefix = absoluteRepo.endsWith(sep)
    ? absoluteRepo
    : `${absoluteRepo}${sep}`;

  if (
    absoluteTarget !== absoluteRepo &&
    !absoluteTarget.startsWith(repoPrefix)
  ) {
    return null;
  }

  return absoluteTarget;
}

function readFileExcerpt(
  repoPath: string,
  filePath: string,
  maxLines = 160,
): string {
  const absolutePath = resolveWithinRepo(repoPath, filePath);

  if (absolutePath === null || !existsSync(absolutePath)) {
    return "_File not found or not safely readable._";
  }

  const content = readFileSync(absolutePath, "utf8");
  return redactSecrets(
    content
      .split(/\r?\n/)
      .slice(0, maxLines)
      .join("\n"),
  );
}

export function buildTirionPrompt(input: TirionPromptInput): string {
  const maxFilesChanged = input.maxFilesChanged ?? 2;
  const maxLinesChanged = input.maxLinesChanged ?? 60;
  const branch = getAttemptBranchName(input.issue.id);
  const lessons =
    input.memoryLessons === undefined || input.memoryLessons.length === 0
      ? "_No prior lessons for this issue._"
      : input.memoryLessons
          .map((lesson) => `- ${redactSecrets(lesson.lesson)}`)
          .join("\n");
  const priorFailure =
    input.priorFailure === undefined || input.priorFailure.trim().length === 0
      ? "_None._"
      : redactSecrets(input.priorFailure.trim());

  return [
    "SIDECAR STRUCTURED ISSUE",
    `id: ${input.issue.id}`,
    `source: ${input.issue.source ?? "local"}`,
    `category: ${input.issue.category}`,
    `rule: ${input.issue.ruleId}`,
    `file: ${input.issue.filePath}`,
    `line: ${input.issue.line}`,
    `message: ${redactSecrets(input.issue.message)}`,
    ...(input.issue.sonarKey === undefined
      ? []
      : [`sonar_key: ${input.issue.sonarKey}`]),
    ...(input.issue.severity === undefined
      ? []
      : [`severity: ${input.issue.severity}`]),
    "",
    "CONSTRAINTS",
    `- Work only on isolated branch ${branch}; do not commit, push, or switch branches.`,
    `- Fix only this issue with a minimal diff (max ${maxFilesChanged} files, max ${maxLinesChanged} changed lines).`,
    "- Never edit protected paths such as package.json, lockfiles, .env*, or CI workflow files.",
    "- Never add @ts-ignore, @ts-expect-error, @ts-nocheck, as any, empty catch blocks, skipped/focused/todo tests, or suppression comments.",
    "- Never add TODO/FIXME placeholders or mock/placeholder returns.",
    "- Preserve existing line endings (CRLF or LF) and UTF-8 encoding.",
    "- Keep existing behavior and public interfaces unless the issue requires a fix.",
    "",
    "PRIOR LESSONS",
    lessons,
    "",
    "PRIOR FAILURE EVIDENCE",
    priorFailure,
    "",
    `RELEVANT FILE CONTEXT (${input.issue.filePath})`,
    readFileExcerpt(input.repoPath, input.issue.filePath),
    "",
    "Return only after the fix is present in the working tree.",
  ].join("\n");
}

function redactOptional(value: string | undefined): string | undefined {
  return value === undefined ? undefined : redactSecrets(value);
}

function statusFromResult(
  exitCode: number | null,
  timedOut: boolean,
): TirionRunStatus {
  if (timedOut) {
    return "timed_out";
  }

  if (exitCode === 0) {
    return "succeeded";
  }

  if (exitCode === null) {
    return "unavailable";
  }

  return "failed";
}

function commandCandidates(binary: string, argsPrefix: readonly string[]): string[] {
  if (
    process.platform !== "win32" ||
    argsPrefix.length > 0 ||
    extname(binary).length > 0
  ) {
    return [binary];
  }

  return [binary, `${binary}.cmd`];
}

async function runApiFallback(
  options: TirionWorkerOptions,
): Promise<TirionRunResult> {
  const startedAt = Date.now();
  const binary = options.binary ?? process.env.TIRION_BIN ?? DEFAULT_TIRION_BIN;
  const promptPreview = redactSecrets(options.prompt).slice(0, 500);

  if (options.apiFallback === undefined) {
    return {
      workerMode: "api",
      status: "unavailable",
      command: binary,
      exitCode: null,
      durationMs: 0,
      timedOut: false,
      stdout: "",
      stderr: "",
      promptPreview,
      error:
        "API worker fallback was requested but no API worker is configured",
    };
  }

  try {
    const result = await options.apiFallback({
      prompt: options.prompt,
      repoPath: options.repoPath,
    });
    const exitCode = result.exitCode;
    const status = result.status ?? statusFromResult(exitCode, false);

    return {
      workerMode: "api",
      status,
      command: binary,
      exitCode,
      durationMs: result.durationMs ?? Date.now() - startedAt,
      timedOut: false,
      stdout: redactSecrets(result.stdout),
      stderr: redactSecrets(result.stderr),
      promptPreview,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      workerMode: "api",
      status: "error",
      command: binary,
      exitCode: null,
      durationMs: Date.now() - startedAt,
      timedOut: false,
      stdout: "",
      stderr: redactSecrets(message),
      promptPreview,
      error: redactSecrets(message),
    };
  }
}

export async function runTirionWorker(
  options: TirionWorkerOptions,
): Promise<TirionRunResult> {
  // Cookbook 52 pattern: run a coding CLI as a bounded worker with a scrubbed
  // environment, captured output, and a hard timeout instead of inheriting all
  // parent secrets.
  const workerMode = options.workerMode ?? "tirion";

  if (workerMode === "api") {
    return runApiFallback(options);
  }

  const startedAt = Date.now();
  const binary = options.binary ?? process.env.TIRION_BIN ?? DEFAULT_TIRION_BIN;
  const argsPrefix = options.argsPrefix ?? [];
  const timeoutMs =
    options.timeoutMs ??
    envPositiveInteger(
      "TIRION_TIMEOUT_MS",
      envPositiveInteger(
        "SIDECAR_COMMAND_TIMEOUT_MS",
        DEFAULT_TIRION_TIMEOUT_MS,
      ),
    );
  const promptPreview = redactSecrets(options.prompt).slice(0, 500);
  const args = [...argsPrefix, "--prompt", options.prompt];
  const env = buildWorkerEnv(options.env);
  const candidates = commandCandidates(binary, argsPrefix);
  let result: TirionExecaResult | undefined;

  for (const candidate of candidates) {
    try {
      const execResult = await execa(candidate, args, {
        cwd: options.repoPath,
        reject: false,
        timeout: timeoutMs,
        forceKillAfterDelay: 1000,
        extendEnv: false,
        env,
        windowsHide: true,
        encoding: "utf8",
      });
      const codeValue = (execResult as { code?: unknown }).code;
      const shortMessageValue = (
        execResult as { shortMessage?: unknown }
      ).shortMessage;
      const stdoutValue = execResult.stdout as unknown;
      const stderrValue = execResult.stderr as unknown;
      result = {
        ...(typeof codeValue === "string" ? { code: codeValue } : {}),
        ...(typeof execResult.exitCode === "number"
          ? { exitCode: execResult.exitCode }
          : {}),
        timedOut: execResult.timedOut,
        stdout: typeof stdoutValue === "string" ? stdoutValue : String(stdoutValue ?? ""),
        stderr: typeof stderrValue === "string" ? stderrValue : String(stderrValue ?? ""),
        ...(typeof shortMessageValue === "string"
          ? { shortMessage: shortMessageValue }
          : {}),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        workerMode: "tirion",
        status: "error",
        command: binary,
        exitCode: null,
        durationMs: Date.now() - startedAt,
        timedOut: false,
        stdout: "",
        stderr: redactSecrets(message),
        promptPreview,
        error: redactSecrets(message),
      };
    }

    if (result.code !== "ENOENT") {
      break;
    }
  }

  const durationMs = Date.now() - startedAt;

  if (result === undefined) {
    return {
      workerMode: "tirion",
      status: "unavailable",
      command: binary,
      exitCode: null,
      durationMs,
      timedOut: false,
      stdout: "",
      stderr: "",
      promptPreview,
      error: `Tirion binary not found: ${binary}`,
    };
  }

  if (result.code === "ENOENT") {
    return {
      workerMode: "tirion",
      status: "unavailable",
      command: binary,
      exitCode: null,
      durationMs,
      timedOut: false,
      stdout: "",
      stderr: "",
      promptPreview,
      error: `Tirion binary not found: ${binary}`,
    };
  }

  const exitCode = result.exitCode ?? null;
  const status = statusFromResult(exitCode, result.timedOut);
  const stdout = redactSecrets(result.stdout ?? "");
  const stderr = redactSecrets(result.stderr ?? "");
  const error =
    status === "succeeded"
      ? undefined
      : redactOptional(
          result.timedOut
            ? `Tirion timed out after ${timeoutMs}ms`
            : result.shortMessage ??
                `Tirion exited with code ${exitCode ?? "null"}`,
        );

  return {
    workerMode: "tirion",
    status,
    command: binary,
    exitCode,
    durationMs,
    timedOut: result.timedOut,
    stdout,
    stderr,
    promptPreview,
    ...(error === undefined ? {} : { error }),
  };
}
