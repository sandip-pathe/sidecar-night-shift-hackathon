# Sidecar Report

**Repository:** `sandip-pathe/sidecar-night-shift-hackathon`
**Run ID:** `overnight-2026-12-23`
**Duration:** 3h 41m
**Started:** 2026-12-23T13:20:32.555Z
**Tokens:** 0 · **Cost:** $0.0000

21 issues were found and 13 were fixed ✅

## Needs Human Attention (0)

_Things Sidecar did not fix that need a human decision._

_Nothing is waiting on a human._

## Continue This With Agent

```text
Report: runs\partial-snapshot-cycle14\MORNING_REPORT.md
Run ID: overnight-2026-12-23
Repository: sandip-pathe/sidecar-night-shift-hackathon

21 issues were found and 13 were fixed ✅

Needs human attention (0):
1. None

help me fix these errors; ask me what you need from me.
```

## Proven Fixes

### Untested export at src/budget.ts:83 (remainingBudgetFraction)
- **Branch:** `sidecar/slop-src-budget-ts-83-untested-export-2c3a51205d`
- **Commit:** `e3d0cf28e9132958282bbc0574c82dad36a1af42`
- **Undo:** `sidecar undo --branch sidecar/slop-src-budget-ts-83-untested-export-2c3a51205d`
- **Diff stat:** 1 file(s), +51/-0
- **Files changed:** `tests/gapClosures.test.ts`
- **Latency:** 1m 5s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 51 lines) — Files changed: 1 (limit 2)
Lines changed: 51 (+51/-0, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6874[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 351[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 655[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 1006[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1190[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1603[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1099[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 592[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 376[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 8334[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 830[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 825[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 456[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 6221[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 13338[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 662
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Untested export at src/ciFixer.ts:415 (createCIFixContext)
- **Branch:** `sidecar/slop-src-cifixer-ts-415-untested-export-2c3e8f0347`
- **Commit:** `2b0c8cadce1a49e9609d537e062b47436ac9d44c`
- **Undo:** `sidecar undo --branch sidecar/slop-src-cifixer-ts-415-untested-export-2c3e8f0347`
- **Diff stat:** 1 file(s), +45/-0
- **Files changed:** `tests/ciFixer.test.ts`
- **Latency:** 40.2s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 45 lines) — Files changed: 1 (limit 2)
Lines changed: 45 (+45/-0, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6725[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 359[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 656[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 974[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1177[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1537[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1082[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 573[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 364[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 8072[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 837[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 810[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 427[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 5997[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 12739[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 6401
- **slop_detector:** PASS — No new slop findings (2 baseline finding(s) ignored)

### Untested export at src/compare.ts:5 (compareStrings)
- **Branch:** `sidecar/slop-src-compare-ts-5-untested-export-1e406e440c`
- **Commit:** `5c424f19fb3799c2edd3f87d92c5214553c54093`
- **Undo:** `sidecar undo --branch sidecar/slop-src-compare-ts-5-untested-export-1e406e440c`
- **Diff stat:** 1 file(s), +14/-0
- **Files changed:** `tests/compare.test.ts`
- **Latency:** 19.8s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 14 lines) — Files changed: 1 (limit 2)
Lines changed: 14 (+14/-0, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6659[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 360[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 643[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 963[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1153[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1572[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1063[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 534[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 368[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 7936[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 814[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 823[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 418[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 5880[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 12439[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 6341
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Untested export at src/cost.ts:8 (usdRateConfigured)
- **Branch:** `sidecar/slop-src-cost-ts-8-untested-export-ebfeff9f10`
- **Commit:** `8369b2b9ce2f2bd98025b2ebec7bd1ba10d59833`
- **Undo:** `sidecar undo --branch sidecar/slop-src-cost-ts-8-untested-export-ebfeff9f10`
- **Diff stat:** 1 file(s), +23/-1
- **Files changed:** `tests/gapClosures.test.ts`
- **Latency:** 19.6s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 24 lines) — Files changed: 1 (limit 2)
Lines changed: 24 (+23/-1, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6745[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 348[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 645[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 979[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1159[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1581[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1106[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 571[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 356[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 7689[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 807[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 822[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 423[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 5636[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 11949[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 5901
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Untested export at src/git.ts:19 (isSidecarRuntimePath)
- **Branch:** `sidecar/slop-src-git-ts-19-untested-export-812ac41cdd`
- **Commit:** `e02c9cab816126d6fdeb9ae10a4243e779ac724e`
- **Undo:** `sidecar undo --branch sidecar/slop-src-git-ts-19-untested-export-812ac41cdd`
- **Diff stat:** 1 file(s), +17/-0
- **Files changed:** `tests/git.test.ts`
- **Latency:** 1m 8s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 17 lines) — Files changed: 1 (limit 2)
Lines changed: 17 (+17/-0, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m10 tests[22m[2m)[22m[33m 6644[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(10)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 361[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 661[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 1017[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1172[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1440[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1040[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 549[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 401[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 7623[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 845[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 832[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 438[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 5507[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 12186[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 5
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Empty catch block at src/github/pr.ts:143
- **Branch:** `sidecar/slop-src-github-pr-ts-143-empty-catch-f3ef2f97cf`
- **Commit:** `38ddb21417b2521d174fec1e536261d7d25d084c`
- **Undo:** `sidecar undo --branch sidecar/slop-src-github-pr-ts-143-empty-catch-f3ef2f97cf`
- **Diff stat:** 1 file(s), +17/-13
- **Files changed:** `src/github/pr.ts`
- **Latency:** 17.7s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 30 lines) — Files changed: 1 (limit 2)
Lines changed: 30 (+17/-13, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6675[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 349[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 640[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 971[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1173[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1541[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1053[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 611[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 335[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 8136[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 816[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 802[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 434[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 6083[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 12937[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 6615
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Empty catch block at src/init.ts:277
- **Branch:** `sidecar/slop-src-init-ts-277-empty-catch-27f8e89480`
- **Commit:** `559c0577991ff1bb44702aceb3ea6a2868095437`
- **Undo:** `sidecar undo --branch sidecar/slop-src-init-ts-277-empty-catch-27f8e89480`
- **Diff stat:** 1 file(s), +5/-1
- **Files changed:** `src/init.ts`
- **Latency:** 34.2s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 6 lines) — Files changed: 1 (limit 2)
Lines changed: 6 (+5/-1, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6666[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 342[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 635[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 992[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1134[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1538[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1133[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 561[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 330[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 8151[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 806[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 813[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 426[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 6104[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 13045[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 6559
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Untested export at src/mcp.ts:127 (callMcpTool)
- **Branch:** `sidecar/slop-src-mcp-ts-127-untested-export-d3814fd69e`
- **Commit:** `4eb7eb10ec0f06a7b40057b36a3f78d526063988`
- **Undo:** `sidecar undo --branch sidecar/slop-src-mcp-ts-127-untested-export-d3814fd69e`
- **Diff stat:** 1 file(s), +30/-0
- **Files changed:** `tests/mcp.test.ts`
- **Latency:** 26.6s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 30 lines) — Files changed: 1 (limit 2)
Lines changed: 30 (+30/-0, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6643[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 349[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 645[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 960[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1170[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1508[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1108[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 533[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 368[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 7918[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 830[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 804[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 413[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 5871[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 12138[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 6063
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Untested export at src/omega/shiftSession.ts:36 (findResumableShiftSession)
- **Branch:** `sidecar/slop-src-omega-shiftsession-ts-36-untested-export-fec1c93e85`
- **Commit:** `733df5248e39b0dcfb49f2a31cb2d8d6f254f049`
- **Undo:** `sidecar undo --branch sidecar/slop-src-omega-shiftsession-ts-36-untested-export-fec1c93e85`
- **Diff stat:** 1 file(s), +58/-0
- **Files changed:** `tests/omega.shiftSession.test.ts`
- **Latency:** 1m 14s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 58 lines) — Files changed: 1 (limit 2)
Lines changed: 58 (+58/-0, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6862[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 354[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 647[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 985[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1192[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1560[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1159[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 566[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 397[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 7875[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 823[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 820[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 427[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 5804[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 12873[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 6202
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Untested export at src/oracles/blastRadius.ts:178 (runBlastRadiusOracle)
- **Branch:** `sidecar/slop-src-oracles-blastradius-ts-178-untested-export-4247749193`
- **Commit:** `372ede150ef6f7ed6f573d77c758a81cd4e5589b`
- **Undo:** `sidecar undo --branch sidecar/slop-src-oracles-blastradius-ts-178-untested-export-4247749193`
- **Diff stat:** 1 file(s), +55/-1
- **Files changed:** `tests/blastRadius.test.ts`
- **Latency:** 26.6s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 56 lines) — Files changed: 1 (limit 2)
Lines changed: 56 (+55/-1, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 7853[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 416[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 768[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 1175[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1381[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1815[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1296[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 600[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 399[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 9560[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 958[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 991[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 521[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 7088[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 14922[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 747
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Untested export at src/oracles/command.ts:43 (parseCommandLine)
- **Branch:** `sidecar/slop-src-oracles-command-ts-43-untested-export-86934fdebc`
- **Commit:** `d6cf74bb46c8674418dfc273c4db90019b8798b1`
- **Undo:** `sidecar undo --branch sidecar/slop-src-oracles-command-ts-43-untested-export-86934fdebc`
- **Diff stat:** 1 file(s), +58/-0
- **Files changed:** `tests/oraclesCommand.test.ts`
- **Latency:** 53.4s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 58 lines) — Files changed: 1 (limit 2)
Lines changed: 58 (+58/-0, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 7080[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 365[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 689[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 1026[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1195[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1631[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1208[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 584[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 380[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 8556[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 849[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 861[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 446[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 6399[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 13104[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 671
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Empty catch block at src/oracles/command.ts:188
- **Branch:** `sidecar/slop-src-oracles-command-ts-188-empty-catch-ddb62aa568`
- **Commit:** `7d35d55e6ed3ce0828002dd0d97a6d148be92377`
- **Undo:** `sidecar undo --branch sidecar/slop-src-oracles-command-ts-188-empty-catch-ddb62aa568`
- **Diff stat:** 2 file(s), +54/-2
- **Files changed:** `src/oracles/command.ts`, `tests/oraclesCommand.test.ts`
- **Latency:** 4m 25s

- **blast_radius:** PASS — Within blast-radius limits (2 files, 56 lines) — Files changed: 2 (limit 2)
Lines changed: 56 (+54/-2, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 8385[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 444[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 745[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 1162[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1379[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1970[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1377[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 766[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 539[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 10279[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 974[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 968[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 473[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 7863[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 15677[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 79
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

### Untested export at src/oracles/lint.ts:9 (runLintOracle)
- **Branch:** `sidecar/slop-src-oracles-lint-ts-9-untested-export-faec3fd2ce`
- **Commit:** `57ce3bd37626b75a10b8bb03e5413915a58fa32d`
- **Undo:** `sidecar undo --branch sidecar/slop-src-oracles-lint-ts-9-untested-export-faec3fd2ce`
- **Diff stat:** 1 file(s), +57/-0
- **Files changed:** `tests/lintOracle.test.ts`
- **Latency:** 2m 23s

- **blast_radius:** PASS — Within blast-radius limits (1 files, 57 lines) — Files changed: 1 (limit 2)
Lines changed: 57 (+57/-0, limit 60)
- **lint:** PASS — lint passed — > @sandip-pathe/sidecar@0.1.3 lint
> eslint .
- **typecheck:** PASS — typecheck passed — > @sandip-pathe/sidecar@0.1.3 typecheck
> tsc --noEmit
- **tests:** PASS — Tests passed — > @sandip-pathe/sidecar@0.1.3 test
> vitest run


[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mD:/s/chiku[39m

 [32m✓[39m tests/git.test.ts [2m([22m[2m9 tests[22m[2m)[22m[33m 6920[2mms[22m[39m
   [32m✓[39m git isolation and rollback [2m(9)[22m
     [33m[2m✓[22m[39m aborts on a dirty working tree by default[33m 358[2mms[22m[39m
     [33m[2m✓[22m[39m ignores Sidecar runtime artifacts when checking cleanliness[33m 653[2mms[22m[39m
     [33m[2m✓[22m[39m does not commit Sidecar runtime artifacts into a fix branch[33m 993[2mms[22m[39m
     [33m[2m✓[22m[39m keeps tracked runs files when committing a fix and switches back to main[33m 1189[2mms[22m[39m
     [33m[2m✓[22m[39m isolates on sidecar/<issue-id>, reports diff stats, and safely rolls back[33m 1566[2mms[22m[39m
     [33m[2m✓[22m[39m deletes only untracked files created by the attempt[33m 1209[2mms[22m[39m
     [33m[2m✓[22m[39m identifies Sidecar commits and enforces the two-commit cap[33m 576[2mms[22m[39m
     [33m[2m✓[22m[39m refuses to continue after a human commit unless explicitly allowed[33m 373[2mms[22m[39m
 [32m✓[39m tests/verify.test.ts [2m([22m[2m4 tests[22m[2m)[22m[33m 7899[2mms[22m[39m
   [32m✓[39m sidecar verify [2m(4)[22m
     [33m[2m✓[22m[39m returns exit code 0 when all five oracles pass[33m 830[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 1 when slop blocks the diff[33m 818[2mms[22m[39m
     [33m[2m✓[22m[39m returns exit code 2 on infrastructure errors[33m 423[2mms[22m[39m
     [33m[2m✓[22m[39m exposes the strict exit code and JSON verdict from the CLI[33m 5826[2mms[22m[39m
 [32m✓[39m tests/omega.crashResume.test.ts [2m([22m[2m2 tests[22m[2m)[22m[33m 12866[2mms[22m[39m
   [32m✓[39m pull-the-plug crash and resume [2m(2)[22m
     [33m[2m✓[22m[39m kills mid-job and resumes at the exact next step with zero duplicate completed work[33m 6242
- **slop_detector:** PASS — No new slop findings (0 baseline finding(s) ignored)

## Summary

- Proven: **13**
- Quarantined: **0**
- Slop caught: **1**
- Memory hits: **1**
- Tokens: **0**
- Cost per verified fix: **$0.0000** (USD rate not configured — exact tokens are reported above)
- Duration: **3h 41m**
- Cycles run: **14** — heartbeat `C1 · C2 · C3 · C4 · C5 · C6 · C7 · C8 · C9 · C10 · C11 · C12 · C13 · C14`

## Settlement

- **Stop reason:** `completed`
- **Currency:** `cycles`
- **Finished:** `slop-src-oracles-lint-ts-9-untested-export-faec3fd2ce` (fixed)
- **Not started:** `slop-src-oracles-typecheck-ts-9-untested-export-9aefec93e0` (not_reached), `slop-src-patch-ts-29-untested-export-135447e186` (not_reached), `slop-src-policy-ts-342-untested-export-bc2936630c` (not_reached), `slop-src-proposer-router-ts-122-untested-export-14233260e6` (not_reached), `slop-src-prreview-ts-132-placeholder-return-cc9cf9e254` (not_reached), `slop-src-redact-ts-17-untested-export-e9fc75dd70` (not_reached), `slop-src-scanner-ts-92-untested-export-ad018fe649` (not_reached), `slop-src-verify-ts-62-untested-export-dfaa0ed647` (not_reached)
- **Resumable:** yes
- **Elapsed:** 0.0594h
- **Limits:** maxCostUsd=20, reserveUsd=4

## Slop Caught Before Commit

### untested_export
- **File:** `src/oracles/command.ts:164:1`
- **Snippet:** `export function killProcessTree(pid: number): void { if (!Number.isInteger(pid) || pid <= 0) { return; } if (process.platform === "win32") { // Vitest workers and npm.cmd shims can outlive the parent on Windows; // taskkill /T terminates...`
- **Status:** caught
- **Message:** Exported function "killProcessTree" has no static test reference
