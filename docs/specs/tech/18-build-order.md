## 18. Build order

Status: Agreed

**Order (decided).** Each milestone ends with something runnable and tested; the money engine comes before any screen because everything else displays its results.

1. **Foundations.** Repository, three Gradle modules, CI (tests, architecture checks, ktlint/detekt/Biome, iOS compile), codegen script, Convex schema, Worker skeletons, Room setup, theme and core components. Done when an empty app builds on Android, the iOS target compiles and CI is green.
2. **Money engine.** `convex/engine/` with the full table-driven test suite, including both worked examples. No UI. Done when every rule in area 7 has a passing test.
3. **Sign-in.** ClientAuth released as better-auth-android (v0.2.0, Android only); `auth-worker` and `email-worker`; Convex trusting the Worker's tokens; sign-in, code and display-name screens; `accounts`. Done when a real phone signs in with Google and with an email code.
4. **Groups and tenants, single user.** Create a group, home cards, tenant list, add and edit tenants, rent terms, archive. Done when one person can set up a group with tenants and see rent charges appear.
5. **Payments and debts.** Log, edit, delete, restore, bounce; late fees, custom debts; duplicate warnings; the late-fee reminder (declines remembered on the phone); the bank-style ledger with Cancelled, Bounced and Edited labels; balance split. Done when the worked example can be entered by hand and matches.
6. **Calendar and month detail.** 3 × 4 grid, year arrows, all states with icons, month detail with "where the money came from"; screenshot tests.
7. **Sharing and permissions.** Invites, members, presets, the escalation rules, ownership transfer, moving tenants between groups, live permission changes, the group settings editor and group archive; the permission matrix test.
8. **Support and account deletion.** Support functions, account deletion, "Deleted user" names.
9. **Offline payments.** Pending queue, sync, Needs confirmation / Rejected, local notification, sign-out warning.
10. **Notifications.** FCM, push tokens, the hourly cron, newly-late and weekly pushes, mute per group, permission prompt.
11. **Release readiness.** `backup-worker` and restore drill, Sentry, Maestro flows, minimum-version check, Play internal testing, then production.

**Open questions**

None — all decided. Single user first; sharing arrives at milestone 7. Until then every Convex function already calls the access helper, which lets the owner do everything.
