## Payments ledger

**Status:** Agreed

**Behavior**

- **Payment entry fields:** amount paid, date received, method, note, who logged it (automatic), when it was logged (automatic).
- **Method is a tag only (decided):** cash, check, Zelle, Venmo, bank transfer, other. It changes no math or behavior. Defaults to the method last used for that tenant.
- Partial payments are normal entries with a smaller amount. Payments are not tied to a month (see Balance).
- The entry screen can also add a late fee for the most recent late month in the same save (see Balance → Late fees).
- **Bounced (decided):** a payment can be marked *Bounced*. It stays visible in the ledger with a Bounced label but no longer counts toward the balance. After marking, the app offers to add a bounced-check fee as a custom debt (optional, amount typed).
- **Refunds (decided):** no special type. Returning credit is recorded as a custom debt, e.g. a tenant with $300 credit gets a $300 custom debt (note "Refunded credit"), bringing the balance to $0.
- **Duplicate warning (decided):** when saving, if the same tenant already has a payment of the same amount within 3 days, the app asks "Possible duplicate — save anyway?"
- Entries are kept forever. "Delete" cancels the entry: it needs a reason, and the entry stays in the ledger crossed out as Cancelled, counting for nothing. "Edit" changes the entry in place and shows "Edited by Sam · Mar 4"; old values are not kept.
- **Restore (decided):** a cancelled entry is restored from the ledger itself, by permitted members. There is no Trash screen.
- **Not in v1:** receipt photos, receipts sent to tenants.

**Edge cases & risks**

- **Bounced payment makes a month late again.** Because the balance recalculates, the late-fee snackbar can appear for a month that previously looked paid. That is expected.
- **Date received vs date logged.** Late fees depend on the date received, but a back-dated entry could hide lateness. The ledger entry shows both dates.
- **Future-dated payments.** Block dates after today.
- **Editing a payment's amount** recalculates allocation and may change month colors (see Balance).

**Open questions**

None — all decided.
