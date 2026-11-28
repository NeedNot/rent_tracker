## Area map

The app breaks into 12 areas. We should design the money model first, because permissions, the calendar and reports all depend on exactly what a charge and a payment are.

Recommended order for our detailed passes:

1. **Balance, charges & late fees** — the core math: how "owed" is computed, payment order, late fees.
2. **Rent terms** — amount, due day, rent changes, move-in and move-out, custom debts.
3. **Tenants** — what a tenant record holds and its lifecycle.
4. **Payments ledger** — logging, partial payments, bounced payments, editing, soft delete.
5. **12-month calendar view** — how each month gets its paid / partial / owed state.
6. **Groups & sharing** — creating, inviting, leaving, transferring ownership, moving tenants.
7. **Permissions** — categories, levels and presets.
8. **Accounts & authentication** — sign-in, recovery, account deletion.
9. **Ledger & data safety** — the "never truly deleted" rule, the bank-style ledger, backups.
10. **Notifications** — the weekly / newly-late push.
11. **Reports & export** — deferred, not in v1.
12. **Offline use & sync** — offline payment logging only.

Cross-cutting rules every area must follow: money stored as whole cents, nothing hard-deleted (entries are cancelled, not removed), and dates evaluated in the group's time zone.
