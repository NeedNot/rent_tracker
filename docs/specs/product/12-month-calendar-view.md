## 12-month calendar view

**Status:** Agreed

**Behavior**

- **Per tenant only (decided).** No group-wide calendar.
- **Layout (decided):** one calendar year (Jan–Dec) as a 3 × 4 grid of months (3 columns, 4 rows). Left/right arrows switch to the previous / next year. Opens on the current year.
- **Which square (decided):** a rent period belongs to the square of the month its due date falls in (rent due Mar 15 → March square).
- Each month's color comes from how much of that month's rent charge is covered by allocated payments (see Balance).
- **Unpaid late fee (decided):** the month keeps its rent color and shows a small fee marker while its late fee (matched by the fee's "for month") is unpaid.
- **Tapping a month (decided)** opens its detail: rent amount for that month, the payments that covered it and where they came from (e.g. "$550 of your Mar 2 payment went to February"), any late fee and whether it's paid, and what's still owed.

| State | Rule | Suggested look |
| --- | --- | --- |
| Paid | Charge fully covered | Green |
| Partial | Some, not all, covered | Amber |
| Owed | Past due, nothing covered | Red |
| Due, not late | Charge exists, still inside grace period | Outlined |
| Upcoming | Future month | Gray |
| Prepaid | Future month already covered by credit | Light green |
| Not a tenant | Before move-in or after move-out | Blank |

**Edge cases & risks**

- With oldest-first, debt always sits in the most recent months, so a red or amber month means "behind by this much right now", not "this specific month was skipped".
- Credit from an overpayment shows future months as *Prepaid*.
- Custom debts (partial months, repairs) are not tied to a month square; they show in the balance and the ledger, not the grid.
- A year with no rent charges at all (before move-in or after move-out) shows all squares blank; the arrows still work.
- Colors alone fail for color-blind users; each state needs an icon or label too.

**Open questions**

None — all decided.
