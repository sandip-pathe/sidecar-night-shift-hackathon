# Sidecar Demo Script — Night Shift Submission

**Target:** 2:45–2:55 human-narrated screen recording  
**Hard cap:** 3:00  
**Rule:** Real terminal input, real outputs, real Tirion footage. No AI voiceover, no staged demo, no faked logs.

## Required beats

- [ ] Tirion building Sidecar (show real Tirion work in the repo)
- [ ] The Omega crew at work: Scout → Mechanic → Gatekeeper
- [ ] SonarQube Cloud Quality Gate passing on `main`
- [ ] Pull-the-plug test: kill a run mid-Mechanic, restart with `--resume`, show `STOPPED_AT` / `RESUMED_AT`
- [ ] Morning report and 6-hour run log timestamps

## Assets

- Repo: `https://github.com/sandip-pathe/sidecar-night-shift-hackathon`
- SonarQube Cloud: `https://sonarcloud.io/project/overview?id=sandip-pathe_sidecar-night-shift-hackathon`
- Morning report: `runs/<shift-id>/morning-report.html`
- Run log: `runs/sidecar-<date>.log` and `runs/sidecar-<date>.jsonl`
- Demo video: upload and link in the submission form

## Timed outline

| Time | Shot | What must be on screen | Rubric purpose |
|---|---|---|---|
| 0:00–0:15 | Hook | Terminal at repo root, quick flash of `morning-report.html` | What it does + end artifact |
| 0:15–0:35 | Built with Tirion | Real Tirion session in the repo; `git log --oneline -5` | Built with Tirion |
| 0:35–1:15 | Agents at work | `sidecar night` plan + live log (`AGENT_HANDOFF`, `TIRION`, `SONAR_GATE`); SonarQube page showing **Quality Gate Passed** on `main` | Tirion + Sonar + Omega crew |
| 1:15–2:05 | Pull-the-plug test | `sidecar run --max-issues 2`; first issue commits; kill terminal during second; restart with `--resume`; show `STOPPED_AT` / `RESUMED_AT` and same run ID | Required pull-the-plug proof |
| 2:05–2:35 | Morning report + 6-hour proof | Report sections and first/last log timestamps >6h apart | Morning report + unattended run |
| 2:35–2:55 | Close | Repo, README, Sonar project, and 6-hour log links | Clear wrap-up |

## Full script

### 0:00–0:15 — Hook

**On screen:** terminal at the repo root, then a quick flash of the morning report.

**Say:**

> Hi, I'm Sandip. Coding agents can write code fast, but I don't trust them to grade their own homework. Sidecar is an overnight crew that fixes a repo while I sleep — and only commits what deterministic checks and SonarQube can prove. This is the morning report it leaves me.

### 0:15–0:35 — Built with Tirion

**On screen:** a real Tirion session working in the repo — your actual build footage if you have it; otherwise record Tirion making a small real change in a temp branch. Then show `git log --oneline -5`.

**Say:**

> I built Sidecar with Tirion. Here's Tirion working in the repo. Tirion is also the headless worker inside Sidecar: Mechanic calls `tirion --prompt` in a scrubbed environment with a hard timeout, then validates its reply before accepting a patch.

### 0:35–1:15 — Agents at work + SonarQube gate

**On screen:** run:

```powershell
npm.cmd run sidecar -- night --repo .
```

Show the printed plan and live events:

- `SHIFT_STARTED`
- `AGENT_HANDOFF Scout -> Mechanic`
- `TIRION issue=... worker=tirion`
- `SONAR_GATE ... passed=true`

Then cut to the SonarQube Cloud project page showing **Quality Gate Passed** on `main`. Briefly show a commit on a `sidecar/...` branch.

**Say:**

