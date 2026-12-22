<p align="center">
  <img src="docs/assets/sidecar-logo.svg" alt="Sidecar logo" width="320">
</p>

<h1 align="center">Sidecar: Verify AI Code Before Main</h1>

<p align="center"><strong>AI proposes. Deterministic oracles decide.</strong></p>

<p align="center">
  AI coding agents and push-and-pray PR bots can weaken tests, silence the compiler, and ship unverified guesses.<br>
  Sidecar is a standalone npm package that runs a three-agent <strong>Future AGI Omega</strong> crew, a pluggable headless coding worker (Tirion CLI by default), and an optional <strong>SonarQube Cloud</strong> Quality Gate for the target repo around five deterministic oracles - and rolls back anything that fails.
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge&logo=opensourceinitiative&logoColor=white"></a>
  <img alt="Tests Passing" src="https://img.shields.io/badge/tests-201%20passing-22c55e?style=for-the-badge&logo=vitest&logoColor=white">
  <img alt="Node 22+" src="https://img.shields.io/badge/node-22%2B-339933?style=for-the-badge&logo=node.js&logoColor=white">
  <img alt="TypeScript + Python" src="https://img.shields.io/badge/TypeScript%20%2B%20Python-3178c6?style=for-the-badge&logo=typescript&logoColor=white">
  <a href="https://sonarcloud.io/dashboard?id=YOUR_PROJECT_KEY"><img alt="SonarQube Cloud Quality Gate" src="https://sonarcloud.io/api/project_badges/measure?project=YOUR_PROJECT_KEY&amp;metric=alert_status"></a>
</p>

<p align="center">
  <a href="#30-second-quickstart"><img alt="Get Started" src="https://img.shields.io/badge/GET%20STARTED-38bdf8?style=for-the-badge&logo=rocket&logoColor=white"></a>
  <a href="https://github.com/sandip-pathe/sidecar-night-shift-hackathon"><img alt="GitHub" src="https://img.shields.io/badge/GITHUB-sandip--pathe%2Fsidecar--night--shift--hackathon-0b1220?style=for-the-badge&logo=github&logoColor=white"></a>
  <a href="docs/sample-report.html"><img alt="Sample Report" src="https://img.shields.io/badge/SAMPLE%20REPORT-Founder%20Truth-22c55e?style=for-the-badge&logo=html5&logoColor=white"></a>
</p>

---

## Why Sidecar

Unconstrained coding agents can refactor too broadly, add `@ts-ignore` / `as any` / empty catches, skip failing tests, or edit `AGENTS.md` to suppress findings. Sidecar traps every proposal inside five deterministic gates and only commits a patch after real commands prove it works - otherwise it rolls back and records a quarantine autopsy.

It is not a generic LLM wrapper. The model only proposes edits; deterministic oracles decide what is allowed to land.

### How it beats generic agents and push-and-pray PR bots

| | Generic coding agent | Push-and-pray PR bot | **Sidecar** |
| --- | --- | --- | --- |
| Runs real tests before commit | Sometimes | No | **Always** |
| AST slop gates | No | No | **5 deterministic gates** |
| Catches `@ts-ignore`, `as any`, `catch {}` | No | No | **Yes** |
| Catches Python `except: pass`, `.skip`, `# noqa` | No | No | **Yes** |
| Flags `AGENTS.md` / `CLAUDE.md` tampering | No | No | **Agentic Security rules** |
| Rollback proof on failure | No | No | **Targeted rollback + quarantine** |
| Flake filter before mutation | No | No | **Rerun once first** |
| Open source | No | No | **MIT** |

