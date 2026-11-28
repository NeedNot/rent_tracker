# Milestones

The order and scope come from `docs/specs/tech/18-build-order.md`. This file adds what that area
does not say: which spec files each milestone needs, what it depends on, what only a human can do,
and the questions that were open when this map was written.

Dependencies marked *inferred* are not in the spec; they come from what each milestone's "done when" needs to run.
"Questions to settle" are gaps spotted while writing this map. Check each against the spec first, because the spec may have been
updated since, and ask only about the ones still open.

Always read before any milestone: `tech/03-project-structure-shared-code.md`, `tech/15-testing.md`,
`tech/17-rules-for-the-coding-agent.md`. Search `tech/decision-log.md` for the area number when a rule looks
contradicted; the newest row wins and area text beats older log rows.

## Status

| # | Milestone | Status |
| --- | --- | --- |
| 1 | Foundations | Done (merged to main) |
| 2 | Money engine | Done (merged to main) |
| 3 | Sign-in | Done (email code verified on a phone; Google sign-in deferred) |
| 4 | Groups and tenants, single user | Done (PRs #3, #4; verified on a phone 2026-11-14) |
| 5 | Payments and debts | Done (PR #6, merged to main) |
| 6 | Calendar and month detail | Done (PR #6, merged to main) |
| 7 | Sharing and permissions | Done (PR #7, merged 2026-11-14; verified on a phone) |
| 8 | Support and account deletion | Done (PR #8; verified on a phone 2026-11-14) |
| 9 | Offline payments | Done (PR #9 merged 2026-11-15; phone-tested) |
| 10 | Notifications | Built, not merged (PR #11 parked: Firebase and token registration work, no push received end to end yet) |
| 11 | Release readiness | Not started |

Update this table when a milestone's "done when" is verified, in the same change as the milestone's last slice.

## 1. Foundations (done)

Use it as the pattern library instead of re-deriving conventions: `core/backend/Backend.kt`, `core/ui/UiText.kt`,
`core/designsystem/format/MoneyFormat.kt`, `convex/schema.ts` + `validators.ts`, `tools/architecture-lint`,
`tools/codegen`, `shared/src/jvmTest/.../architecture/ArchitectureTest.kt`.

## 2. Money engine

- Read: tech 07, 04, 08 (limits); product balance-charges-late-fees, rent-terms, 12-month-calendar-view, tenants.
- Depends on: 1.
- Scope: `convex/engine/` only. Pure TypeScript, no Convex imports, no clock, no UI, no Convex query functions yet.
- Done when: every rule in area 7 has a passing test, including both worked examples (Rent first and By date).
- Human-only: none.
- Questions to settle:
  - Engine input and output shapes. Area 8 and 11 name `tenantSummaries`, `calendarMonths`, `allocations` but not every field.
  - How an allocation refers to a rent charge, since rent charges are never stored (no row id).
  - How far ahead credit is projected onto future rent periods (the calendar loads per year).
  - Calendar state at the edges: partial payment inside the grace period, and "Due, not late" versus "Owed" on the grace boundary.
  - Date arithmetic on `YYYY-MM-DD` text without a date library, since a new library must be flagged (area 17).

## 3. Sign-in

- Read: tech 05, 13 (email-worker, shared secret), 02, 11, 12 (sign-in screens), 16; product accounts-authentication.
- Depends on: 1.
- Scope: ClientAuth released as `better-auth-android` 0.2.0 (done; repo at `~/AndroidStudioProjects/better-auth-android`,
  Android-only on JitPack, consumed from `shared` androidMain), auth-worker, email-worker, Convex `auth.config.ts` custom JWT,
  accounts row on first sign-in, sign-in / code / display-name screens.
- Done when: a real phone signs in with Google and with an email code. Only the user can verify this.
- Human-only: Google OAuth client IDs, Cloudflare account and Workers Paid plan, Email Service access, DNS for the sending
  domain, signing keys. Collect secrets with `request_secret`, never in chat or in the repo.
- Questions to settle:
  - How much of auth-worker and email-worker M1 already built versus what is still a skeleton.

## 4. Groups and tenants, single user (done)

- Read: tech 04, 06, 08, 09, 11, 12, 07 (queries call the engine); product groups-sharing, tenants, rent-terms.
- Depends on: 2, 3 (inferred).
- Scope: create group, Home cards, tenant list, add and edit tenants, rent terms, archive. Every function already calls the
  access helper; the owner passes everything. This is the first full vertical slice, so it sets the repository, Room,
  ViewModel and screen patterns every later milestone copies (reference project: `~/AndroidStudioProjects/Photos100`).
- Done when: one person can set up a group with tenants and see rent charges appear.
- Questions to settle:
  - The navigation map diagram in area 12 is not captured in the snapshot; ask whether it matters for the screens in scope.
  - Settled 2026-11-13: the real `requireMember` / `requirePermission` read the membership row (merged in from milestone 3).

## 5. Payments and debts

- Read: tech 08 (versions, duplicates, previews), 10 (clientId), 14, 07, 04; product payments-ledger,
  balance-charges-late-fees, ledger-data-safety.
- Depends on: 4.
- Scope: log, edit, cancel, restore, bounce; late fees and custom debts; duplicate warnings; the late-fee reminder (declines
  remembered on the phone); the bank-style ledger with Cancelled, Bounced and Edited labels; balance split.
- Done when: the worked example can be entered by hand and matches.
- Carried over from 4: add the app's snackbar host. Messages already go through `MessageDispatcher` (for example "This group
  no longer exists.") but nothing shows them yet.
- Questions to settle:
  - Whether "payment plus late fee in one save" is one mutation or two, and which request carries `confirmed: true`.
  - Where the phone-local decline of a late-fee suggestion is stored (Room versus preferences).

## 6. Calendar and month detail

- Read: tech 07 (outputs), 08 (calendar years), 12, 15 (screenshot tests); product 12-month-calendar-view, balance-charges-late-fees.
- Depends on: 5.
- Scope: 3 x 4 grid, year arrows, every state with its icon, month detail with "where the money came from", screenshot tests.
- Done when: all states render in light and dark and the screenshot tests pass.

## 7. Sharing and permissions

- Read: tech 06, 13 (invite email, shared secret), 08, 12, 05; product groups-sharing, permissions-model.
- Depends on: 4 (and the email-worker from 3).
- Scope: invites, members, presets, escalation rules, ownership transfer, moving tenants between groups, live permission changes.
- Done when: the permission matrix test passes (every action x every level).

## 8. Support and account deletion

- Read: tech 14, 05, 06; product accounts-authentication, ledger-data-safety.
- Depends on: 3, 7 (ownership transfer comes first).
- Scope: internal support functions run from the Convex dashboard, account deletion, "Deleted user" names.

## 9. Offline payments

- Read: tech 09, 10, 11; product offline-use-sync; the milestone 1 build row in `tech/decision-log.md`
  (sync order and the warning when server data changed while offline).
- Depends on: 5.
- Human-only: a real device test offline and back online.

## 10. Notifications

- Read: tech 13, 06 (recipients), 07 (newly late), 12; product notifications-reminders.
- Depends on: 5, 7 (recipients depend on permissions).
- Human-only: Firebase project and `../../../../androidApp/google-services.json`, notification permission test on a device.

## 11. Release readiness

- Read: tech 14 (backup-worker, restore drill), 16, 15 (Maestro), 11 (Sentry); product known-risks-open-questions.
- Depends on: all earlier milestones the user wants released.
- Human-only: R2 bucket and keys, Sentry DSN, Play Console, signing keys, physical devices for Maestro.
