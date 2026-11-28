## Decision log

Newest first. Each row is a decision we both agreed on.

| Date | Decision | Area |
| --- | --- | --- |
| 2026-11-11 | No change log: history is the tenant's bank-style ledger (payments in, charges out). Edits change entries in place with an "Edited by" line; deleted and bounced entries stay visible as Cancelled / Bounced and are restored there; no Trash. Late-fee suggestion: Add or Dismiss; a dismiss is remembered only on that phone and that month never asks again there; no waives on the server. Replaces the earlier history, Trash and waive decisions. | Ledger, Payments, Balance, Permissions |
| 2026-11-10 | Review pass: late month = not covered by payments received by end of grace period; late fees carry a "for month"; archived tenants are never late; calendar square = month of the due date; old owner gets Manager preset; restore own with Add & edit, anyone's with the switch or Full control; deleted entries sit in Trash for 30 days (never truly deleted); tenant note edits not in history; per-tenant overrides need Tenants: Add & edit; tenant states Late / Owes / Paid up; members can only remove others at or below their level, and only with the manage-members permission. | Several |
| 2026-11-10 | Offline: only payment logging works offline; offline payments are clearly marked Pending and affect no balance, total or color until synced; everything else is online only. | Offline |
| 2026-11-10 | No reports or exports in v1 — not meant as a legal tool. When added: totals by date received; export is its own permission. | Reports, Permissions |
| 2026-11-10 | Notifications: only "rent is late"; sent when a tenant newly becomes late, plus a weekly reminder while anyone is late; one push per group; recipients are members who can log payments and the owner; on/off per account per group; no messages to tenants. | Notifications |
| 2026-11-10 | History: no bulk undo in the app; daily server backups kept 30+ days; large restores done by support on request. | Audit |
| 2026-11-10 | Deleted accounts: name replaced with "Deleted user" everywhere, nothing personal kept. Lost email = manual recovery. Same email across Google and email-code = same account. Login codes expire in 10 minutes, single use, rate-limited. | Accounts |
| 2026-11-10 | Accounts: no passwords — Google sign-in or email one-time code (Apple later); no two-step login for now; optional biometric app lock; account deletion is a manual request with ownership transferred first. | Accounts |
| 2026-11-10 | Permissions: any member sees everything (no tenant-level permissions); categories Tenants, Rent terms, Payments, Debts, Members, Settings with Read / Add & edit / Full control; editing others' entries is a separate switch; presets Viewer, Bookkeeper, Manager; anyone can view history. | Permissions, Audit |
| 2026-11-10 | Groups: one owner with full control, others have specific permissions; invites by email only; USD only; home screen lists groups as cards with total owed, tenant count and late count; tenants can move between groups with full history. | Groups |
| 2026-11-10 | Calendar is per tenant: calendar year as a 3 × 4 grid with year arrows; unpaid late fee shown as a marker; tapping a month shows its rent, covering payments, late fee and amount owed. | Calendar |
| 2026-11-10 | Balances shown as "Owes $X" or "Credit $X", never with signs. | Balance |
| 2026-11-10 | Payments: method is an optional tag defaulting to the tenant's last used; *Bounced* status excludes a payment from the balance and offers a fee; refunds are recorded as a custom debt; duplicate warning within 3 days; no receipt photos or tenant receipts in v1. | Payments |
| 2026-11-10 | Due day changes work like rent changes (new term from a chosen month; gaps covered by custom debt). Custom debt amounts are always typed, no preset buttons. Partial last month at move-out is not charged automatically. | Rent terms |
| 2026-11-10 | No automatic proration. Rent charges start the first full month and stop before a partial last month; partial months are entered as a custom debt (amount + note). | Rent terms |
| 2026-11-10 | Rent is monthly only. Rent changes start at a chosen month. Due day 29–31 falls on the last day of shorter months. | Rent terms |
| 2026-11-10 | No write-off. Move-out date stops new charges; unpaid debt stays on the tenant forever; archived tenants are hidden from the active list but keep their balance. | Tenants |
| 2026-11-10 | Each tenant has a security deposit amount, assumed paid in full, separate from the rent balance. | Tenants |
| 2026-11-10 | Tenant has one contact name, phone and email; notes are one free-text box. Roommates and special cases go in notes. Payments keep their note field. | Tenants, Payments |
| 2026-11-10 | A tenant is a unit or lease, not a person. | Tenants |
| 2026-11-10 | Changing the payment order setting recalculates all history. | Balance |
| 2026-11-10 | Snackbar shows only the most recent late month; the payment entry screen can also add a late fee for that month. | Balance, Payments |
| 2026-11-10 | Late fee suggestion: snackbar at the bottom of the tenant's individual page with Add and Waive. Grace period configurable; partial payment counts as late; default amount 5% of rent unless a flat amount is set; waives are recorded. | Balance |
| 2026-11-10 | Late fees are entered manually as a debt entry. When rent is late, the app suggests one with an editable amount. Nothing is charged automatically. | Balance |
| 2026-11-10 | Payment order is a per-group setting: *Rent first* (default, rent before other charges and late fees) or *By date*. | Balance |
| 2026-11-09 | Payments are not tied to a month. They pay the oldest debt first; overpayment becomes credit that covers future charges automatically. (Replaces the earlier assign-to-month decision, dropped because overpayments of 1.5× rent didn't fit.) | Balance |
| 2026-11-09 | Late fees are tracked separately from rent. | Balance |
| 2026-11-09 | Payments can be partial; total owed per tenant is always visible. | Payments |
| 2026-11-09 | Entries are never truly deleted — delete hides, edit keeps history. | Audit |
| 2026-11-09 | Each tenant has its own monthly amount and due day. | Rent terms |
| 2026-11-09 | Tenants belong to exactly one group and have no permissions. | Tenants |
| 2026-11-09 | Groups can be shared with other accounts, with per-category permission levels. | Groups, Permissions |