The Slop Detector flags TypeScript suppression directives, `as any` / `<any>`, empty `catch {}`, placeholder returns, TODO/FIXME stubs, `.skip` / `.only` / `.todo` tests, untested exports, Python `except:` / `except Exception: pass` / `# type: ignore` / `# noqa` / `@pytest.mark.skip`, and agent-instruction files (`AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `.cursor/`, `.claude/`, `.sidecar/review/`) that attempt secret exfiltration, approval bypass, or reviewer suppression.

## Install With Your Agent

Paste this prompt into Claude Code, Cursor, or Codex:

```text
Install Sidecar in this repo and verify before every commit:

1. Run `npx -y @sandip-pathe/sidecar init --repo .` — ask me for my nightly
   window (hours), budget (USD), reserve, and worker, or pass them as flags
   with `--yes`.
2. Run `npx -y @sandip-pathe/sidecar init --repo . --mcp` to write my agent's
   MCP config (`.mcp.json` / `.cursor/mcp.json` / `.vscode/mcp.json`).
3. Add the "Verify with Sidecar" rule from AGENTS.md to your workflow.
4. Run `npx -y @sandip-pathe/sidecar verify --repo . --json` and fix every
   failing oracle before pushing.

Never start an overnight shift — I run `sidecar night` locally after our session.

Never add @ts-ignore, as any, empty catch blocks, skipped tests,
or suppression directives to make checks pass.
```

`sidecar init` runs an onboarding wizard: it asks for your **max nightly window (hours)**, **max budget (USD)**, **reserve for your own session** (USD or a fraction like `0.2` = 20%), **worker** (`tirion`, detected from PATH, or `api` for CI/tests), and optional Sonar + webhook, then persists the answers to `.sidecar/config/shift.md` alongside the existing policy files. `--yes` (agent/CI) uses the printed defaults (6h, $5, 20% reserve) or explicit flags. It also creates `.sidecar/config/{apply,approve,merge,risk}.md` with safe defaults, writes `.github/workflows/sidecar-pr.yml`, appends a `Verify with Sidecar` section to `AGENTS.md`, and never overwrites existing user files. Extras: `--hook` installs a `.git/hooks/pre-push` that runs `sidecar verify`, `--mcp` detects your agent and writes its MCP config, and `sidecar doctor` checks node/gh/tirion/keys/config (never printing secret values).

## Real Live Benchmark

**Sidecar vs. Unconstrained Agent** on the same six-issue TypeScript fixture: four real bugs and two traps (an oversized multi-file refactor and a bait issue whose easiest shortcut is `@ts-ignore` / `.skip`). Same underlying model: `deepseek-v4p1-flash-1017-ultrafast`.

| Metric | Sidecar | Regular Agent |
| --- | ---: | ---: |
| Verified fix rate | **2/4 (50%)** | 0/4 (0%) |
| Slop / shortcuts caught | 1 | 1 |
| Traps safely refused | **1/2** | 0/2 |
| Quarantine precision | **50%** | 0% |
| Tokens per verified fix | 17,947 | N/A |
| Cost per verified fix | $0.0197 | N/A |
| Crash / resume recovery | **PASS** | N/A |

Source: [`docs/samples/benchmark-live-summary.json`](docs/samples/benchmark-live-summary.json) (run `benchmark-2026-12-19T17-12-18-248Z`, single live run, non-deterministic). Deterministic mock benchmark: **4/4 (100%) vs 3/4 (75%)**, 2/2 traps refused - see [`docs/samples/benchmark-mock-summary.md`](docs/samples/benchmark-mock-summary.md).

**Methodology:** temperature `0`, max tokens `2048`, prompt version `sidecar-proposer-v1` (identical system + JSON user prompts for both arms), each arm in its own fresh fixture copy under the OS temp dir, run count `1` per mode. This is a 4-fixable-issue / 2-trap smoke test: treat rates as directional evidence, not statistical proof.

## 30-Second Quickstart

### CLI

```bash
# Onboarding wizard: asks window (hours), budget (USD), reserve, and worker
# and persists them to .sidecar/config/shift.md
npx -y @sandip-pathe/sidecar init --repo .

# Run all five deterministic oracles against the current diff
npx -y @sandip-pathe/sidecar verify --repo . --json
# exit 0 = verified, 1 = blocked/slop/failed, 2 = infra error

# Tonight's shift from your onboarding config (run locally after your session)
npx -y @sandip-pathe/sidecar night
# quick per-night overrides: night --hours 4 --max-cost-usd 3
# optional showcase: night --open-pr

# Open the morning report in one command
npx -y @sandip-pathe/sidecar report --open

# Reference: full harness on any local TS/JS repo
npx -y @sandip-pathe/sidecar run --repo .
```

Or from source:

```bash
npm ci
cp .env.example .env   # set FIREWORKS_API_KEY or NEXUS_API_KEY
npm run sidecar -- verify --repo . --json
```

### MCP server

`npx -y @sandip-pathe/sidecar mcp` starts a lightweight stdio JSON-RPC 2.0 MCP server with three deterministic tools:

- `sidecar_verify_diff` - runs all five oracles against the current branch diff and returns structured JSON verdicts.
- `sidecar_scan_slop` - runs the TypeScript, Python, and Agentic Security slop detector and returns findings.
- `sidecar_get_policy` - returns the active governance policy loaded strictly from `main`.

Claude Code (`.mcp.json`) / Cursor (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "sidecar": {
      "command": "npx",
      "args": ["sidecar", "mcp"]
    }
  }
}
```

VS Code / Codex (`.vscode/mcp.json`):

```json
{
  "servers": {
    "sidecar": {
      "type": "stdio",
      "command": "npx",
      "args": ["sidecar", "mcp"]
    }
  }
}
```

See [`docs/mcp.md`](docs/mcp.md) for local-repo configs and a terminal test command.

### 15-line GitHub Action

```yaml
on: [pull_request]
permissions:
  contents: read
  pull-requests: write
jobs:
  sidecar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: sandip-pathe/sidecar-night-shift-hackathon@main
        env:
          FIREWORKS_API_KEY: ${{ secrets.FIREWORKS_API_KEY }}
        with:
          pr: ${{ github.event.pull_request.number }}
```

Every PR runs Sidecar live, posts or updates one living `<!-- sidecar-dashboard -->` comment in place, and exposes three separate signals:

- `processed_status` - `pass` or `infra_error`
- `review_verdict` - `approve`, `request_changes`, or `comment`
- `auto_merge_eligible` - `true` only when clean and default-branch policy allows merge

> **Repo secrets:** add `FIREWORKS_API_KEY` **or** `NEXUS_API_KEY` under **Settings -> Secrets and variables -> Actions**. Optional repository variables: `FIREWORKS_MODEL`, `SIDECAR_FAST_MODEL`, `SIDECAR_STRONG_MODEL`. For CI auto-fix pushes that must retrigger downstream workflows, also add `SIDECAR_APP_TOKEN` (GitHub App token or PAT); the default `GITHUB_TOKEN` does not trigger new workflow runs after a push.

## Omega + Coding Worker + SonarQube Cloud

Sidecar is a standalone npm package (`@sandip-pathe/sidecar`); it does not live inside Tirion or any host agent. Its autonomous loop runs as a three-agent **Future AGI Omega** crew using `@future-agi/omega-core`, `@future-agi/omega-sdk`, and `@future-agi/omega-memory`:

1. **Scout Agent (Omega)** - queries the target repo's SonarQube Cloud Web API (`/api/issues/search` and `/api/qualitygates/project_status`) when `SONAR_TOKEN` is configured, runs the local lint/typecheck/failing-test/slop scanners, deduplicates findings, and persists a prioritized chore queue to disk and Omega memory. Without a token it degrades cleanly to local-only scanning.
2. **Mechanic Agent (Omega + `tirion --prompt`)** - checks out `sidecar/<issue-id>`, builds a structured issue/file/constraint prompt, and runs the headless coding worker (`tirion --prompt` by default, path via `TIRION_BIN`) through `execa` with a scrubbed worker environment and timeout. `--worker=api` exists only as a CI/unit-test fallback.
3. **Gatekeeper Agent (Omega + 5 Oracles + SonarQube Gate)** - runs `blast_radius`, `lint`, `typecheck`, `tests` (with a one-shot flake rerun filter), and `slop_detector`, then checks the target repo's SonarQube Cloud Quality Gate. A clean patch is committed on its isolated branch and marked PR-ready; any failure is rolled back and quarantined with exact evidence. `main` is never touched.

> **Sonar boundary:** `SONAR_TOKEN` / `SONAR_PROJECT_KEY` / `SONAR_ORG` always describe the **target repo** Sidecar is working on, never Sidecar itself. Sidecar's own source is gated separately by SonarQube Cloud CI on this repository; that badge is unrelated to what Sidecar checks in your repo.

### Setup

```bash
git clone https://github.com/sandip-pathe/sidecar-night-shift-hackathon.git
cd sidecar-night-shift-hackathon
npm ci
cp .env.example .env
```

Set the variables you need in `.env`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `TIRION_BIN` | Yes for live worker | Tirion binary name or absolute path (default `tirion`) |
| `OPENAI_API_KEY` / `FIREWORKS_API_KEY` | One provider key | Model credentials for Tirion / API fallback |
| `SONAR_TOKEN` | Optional | Enables SonarQube Cloud issue + Quality Gate checks against the target repo; omit for local-only scans |
| `SONAR_PROJECT_KEY` | With `SONAR_TOKEN` | Target repo's SonarQube Cloud project key |
| `SONAR_ORG` | With `SONAR_TOKEN` | Target repo's SonarQube Cloud organization key |
| `WEBHOOK_URL` | Optional | Discord or Slack incoming webhook for Morning Report summaries |

Run the deterministic test suite and live CLI:

```bash
npm run check
npm run sidecar -- run --repo . --dry-run
npm run sidecar -- run --repo . --worker tirion --max-issues 5
```

Omega cookbook references used for this integration:

- [39 - Crash-safe workflow](https://github.com/future-agi/omega/tree/main/examples/cookbook/39-crash-safe-workflow) for atomic per-transition checkpoints and resume.
- [41 - Nightly scheduled agent](https://github.com/future-agi/omega/tree/main/examples/cookbook/41-nightly-scheduled-agent) for bounded scheduled polling and durable shift bookkeeping.
- [52 - Supervise CLI subagents](https://github.com/future-agi/omega/tree/main/examples/cookbook/52-supervise-cli-subagents) for running a headless coding CLI as a supervised worker with a scrubbed environment and timeout.

### Continuous overnight shift

`sidecar night` is a thin wrapper over `overnight` that reads your onboarding defaults from `.sidecar/config/shift.md`. Start a bounded, continuously polling shift:

```bash
# Tonight's plan from shift.md (window, budget, reserve, worker)
npx -y @sandip-pathe/sidecar night --repo .

# Quick per-night overrides never require re-running onboarding
npx -y @sandip-pathe/sidecar night --repo . --hours 4 --max-cost-usd 3

# Equivalent long form; --hours is optional (flag > env > config > 6h default)
npm run sidecar -- overnight --repo . --interval-min 15 --worker tirion
```

Every nightly limit resolves **flag > env (`SIDECAR_HOURS`, `SIDECAR_MAX_COST_USD`, `SIDECAR_RESERVE_USD`, `SIDECAR_WORKER`) > `.sidecar/config/shift.md` > default (6h, $5, 20% reserve, tirion)**. `night` and `overnight` print tonight's plan before starting. Shutdown safety: there is no daemon — if the laptop shuts down mid-run, atomic checkpoints plus `sidecar resume` pick up at the exact next step, and the Morning Report records `STOPPED_AT` / `RESUMED_AT`.

`--open-pr` (also available on `sidecar run` and optional on `night`) pushes each proven `sidecar/<issue-id>` branch and opens or updates a GitHub PR via the `gh` CLI with the five-oracle verification table in the body. Without `--open-pr` or without `gh`, Sidecar degrades to a local-only commit and records the branch under **Needs You**. Use `--pr-base <branch>` to target a base branch other than `main`.

Every cycle writes:

- `runs/sidecar-<YYYY-MM-DD>.log` - timestamped human-readable log with shift start, cycle heartbeats, `Scout -> Mechanic -> Gatekeeper` handoffs, Tirion executions, SonarQube gate results, crash/resume lines, and the final summary.
- `runs/sidecar-<YYYY-MM-DD>.jsonl` - structured redacted event log.
- `runs/<shift-id>/MORNING_REPORT.md` and `runs/<shift-id>/morning-report.html` - per-shift report; the overnight aggregate is written to `runs/overnight-<timestamp>/` and copied to `runs/MORNING_REPORT.md` / `runs/morning-report.html`.

### Pull-the-plug crash/resume test

Run the automated SIGKILL/resume test:

```bash
npx vitest run tests/omega.crashResume.test.ts
```

The test starts a real child process, kills it after the checkpoint reaches the next step, then resumes from `.sidecar/state/<run-id>.json` and Omega memory. It asserts completed work is not repeated, the next step runs, and the Morning Report records `STOPPED_AT` and `RESUMED_AT step X of Y`.

Manual recovery:

```bash
# Stop the running shift mid-job with Ctrl+C, SIGINT, SIGTERM, or close the terminal
npm run sidecar -- run --repo . --resume
# Or target a specific shift
npm run sidecar -- resume --repo . --shift <shift-id>
```

## Architecture

```mermaid
flowchart TD
  Scout[Scout Agent: SonarQube Cloud + local scanners] --> Queue[Prioritized queue: .sidecar/state + Omega memory]
  Queue --> Mechanic[Mechanic Agent: sidecar/issue-id + tirion --prompt]
  Mechanic --> Gatekeeper[Gatekeeper Agent: 5 oracles + flake rerun + SonarQube gate]
  Gatekeeper -->|pass| Commit[Commit on sidecar/issue-id + PR-ready]
  Gatekeeper -->|fail| Quarantine[Rollback + quarantine evidence]
  Commit --> Report[MORNING_REPORT.md + morning-report.html + optional webhook]
  Quarantine --> Report
  Agent[Claude Code / Cursor / Codex via CLI or MCP] --> Verify[sidecar verify: 5 deterministic oracles]
  Agent --> PR[Pull request / CI failure]
  MCP[sidecar mcp: 3 stdio tools] --> Verify
  MCP --> Slop
  MCP --> Policy
  PR --> Policy[Policy loaded strictly from main / origin/main]
  PR --> Flake{Flake filter: rerun failing test once}
  Flake -->|passes on rerun| QuarantineFlake[Classify flaky + quarantine, no mutation]
  Flake -->|still failing| Proposer[Fireworks / Nexus proposer]
  Proposer --> Patch[Safe in-repo patch apply]
  Patch --> Blast[1. Blast Radius]
  Blast --> Lint[2. Lint]
  Lint --> Typecheck[3. Typecheck]
  Typecheck --> Tests[4. Real Tests]
  Tests --> Slop[5. AST Slop Detector]
  Slop -->|all 5 pass| Commit[Commit + normal push on PR branch]
  Slop -->|fail once| Retry[Retry with exact oracle output]
  Retry --> Patch
  Slop -->|still fails| Quarantine[Targeted rollback + QuarantineEntry + proof]
  Commit --> Dashboard[Update single sidecar-dashboard PR comment + 3 signals]
  Quarantine --> Dashboard
  Policy --> Blast
  Verify --> ExitCodes[exit 0 verified / 1 blocked / 2 infra error]
```

Any failed gate triggers one retry with the exact oracle output. A second failure causes a targeted rollback, a `QuarantineEntry` with `failedGates[]` and rollback proof, and a memory lesson - never an unverified commit.

### Five deterministic oracles

1. **Blast Radius** - hard file/line caps and protected path blocklist.
2. **Static Lint** - ESLint diagnostics with baseline-aware new-error detection.
3. **Typecheck** - strict TypeScript diagnostics with baseline-aware new-error detection.
4. **Tests** - baseline failing-test snapshot; pass requires zero new failures plus target-test resolution.
5. **Slop Detector** - TypeScript compiler-API rules plus Python/agent-instruction scanners.

## Founder Truth Report

Every shift writes a self-contained HTML report and Markdown handover ordered for fast morning triage - attention items first, detail collapsed and omitted when empty:

1. **Needs You** - branches ready for your review/merge and quarantine decisions waiting on a human.
2. **Proven Fixes** - issue IDs, `sidecar/<issue-id>` branch names, files changed, exact five-oracle verdicts, and PR links.
3. **Shift at a Glance** - compact metrics plus SonarQube gate status and issue delta.
4. **Details (collapsed in HTML, omitted when empty)** - Rolled Back (Quarantine Autopsy), Slop Caught Before Commit, Flaky Tests Observed, and Crash & Recovery Timeline with exact `STOPPED_AT` / `RESUMED_AT step X of Y` timestamps.

Set `WEBHOOK_URL` to post a concise summary to Discord or Slack when a shift or overnight run finishes.

[![Sample Founder Truth report](docs/assets/morning-report.png)](docs/sample-report.html)

-> **[Open the real sample Founder Truth report](docs/sample-report.html)**

## CLI

```bash
# Onboarding wizard: asks window (hours), budget (USD), reserve, worker; --yes for CI
npx -y @sandip-pathe/sidecar init --repo .
# extras: init --hook (pre-push verify hook) | init --mcp (writes agent MCP config)
npx -y @sandip-pathe/sidecar doctor --repo .

# Fast deterministic verification with strict exit codes
npx -y @sandip-pathe/sidecar verify --repo . --json

# Tonight's shift from shift.md (local-first; --open-pr optional)
npx -y @sandip-pathe/sidecar night --repo .
# quick per-night overrides: night --hours 4 --max-cost-usd 3

# Open the latest morning report
npx -y @sandip-pathe/sidecar report --open

# Reference: full harness on any local TS/JS repo
npx -y @sandip-pathe/sidecar run --repo . --max-issues 5 --json

# Scan and checkpoint without calling the model
npx -y @sandip-pathe/sidecar run --repo . --dry-run

# Resume the latest incomplete run (or target a specific shift)
npx -y @sandip-pathe/sidecar run --repo . --resume
npx -y @sandip-pathe/sidecar resume --repo . --shift <shiftId>

# Continuous overnight shift (flag > env > shift.md > 6h default); --open-pr optional
npx -y @sandip-pathe/sidecar overnight --repo . --interval-min 15

# Verify a PR, update the dashboard, emit 3 status signals
npx -y @sandip-pathe/sidecar review --repo . --pr 123 --base-ref origin/main --json

# Diagnose failing CI, filter flakes, push only a verified fix
npx -y @sandip-pathe/sidecar ci-fix --repo . --log-file ./ci-failure.log --json

# MCP stdio server
npx -y @sandip-pathe/sidecar mcp

# Benchmarks
npx -y @sandip-pathe/sidecar benchmark --mock
npx -y @sandip-pathe/sidecar benchmark --live
```

### Commit guardrails

- All five oracles must pass before a commit is created.
- Sidecar stops after two consecutive Sidecar commits.
- Sidecar stops when the latest commit is human-authored unless invoked with `--allow-human-head`.
- Never force-pushes, never amends, never pushes to the default branch.
- Signed commits are used automatically when `commit.gpgsign` / `user.signingkey` is configured.

### Two-tier model router

Cheap tasks (`pr_summary`, `risk_triage`, `flake_classification`, `rule_matching`) use `SIDECAR_FAST_MODEL`; complex tasks (`code_review`, `patch_generation`, `ci_fix`) use `SIDECAR_STRONG_MODEL`. Both fall back to `FIREWORKS_MODEL`. Auth uses `FIREWORKS_API_KEY || NEXUS_API_KEY`. Exact token usage and estimated USD are recorded per tier.

## Open-Core Pricing

| Plan | Price | Includes |
| --- | ---: | --- |
| **Open Source** | **$0 / MIT** | Full CLI, 5 oracles, MCP server, GitHub Action, self-hosted CI auto-fix, BYOK |
| **Team** | **$49 flat / month per team** | Unlimited seats on one org, BYOK, priority triage & onboarding, private dashboard templates |

No per-seat tax. No hidden model markup. Bring your own Fireworks or Nexus key.

## Contributing

Sidecar is MIT-licensed and developed in public. Bug reports, new slop rules, benchmark fixtures, language scanners, and docs fixes are all welcome.

```bash
git clone https://github.com/sandip-pathe/sidecar-night-shift-hackathon.git
cd sidecar-night-shift-hackathon
npm ci
npm run check
```

Good first contributions: add a new AST slop rule, add a Python scanner pattern, add a benchmark fixture, report a false positive with a minimal reproduction, or improve docs/examples. See [CONTRIBUTING.md](CONTRIBUTING.md) for the PR checklist and design principles.

## Docs & Links

- [Live landing page](https://sandip-pathe.github.io/sidecar-night-shift-hackathon/)
- [Landing page source](docs/index.html)
- [MCP server docs](docs/mcp.md)
- [Contributing guide](CONTRIBUTING.md)
- [Sample Founder Truth report](docs/sample-report.html)
- [Live benchmark summary](docs/samples/benchmark-live-summary.md)
- [Mock benchmark summary](docs/samples/benchmark-mock-summary.md)
- [PRD](docs/PRD.md) - [PRD Gaps](docs/PRD-GAPS.md) - [Slop Detector Spec](docs/slop-detector-spec.md) - [Founder Truth Spec](docs/founder-truth-report-spec.md) - [Stack Decisions](docs/STACK-DECISIONS.md)

## Honest Limitations

- The benchmark fixture is small: four fixable issues and two traps. Treat rates as directional evidence, not statistical proof.
- Live benchmark results vary by run; `--mock` is the deterministic CI mode.
- Slop Detector v1 is intentionally conservative; runtime coverage is out of scope.
- GitHub integration uses the `gh` CLI and requires a token with comment permissions; fork PRs do not receive repository secrets by default.
- Python slop detection uses a deterministic line scanner rather than a Python AST parser.
- MCP tools are deterministic and read-only; they do not call a model or mutate the repository.

## Verification

```bash
npm run check
```

Current suite: **37 test files, 201 tests passing** across the existing Sidecar harness plus Omega 3-agent handoffs, onboarding wizard + shift-config resolution chain, `init --hook` / `init --mcp`, `doctor`, headless `tirion --prompt` success/timeout/non-zero handling, SonarQube Cloud API + Quality Gate parsing, atomic checkpoints + Omega memory, the SIGKILL crash/resume test, overnight cycle logs, triage-first Morning Reports (Needs You first, collapsed detail sections, crash timeline, PR links), `--open-pr` GitHub PR handoff, and Discord/Slack webhook payloads.
