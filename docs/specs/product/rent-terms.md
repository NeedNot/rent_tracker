## Rent terms

**Status:** Agreed

Rent changes must be stored as dated history, not as one editable number. If rent is a single field, raising it from $1,500 to $1,600 would silently add $100 of debt to every past month.

**Behavior**

- **Rent is monthly only (decided).**
- A rent term = monthly amount + due day of month + starting month. A tenant can have several terms over time; each month uses the newest term that has started.
- **Changing rent (decided):** the member picks the month the new amount starts. Earlier months keep their old amount, so past balances don't change. Choosing a month in the past shows a warning with how the balance will change and needs Full control on Rent terms.
- **Changing the due day (decided):** works exactly like a rent change — a new term starting at a chosen month. Any gap or overlap between the old and new due dates is handled by the member with a custom debt.
- **Due day 29, 30 or 31 (decided):** in months without that day, rent is due on the last day of the month.
- **Rent charges start with the first full month (decided).** The first rent charge is the first due date on or after the move-in date. No automatic proration.
- **Rent charges stop at move-out (decided):** a month is charged only if the tenant is there for the whole period. A partial last month is not charged automatically.
- **Partial months use a custom debt (decided).** For a move-in on the 17th, the member adds a custom debt for the partial month (e.g. half a month's rent, note "Move-in Jan 17–31") and logs payments against the balance as usual.
- **Custom debt (decided):** a manual charge with a typed amount, date and a note. No preset amount buttons. Works like a late fee: editable, cancelled with a reason and kept in the ledger. Usable for anything: partial months, utilities, repairs.
- The app creates each month's rent charge on its due date, on the server, even if nobody opens the app.

**Edge cases & risks**

- **Move-in after a due date but the landlord wants rent from day one.** Covered by a custom debt for the partial month.
- **Rent or due-day change that starts before move-in**, or two terms starting the same month — the app blocks it and asks the member to edit the existing term instead.
- **Charge on the same day as move-out.** If move-out equals a due date, that month is not charged (tenant is not there for the period).
- **Due day change forgotten gap.** After a due-day change the app should remind the member that the transition period may need a custom debt.

**Open questions**

None — all decided.
