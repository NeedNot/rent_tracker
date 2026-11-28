## 7. Money engine

Status: Agreed

The engine is plain TypeScript in `convex/engine/`, with no Convex imports. Convex query functions load a tenant's rows, call the engine, and return its results.

**Inputs (one tenant):** group settings (payment order, grace days, flat late fee, time zone); the tenant (move-in, move-out, status, overrides); active rent terms; active debts; active, non-bounced payments; and **today** as a calendar date in the group's time zone.

**Steps**

1. **Rent periods.** For each month M from the move-in month: the term is the newest one whose start month ≤ M. Due date = the term's due day, or the month's last day if shorter. The next due date comes from month M+1 and its term. The period exists if due date ≥ move-in and (no move-out date, or move-out date ≥ the day before the next due date). It is a charge once due date ≤ today.
2. **Charges** = charged rent periods + active debts dated on or before today.
3. **Order.** Rent first: rent by due date, then custom debts by date, then late fees by date. By date: all charges by date; on the same date rent, then custom debt, then late fee. Final tie-break: creation time.
4. **Allocation.** Payments sorted by date received, then creation time, fill charges in that order. Output: which payment covered which charge, and how much. Anything left over is credit, projected onto future rent periods in order.
5. **Late.** For each charged rent period, grace end = due date + grace days. The month **was late** if allocating only payments received by grace end, against charges dated by grace end, leaves its rent not fully covered. It is **currently late** if it was late and is still not fully covered today.
6. **Outputs:** balance split and total, calendar state per month, tenant state (Late / Owes / Paid up), the late-fee suggestion (most recent currently-late month with no active fee), "fee may not apply" flags, and per-month detail ("$550 of your Mar 2 payment went to February").

**Rules**

- Archived tenants: everything is computed, but they are never Late and never get a suggestion.
- Suggested late fee: tenant flat amount, else group flat amount, else 5% of that month's rent, rounded half up with integers only: `(rentCents × 5 + 50) ÷ 100` (integer division). $1,234.50 → $61.73.
- The engine never reads a clock; "today" is passed in, so every result can be tested for any date.

- **Move-out date = the tenant's last day in the unit (decided)**, normally the day before a rent due date (rent due on the 1st → last day Mar 31, so March is charged). A rent period is charged only if the move-out date is on or after the day before the next due date. The app labels the field "Last day in unit".
- **Early move-out warns, never prorates (decided).** If the move-out date is not the day before a rent due date (e.g. the tenant leaves mid-month), that last period is not charged and the app shows: "Mar 1–31 is a partial month and won't be charged. Add a custom debt if rent is owed." with a shortcut to add one.
- **Partly prepaid future month (decided):** shown as Upcoming, with "$500 prepaid" in its detail. Prepaid (light green) only means fully covered.
- **Balance split (decided):** Rent · Late fees · Other (custom debts) · Total. Lines that are $0 are hidden; Total always shows.

- **New group defaults (decided):** time zone = the creator's phone time zone (each group keeps its own time zone setting, editable); payment order Rent first; grace period 5 days; no flat late fee, so the 5% suggestion applies.
- **"May not apply" (decided):** a late fee whose month turns out not to have been late shows a small label in the ledger and month detail: "May not apply — paid within the grace period". Nothing is removed automatically.

**Engine contract (decided during milestone 2)**

- `computeTenantLedger(input)` takes today, calendarYear, group settings, tenant settings and the raw rentTerms, debts and payments rows; it skips cancelled rows and bounced payments itself. It returns: `summary` (unsigned cents `rentOwed`, `lateFeesOwed`, `otherOwed`, `credit`; state `late` / `owes` / `paidUp`; `nextDueDate`; `lateFeeSuggestion`; `partialMoveOutPeriod`; `mayNotApplyDebtIds`), `rentPeriods`, `allocations`, and the year's 12 `calendarMonths`. Dates use integer date math, no library.
- An allocation points at a rent charge by month (`{ kind: "rent", month }`) and at a debt by id (`{ kind: "debt", debtId }`).
- Credit is projected onto future rent periods until it runs out or the tenant moves out, capped at 1,200 periods (100 years).
- Inside the grace period: fully covered = Paid; otherwise Due, not late, with any amount already paid shown in the month detail ("$700 paid"). Partial (amber) appears only after grace ends. Grace ends at the end of the day due date + grace days.
- "May not apply" flags a late fee when its month's grace has ended and the month was not late, or when its month has no charged rent period. A fee for a month still inside grace is not flagged.
- Next due date = the first due date on or after today, so rent due today shows today's date until the day passes. A month before the first rent term starts has no rent period. A late fee dated after today is not a charge yet and shows no fee marker.

- **Payment order follows the legal standard (decided):** Rent first stays the default (rent before other charges and late fees, as Washington requires and as keeps California "rent owed" clean); By date (oldest debt first, including late fees) remains a per-group option. Unchanged from the product spec.

**Issues found in the product spec**

- The worked example (Balance section) follows By date order, but the default is Rent first. Under Rent first the Mar 2 payment finishes February's rent ($500), then March rent gets $1,000, leaving March $500 short and the February late fee ($50) unpaid. The total owed is $550 either way. Resolved: a suggested edit rewriting the example for Rent first, with the By date version as a second paragraph, waits in the product spec.

**Open questions**

None — all decided.