> Tonight's plan is bounded: six hours, a budget cap, and Tirion as the worker. Scout reads SonarQube Cloud issues and local scanners, then hands a prioritized queue to Mechanic. Mechanic checks out an isolated `sidecar/<issue>` branch and calls Tirion. Gatekeeper runs five deterministic oracles — blast radius, lint, typecheck, tests, and slop detector — then checks the SonarQube quality gate. Pass: commit on the branch. Fail: roll back and quarantine with the exact failing gate. `main` is never touched.

### 1:15–2:05 — Pull-the-plug test

**On screen:** one continuous take.

```powershell
npm.cmd run sidecar -- run --repo . --max-issues 2
```

Wait for issue 1 to finish and commit. Wait until issue 2 enters Mechanic / `TIRION issue=...` is running. Kill the terminal — close the window or press `Ctrl+C`.

Show the checkpoint file under `.sidecar/state/<runId>.json`.

Then start a new process:

```powershell
npm.cmd run sidecar -- run --repo . --resume
```

Show the log lines:

```powershell
Select-String -Path runs\sidecar-*.log -Pattern "STOPPED_AT|RESUMED_AT"
```

Point at the same run ID and show that issue 1 is not processed again.

**Say:**

> Here's the crash test. I start a two-issue run. The first issue finishes and commits. While the second is in Mechanic, I kill the terminal — no graceful shutdown. Now a new process starts with `--resume`. It reads the atomic checkpoint, logs `STOPPED_AT` and `RESUMED_AT`, and picks up at the interrupted step. The first issue is not repeated. That's the Omega checkpoint store keeping the run crash-safe.

### 2:05–2:35 — Morning report + 6-hour proof

**On screen:** open the report:

```powershell
npm.cmd run sidecar -- report --open
```

Show the report sections:

- **Needs You** — branches ready for review/merge, quarantine decisions
- **Proven Fixes** — branch, commit, and every oracle verdict
- **Shift at a Glance** — SonarQube gate status and issue delta
- **Details** — quarantine autopsy, slop caught, crash/recovery timeline

Then open `runs/sidecar-<date>.log` or the JSONL and highlight the first `SHIFT_STARTED` / `overnight_started` timestamp and the final `SHIFT_SUMMARY` / `overnight_stopped` timestamp, more than six hours apart.

**Say:**

> When the night ends, Sidecar writes a morning report. Needs You puts branches ready for review and quarantine decisions first. Proven Fixes shows the branch, commit, and every oracle verdict. Shift at a Glance shows the SonarQube gate and issue delta. Details keeps the honest quarantine autopsy and the crash timeline. The log in the repo shows the first timestamp and the final summary more than six hours apart.

### 2:35–2:55 — Close

**On screen:** repo/README, SonarQube project link, six-hour log link.

**Say:**

> Sidecar is local-first, MIT-licensed, and built on Omega. Tirion built it and fixes with it; Omega runs the crew and survives a crash; SonarQube is the independent gate on `main`. The repo, six-hour log, and morning report are linked below. Thanks for watching.

## Recording checklist

- [x] SonarQube Cloud Quality Gate is **Passed** on `main` before recording the final run
- [x] `npm.cmd run sidecar -- init --repo .` has been run and `doctor` has no `✘` items
- [x] `npm.cmd run sidecar -- run --repo . --dry-run` produces a non-empty queue
- [ ] 6-hour run uses `--hours 6.5` and enough budget that time, not cost, stops it
- [ ] `runs/sidecar-<date>.log`, `runs/sidecar-<date>.jsonl`, and `runs/README.md` are committed (note: `runs/*` is gitignored, so force-add or add an exception)
- [ ] Pull-the-plug test uses `sidecar run --resume` (not `sidecar night`, which starts a new cycle and does not resume a killed cycle)
- [ ] SonarQube gate page **and** the terminal `SONAR_GATE` line are both shown
- [ ] At least one honest quarantine is shown if one happened; do not edit it out
- [ ] Final video is under 3:00
- [x] Other AI coding tools used are listed in the README (hackathon rule)
