## Offline use & sync

**Status:** Agreed

**Logging a payment is the only thing that works offline (decided).** Everything else needs a connection; with no signal the app shows the last loaded data read-only, with a clear "Offline" banner.

**Behavior**

- A payment logged offline is saved on the phone as **Pending** and sent to the server as soon as there is a connection.
- **Pending is unmistakable:** the entry shows a "Pending — not synced" label and a different (greyed) style in the ledger, and the tenant page shows a banner like "1 payment waiting to sync".
- **Pending payments affect nothing (decided):** not the balance, total owed, calendar colors, late-fee suggestion, or group totals. They only count once the server accepts them.
- While pending, the member who logged it can edit or cancel it on their phone.
- Pending payments are only visible on the phone that logged them until they sync.
- The "also add late fee" option is not available offline (debts are online only).

**Edge cases & risks**

- **Duplicates.** Two members log the same payment, one offline. The duplicate warning runs again when the pending payment syncs; if it matches, the member is asked to confirm or cancel it.
- **Permission revoked while offline.** The server rejects the pending payment on sync and the app shows a clear message; the entry stays on the phone marked "Rejected" until the member dismisses it.
- **Tenant archived or moved while offline.** Same as above — rejected with a message.
- **Phone lost or app deleted before syncing.** Pending payments are lost. The banner should make it obvious something hasn't synced yet.
- **Recorded time.** "When logged" uses the time the server accepts it; the date received is what the member entered.

**Open questions**

None — all decided.
