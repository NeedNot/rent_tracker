## Ledger & data safety

**Status:** Agreed

Nothing is ever hard-deleted by a user: cancelled entries stay in the ledger. **No change log (decided):** the tenant's ledger is the history, like a bank statement — payments in, charges out, with Cancelled, Bounced and Edited labels.

**Behavior**

- **Restore (decided):** your own deleted entries can be restored with Add & edit; anyone's need the "Edit others' entries" switch or Full control. Restoring is done from the ledger, one item at a time.
- **No bulk undo in the app (decided).** If something really bad happens (e.g. a member deletes a lot on purpose), the owner contacts support.
- **Server backups (decided):** daily, kept at least 30 days. Restoring from a backup is done by support on request, not from the app.

**Edge cases & risks**

- **Phone clock is wrong** or set back on purpose. Use server time for "when logged"; the user-entered date received is separate.
- **Malicious member** deletes everything. Cancelled entries stay in the ledger, which makes it reversible one item at a time; for large-scale damage, support restores on request.
- **Storage growth** from keeping everything — small, since v1 stores text only.
- **Privacy erasure**: the person's name becomes "Deleted user" everywhere and personal details are removed (see Accounts); financial records stay.

**Open questions**

None — all decided.
