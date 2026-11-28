## Balance, charges & late fees

**Status:** Agreed

The balance is never stored as a number someone types. It is always computed: balance = all active charges − all active payments. This keeps it correct after any edit, delete or rent change.

**Behavior**

- Charge types: *Rent* (auto-generated per period), *Late fee* (kept separate, as you asked), *Custom debt (manual amount + note; see Rent term*s).
- Balance is shown split: rent owed, late fees owed, total. Balances are always shown in words, never with a + or − sign: "Owes $300" or "Credit $300" (decided).
- **Oldest debt is paid first (decided).** Payments are not tied to any month. Every active payment is applied to unpaid charges in the order set by the group's *Payment order* setting.
- **Payment order setting (decided), per group:**
  - *Rent first* (default): oldest unpaid rent → current rent → other charges → late fees. Matches the strictest state rules found, so it is safe almost everywhere.
  - *By date*: every charge, rent or fee, strictly oldest first.
- **Overpayment rolls forward automatically.** Anything left after all current charges is credit, and it covers future charges as they are created. A tenant who pays 1.5× rent has half of next month already paid.
- Allocation is recomputed from scratch whenever a payment, charge or the payment order setting changes, so it is always consistent. It is never stored as something a member edits.
- A month's detail screen explains where money came from: "$950 covered by your Mar 2 payment; $550 of that payment went to February."

Worked example (rent $1,500 due the 1st, $50 late fee after a 5-day grace period):

| Date | Entry | Amount | Running balance |
| --- | --- | --- | --- |
| Jan 1 | Rent charge — January | +$1,500 | $1,500 |
| Jan 3 | Payment | −$1,500 | $0 |
| Feb 1 | Rent charge — February | +$1,500 | $1,500 |
| Feb 4 | Payment (partial) | −$1,000 | $500 |
| Feb 6 | Late fee — February | +$50 | $550 |
| Mar 1 | Rent charge — March | +$1,500 | $2,050 |
| Mar 2 | Payment | −$1,500 | $550 |

With Rent first (the default), the March 2 payment first finishes February's rent ($500), and the remaining $1,000 goes to March. The calendar shows February *pa**id* and March *pa**rtial* with $500 owed, plus the unpaid $50 February late fee (shown as a fee marker on February). The tenant is $550 behind either way; the month detail screen shows why.

With By date order, the same payment finishes February ($500), then the February late fee ($50), and the remaining $950 goes to March, so March shows partial with $550 owed and no fee is unpaid.

**Late fees (decided)**

- Late fees are never applied automatically. A member enters one by hand, like a payment but as a debt: a *Late fee* charge with amount, date, **for month**, and optional note.
- **For month (decided):** every late fee records which rent month it is for. It is filled in automatically from the snackbar or payment screen and can be edited. It drives the calendar fee marker, the duplicate-fee warning and the snackbar. Custom debts have no month.
- Late fee charges follow the same rules as payments: editable, cancelled with a reason, shown in the ledger.
- **When a month counts as late (decided):** if the payments received on or before the end of its grace period did not cover its rent (in payment-order allocation). Partial payment still counts as late. A month stays "was late" even if it is paid afterwards.
- **Grace period:** configurable in days. Group setting, overridable per tenant. 0 = late the day after the due date.
- **Suggestion UI:** a snackbar appears at the bottom of the tenant's individual page while the tenant has a late month that is **still unpaid** and has no late fee: "Rent for March is late — Add $75 late fee?" with **Add** and **Dismiss** actions. It stays until acted on (does not auto-dismiss).
  - If several months are late, the snackbar shows only the most recent late month.
  - **Add** opens the late fee entry pre-filled with the suggested amount and month; the member can change it before saving.
  - **Dismiss** hides the suggestion for that month on this phone only; the server is never told (decided). That month never asks again on this phone; a new late month asks again. Other members' phones still show it.
  - Not shown for archived tenants.
- **On the payment entry screen:** an "Also add late fee for March" option for the most recent late month without a fee (and not dismissed on this phone) — including a month being paid late right now. Pre-filled with the suggested amount. Saving creates two entries: the payment and the late fee charge.
- **Suggested amount:** 5% of that month's rent by default, rounded to the nearest cent. A flat dollar amount can be set per group, and overridden per tenant; a set amount replaces the 5% default.
- **Changing the payment order setting recalculates all past months** (every month's status may change). The app warns before saving.

**Edge cases & risks**

- **"I paid March in full!"** The tenant may disagree with March showing partial. The month detail screen must show the chain of allocation clearly.
- **Editing an old payment ripples forward.** Changing a January payment can change the status of every later month. The app should show which months change before saving.
- **Credit sitting on the account** when a tenant moves out is returned by adding a custom debt (see Payments → Refunds).
- **Fee added, then payment back-dated.** If a payment is later logged with a date inside the grace period, the existing late fee for that month should be flagged as "may not apply" — not removed automatically.
- **Duplicate late fees.** Two members each tap the quick-add for the same late month. Warn if a late fee already exists for that month.
- Changing the payment order setting re-colors past months. The app warns before saving.
- Rounding: the 5% suggestion rounds to the nearest cent, half up ($1,234.50 × 5% = $61.73).

**Legal notes (as of 2026-11-10, not legal advice)**

- No nationwide standard for payment order. Some states set one: [Washington](https://app.leg.wa.gov/RCW/default.aspx?cite=59.18.283) requires rent before late fees and other fees; [Oregon](https://www.leaserunner.com/lease-agreement/oregon/in-and-outs-of-rent-collection) lists past rent, current rent, utilities, then late fees.
- California has no statute on order that we found, but a 3-day pay-or-quit notice may demand only rent, not late fees ([source](https://www.19pine.ai/blog/california-tenant-pays-rent-late-and-in-partial-payments-a-landlord-s-next-steps)). Rent-first keeps "rent owed" clean for that notice.
- California late fees must be in the lease and reasonable; no grace period is required by state law ([CA DRE guide](https://www.dre.ca.gov/publications/ResourceGuidebook/2026_Landlord_Tenant_Guide.pdf)).
- If a state's rule changes, the setting covers it without a code change.

**Open questions**

None — all decided.
