## 4. Data model

Status: Agreed

**Behavior**

- **Money (decided):** whole cents in Convex's regular `number` type ($1,500.00 = `150000`). Every write rejects a value that is not a whole number of cents (`Number.isSafeInteger`). Amounts are always positive; whether money is owed or received comes from the table, never from a minus sign.
- **Rent charges are calculated, never stored (decided).** A rent charge exists for every period whose due date is on or before today in the group's time zone, worked out from the tenant's rent terms, move-in and move-out. No job writes them. A single month's rent cannot be edited or deleted; corrections go through rent terms or a custom debt.
- **Edits update the row in place (decided).** Old values are not kept; the row stores `lastEditedBy` and `lastEditedAt`, shown as "Edited by Sam · Mar 4". Balance math only ever reads current rows.
- **Dates (decided):** calendar dates as text `"2026-03-02"` (date received, debt date, move-in, move-out). Months as text `"2026-03"` (rent term start, late fee "for month"). Moments in time (when logged, last edited) as server timestamps in milliseconds; the phone's clock is never stored.

- **Rent terms can be deleted (decided):** a soft delete with a required reason, under the same permissions as editing (a term that has already started needs Full control on Rent terms). The tenant's first term can never be deleted.
- **Late-fee suggestions live on the phone (decided).** The server computes the suggestion (month and amount). Declining it is remembered only on that phone, and that month never asks again there; a new late month asks again. The server never records a decline, so there is no waive.
- **Indexes:** `tenants` by group + status; `rentTerms`, `payments`, `debts` by tenant; `payments` by clientId; `debts` by tenant + month; `memberships` by account and by group + account; `invites` by email and by group; `pushTokens` by account and by token; `notificationLog` by group + date; accounts by authSubject and by email.

**Tables** (Convex; every table also gets Convex's automatic `_id` and `_creationTime`)

| Table | Holds | Key fields |
| --- | --- | --- |
| `accounts` | A person who signs in | authSubject (the JWT sub), displayName, email, deletionRequestedAt, deletedAt |
| `groups` | A group of tenants and its settings | name, timeZone, paymentOrder, graceDays, lateFeeFlatCents, ownerId, archivedAt |
| `memberships` | An account's access to a group | groupId, accountId, one field per permission category (area 6), notificationsOn |
| `invites` | A pending email invite | groupId, email, permissions, invitedBy, expiresAt, acceptedAt, revokedAt |
| `tenants` | A unit or lease | groupId, name, contact name/phone/email, notes, depositCents, moveIn, moveOut, status, graceDaysOverride, lateFeeFlatOverrideCents, lastPaymentMethod |
| `rentTerms` | Amount and due day from a starting month | tenantId, startMonth, amountCents, dueDay |
| `payments` | Money received | tenantId, amountCents, dateReceived, method, note, clientId, loggedBy, bouncedAt |
| `debts` | Late fees and custom debts | tenantId, kind, amountCents, date, forMonth (late fees only), note, createdBy |
| `pushTokens` | A device that receives pushes | accountId, platform, token |
| `notificationLog` | One push per group per day | groupId, localDate |

**Rules and edge cases**

- Payments, debts and rent terms have soft-delete fields: `deletedAt`, `deletedBy`, `deleteReason`.
- Every editable row has a `version` number, raised on each edit, so two members editing the same row at once is detected (area 8).
- Tenant data hangs off `tenantId`, not `groupId`, so moving a tenant changes one field and all its entries follow.
- **Convex has no unique constraints.** Uniqueness is checked inside the write function, which is safe because each Convex mutation is one transaction. Rules: one active rent term per tenant per start month; one payment per offline `clientId`; one pending invite per group per email.
- Rows store account IDs (`loggedBy`, `createdBy`, `lastEditedBy`), never names or emails, so replacing a deleted account's name with "Deleted user" happens in one place (`accounts`).
- A text date is compared as text only in `YYYY-MM-DD` form; every write validates the format and that the date exists (no `"2026-02-30"`). Server-computed entities (tenantSummaries, calendarMonths, allocations) are never stored in Convex; queries compute them on every read, and only Room caches them.

**Open questions**

None — all decided. Permission fields on `memberships` are defined in area 6; how `accounts` links to the sign-in provider is defined in area 5.
