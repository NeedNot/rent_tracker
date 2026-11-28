## Tenants

**Status:** Agreed

**Behavior**

- **A tenant is a unit or lease, not a person.** Example: "Apt 3B — $1,800". Roommates pay together as one tenant; the app does not track them individually. Any special arrangement goes in the notes.
- A tenant always belongs to exactly one group. Tenants have no login and no permissions.
- **Tenant record:** name / unit label, contact name, phone, email, notes, security deposit, move-in date, move-out date (optional), status (Active / Archived), optional grace period override, optional late fee amount override.
- **Notes:** a single free-text box. Edits simply overwrite it.
- **Security deposit:** an amount stored on each tenant (not the group). Always assumed paid in full. Shown on the tenant page, kept completely separate from the rent balance, and never counted as credit.
- A tenant has one or more rent terms (see Rent terms) and a ledger of charges and payments.
- **Tenant list (decided):** each active tenant shows current balance, next due date, and a state:
  - **Late** — has any late month that is still unpaid.
  - **Owes** — balance owed, but nothing late yet (e.g. inside the grace period, or an unpaid custom debt).
  - **Paid up** — nothing owed, or in credit.
- **Moving out:** the landlord sets a move-out date. No rent charges are created after it.
- **Unpaid debt stays forever.** The app never decides a debt is uncollectable and has no write-off. Whatever is owed at move-out remains on the tenant permanently, unless payments are logged later.
- **Archiving** hides a tenant from the active list. Archived tenants appear in a separate Archived list showing their remaining balance, and keep their full ledger.
- **Archived tenants are never "late" (decided):** they are excluded from late counts, the late-fee snackbar, notifications and the home card's late count. Their debt shows as archived debt on the group card.

**Edge cases & risks**

- **Re-renting the unit.** A new lease for the same unit should be a new tenant, so the old balance doesn't carry over.
- **Move-in** or move-out mid-month. Partial months are never charged automatically; the member adds a custom debt (see Rent terms).
- **Archiving a tenant that still owes.** Show the balance in the archive confirmation so it isn't hidden by accident.
- **Archived debt in totals.** Group totals should show active and archived debt separately, so old debt doesn't make current tenants look worse.
- Duplicate tenants created by two members at the same time.

**Open questions**

None — all decided.
