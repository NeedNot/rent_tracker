---
name: rent-tracker-builder
description: Builds the Rent Tracker app (Kotlin Multiplatform + Convex + Cloudflare Workers) one milestone at a time from the product and technical specs in docs/specs. Use this skill whenever the user asks to build, implement, continue or start a Rent Tracker milestone ("do milestone 3", "build the money engine", "next milestone"), or to work on any milestone area - money engine, sign-in, groups and tenants, payments and debts, calendar, sharing and permissions, support and account deletion, offline payments, notifications, release readiness - or says to refresh or re-sync the specs. Builds only the milestones requested, asks clarifying questions whenever the spec or request is not concrete, and keeps the code clean and nearly comment-free. Use it even when the user does not say "milestone" but is clearly adding a feature to rent_tracker.
---

# Rent Tracker builder

The specs are the contract. Your job is to turn one requested milestone into working, tested code that matches them,
and to stop and ask whenever they (or the request) leave a gap. Guessing is the expensive failure here: a wrong
assumption becomes code, tests and later milestones built on top.

- Product spec (what the app does): `docs/specs/product/`
- Technical spec (how it is built): `docs/specs/tech/`, with `INDEX.md` listing every area
- Milestone map (reading list, dependencies, human-only steps, known gaps): `references/milestones.md`

## Spec precedence

1. Behavior questions: product spec. Implementation questions: tech spec.
2. If two areas disagree, the lower layer wins: Data model > Permission enforcement > Reads & writes > Client architecture > UI.
3. Area text beats older decision-log rows; the log is history, newest row first.
4. If the spec disagrees with the request, or does not answer, ask (see `references/clarifying-questions.md`). Never choose silently.

## Workflow

Create a task list from these steps so none gets skipped.

### 1. Pin down the scope

Identify exactly which milestone(s) the user asked for. If none is named, ask. Build those and nothing else: no
neighbouring milestone, no "while I'm here" refactor, no features from later areas. Things you notice outside scope go in
the final report as notes, untouched. Several milestones requested means one at a time, each through the full workflow.

### 2. Orient

Read the milestone's entry in `references/milestones.md`, then only the spec files it lists, plus the always-read files
named there. Reading everything wastes context and buries the rules that matter. Read `references/code-standards.md`
before writing code. Glance at `docs/specs/tech/INDEX.md`: if the snapshot is old or the user mentions spec changes, offer
the refresh in `references/refresh-specs.md`.

### 3. Preflight

- `git status` and the branch: know what is committed and what is not before touching anything. Note whether you are in
  a linked worktree (`git rev-parse --git-dir` differs from `git rev-parse --git-common-dir`) and where the main checkout
  is (`git worktree list`, first row); step 8 hands the branch back there.
- Confirm the earlier milestones this one depends on really exist by checking the code against their "done when", not only the status table. If a prerequisite is missing, stop and tell the user; do not quietly build it too.
- List what only the user can provide (credentials, accounts, a phone for a manual test) and ask for it now, using `request_secret` for secrets, so the build is not blocked halfway.

### 4. Settle the unknowns

Compare the spec with what the milestone needs and list every gap, conflict or undefined name. Ask about them in one batch
before planning, following `references/clarifying-questions.md`. Include the "Questions to settle" from the milestone
entry that are still open. Do not start coding past an unanswered question that affects the code.

### 5. Plan, then get approval

Present a short plan: the slices (each roughly one user action end to end: Convex function and tests, Room entity,
repository, ViewModel, screen), the files each touches, the tests, any new library (flag it), what is deliberately out of
scope, and the branch/commit approach. Ask whether to commit per slice. Do not commit or push unless the user says to.
Wait for approval before building.

### 6. Build slice by slice

Write tests with the code, in the same slice (area 15 requires tests for the layer you touch). Follow
`references/code-standards.md`. When a gap appears mid-build, finish what does not depend on it, then ask. Do not leave
`TODO`s as a substitute for a decision.

When committing: Conventional Commits (`feat(payments): log payment`), one commit per slice.

### 7. Verify

Run `scripts/verify.sh` for each layer you touched (`ts`, `kotlin`, `generated`, or `all`) and fix every failure at its
cause; never weaken a test, lint rule or architecture check to get green. Then run `python3 scripts/comment_audit.py`
and remove or justify every comment it lists. Finally review your own diff against the forbidden patterns in
`docs/specs/tech/17-rules-for-the-coding-agent.md`, and the milestone's "done when" line.

Say plainly what you could not verify: the iOS compile (macOS only, runs in CI), anything that needs a real phone, and any
check you did not run.

### 8. Close out

- Set the milestone's row in `references/milestones.md` only if its "done when" was actually verified.
- Add new decisions to `docs/specs/tech/decision-log.md` under `## Unsynced decisions` (details in the questions reference).
- Hand the branch back to the main checkout (below).
- Report using the format below.

### Hand the branch back

The user runs the app from the main checkout, and git refuses to check out a branch another worktree holds. So the job is
not done until the milestone branch is checked out in the main checkout with all the work on it.

If you built in a linked worktree:

1. In the worktree, move any uncommitted work across without committing (the commit rule in step 5 still holds):
   `git stash push -u -m "<milestone> handoff"`. Stashes are shared by all worktrees.
2. Release the branch: `git switch --detach` in the worktree. Do not delete the worktree; the harness owns it.
3. In the main checkout, run `git status`. If it has uncommitted changes, stop and ask before touching them.
4. `git -C <main checkout> switch <branch>`, then `git -C <main checkout> stash pop` if you stashed. On a conflict, stop
   and tell the user; do not resolve it by discarding either side.
5. Confirm: `git -C <main checkout> branch --show-current` prints the branch and `git worktree list` shows no other
   worktree on it.

If you built in the main checkout, just confirm the branch is checked out there.

## Report format

Keep it short and lead with what the user needs to do.

1. Outcome: what the milestone now does, whether "done when" is verified, and that `<branch>` is checked out in
   `<main checkout path>` (with or without uncommitted changes).
2. Run it yourself: a numbered checklist of exact, copy-pasteable commands, run from the main checkout, in this order.
   Skip a step only if the milestone did not touch it, and say "not needed" with the reason.
   1. Migrate the database: the Convex schema push (`npx convex dev --once` for the dev deployment), any data migration
      you wrote (`npx convex run <file>:<function>`), and whether the Room version changed (auto-migrates on launch).
   2. Deploy the backend: Convex (same push as above if not already done) and `npm run deploy --workspace <worker>` for
      each Cloudflare Worker you changed, plus any `wrangler secret put` or Convex env var it needs. Production deploys
      happen on merge to main; say so rather than deploying prod by hand.
   3. Run on the phone: `adb devices` to confirm it is connected, then `./gradlew :androidApp:installDebug` and open the app.
   4. Test the feature: numbered steps, one user action each, with the expected result, covering every slice and the
      milestone's "done when", including permission cases (for example: sign in as a second account and check what it
      cannot do).
3. Other needs from you: secrets, accounts, unsynced decisions to port to the Docs spec.
4. Decisions made with your answers (one line each).
5. Not verified / deviations from the spec (ideally none).
6. Noticed but left alone.

## References

- `references/milestones.md`: all 11 milestones, reading lists, dependencies, human-only steps, open questions, status
- `references/code-standards.md`: clean-code, comment, TypeScript, Kotlin and test conventions
- `references/clarifying-questions.md`: when and how to ask, and how to record answers
- `references/refresh-specs.md`: re-sync `docs/specs` from the Claude Docs source
- `scripts/verify.sh`, `scripts/comment_audit.py`, `scripts/spec_to_markdown.py`
