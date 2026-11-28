## 14. Ledger, cancelling & data safety

Status: Agreed

**From the product spec:** nothing is hard-deleted by a user; no bulk undo; daily backups kept at least 30 days, restored by support; deleted accounts become "Deleted user". **No change log (decided):** the tenant's ledger is the history.

**Behavior**

- **Ledger like a bank statement (decided).** Payments in, charges out (rent, late fees, custom debts), newest first. A cancelled or bounced entry stays in place, crossed out and labelled Cancelled or Bounced, counts for nothing, and is restored from there. No Trash screen.
- **Edited entries (decided).** An edit changes the row in place and the ledger shows "Edited by Sam · Mar 4" from `lastEditedBy` and `lastEditedAt`. Old values are not kept. Changes to tenants, rent terms, settings and permissions keep no record beyond the current values.
- **Cancel and restore.** Cancelling sets `deletedAt`, `deletedBy` and `deleteReason`; restoring clears them. Payments, debts and rent terms are never hard-deleted: an architecture check fails on any `ctx.db.delete` against them.
- **Account deletion** runs as an internal function: name → "Deleted user", email removed, push tokens deleted, the Better Auth user deleted through the auth Worker.
- **Auth database:** Cloudflare D1 has built-in point-in-time restore (Time Travel), which covers the auth Worker's data.

- **Nightly backup by a Cloudflare Worker (decided).** A `backup-worker` with a nightly cron trigger asks Convex for a snapshot export, waits for it to finish, and streams the ZIP into an R2 bucket as `convex/snapshot_<date>.zip`. An R2 lifecycle rule deletes files older than 30 days. A snapshot ZIP restores with `npx convex import --replace`, which keeps every `_id` and creation time ([Convex blog](https://blog.convex.dev/announcing-convex-1-9/)). This works on Convex's free plan.
- **Restore drill:** once a month, the latest backup is imported into a dev deployment to prove it restores. A failed backup or drill sends an email to the owner through `email-worker`.
- **Support tools are internal Convex functions (decided)**, run from the Convex dashboard and never callable from the app: `support.restoreEntry`, `support.anonymizeAccount`, `support.changeAccountEmail`, `support.recoverAccount`.

**Edge cases & risks**

- Convex's own periodic backups need the Pro plan and keep daily copies 7 days and weekly 14 ([Convex docs](https://docs.convex.dev/database/backup-restore)), short of the 30-day rule; hence the Worker.
- The Worker uses the same export endpoints the Convex CLI uses (`/api/export/request/zip`, then download). They are not a documented public API and snapshot export is labelled beta, so they may change. If they break, the fallback is a nightly GitHub Action running the official `npx convex export` and uploading to the same bucket. The monthly drill catches either failure.
- A backup is a full copy of tenants' contact details and money records: the R2 bucket is private, and its access keys live only in the Worker's secrets.

**Open questions**

None — all decided.
