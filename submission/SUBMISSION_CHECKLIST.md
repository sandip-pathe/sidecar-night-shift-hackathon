# Sidecar — Night Shift Submission Checklist

## Qualification requirements

- [ ] Public GitHub repo with an open-source license and README
- [ ] Repo started during the hackathon and built mainly with Tirion
- [ ] Agents run on Omega and work unattended for at least 6 consecutive hours during the hackathon
- [ ] Run log in `runs/` shows the unattended window and agent handoffs
- [ ] Pull-the-plug test recorded: stop mid-job, restart, resume from the last saved step without repeating finished work
- [ ] SonarQube Cloud project linked, with the quality gate **passing on `main`**
- [ ] Demo video is 3 minutes or less and shows Tirion building the project, the agents running, and the pull-the-plug test
- [ ] Feedback form submitted for Tirion and Omega
- [ ] Other AI coding tools used besides Tirion are listed in the README

## Sidecar-specific readiness

- [ ] `npm.cmd run check` passes
- [ ] `npm.cmd run sidecar -- doctor --repo .` has no failing items
- [ ] `npm.cmd run sidecar -- init --repo .` has created `.sidecar/config/`
- [ ] SonarQube Cloud project `sidecar-night-shift-hackathon` is analyzed by Automatic Analysis and the gate is **Passed** on `main`
- [ ] `.env` is gitignored and no secrets are committed
- [ ] `runs/sidecar-<date>.log`, `runs/sidecar-<date>.jsonl`, and `runs/README.md` are committed (note: `runs/*` is gitignored by default)
- [ ] Morning report committed or linked
- [ ] SonarQube gate shown in the demo and recorded in `SONAR_GATE` log events

## Final safety check

- [ ] No `.env` or secrets in git history or working tree
- [ ] No auto-merge or push to `main` from Sidecar
- [ ] Benchmark numbers in README match committed sample summaries
- [ ] Demo shows real terminal input and real outputs
- [ ] No faked logs or staged demo
