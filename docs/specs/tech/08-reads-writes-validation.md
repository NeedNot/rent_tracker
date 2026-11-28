## 8. Reads, writes & validation

Status: Agreed

**Behavior**

- **One query per screen (decided).** Each screen subscribes to one Convex query shaped for it, e.g. `tenants.screen(tenantId)` returns everything that screen shows, as flat entity lists (see "Queries return entities only" below). The whole screen updates as one, so its parts never disagree. Small helper queries are fine for pickers and forms.
- **Naming:** `<feature>.<verb>`, e.g. `payments.log`, `payments.edit`, `payments.delete`, `payments.restore`, `payments.markBounced`, `debts.addLateFee`, `rentTerms.add`, `tenants.move`.
- **Edit conflicts: the second save is rejected (decided).** Every editable row carries a `version` number. The edit form remembers the version it opened with and sends it on save as `expectedVersion`; the mutation compares it with the row's current version and, if they differ, saves nothing and returns `EditConflict` with who changed it. The app shows "Sam changed this payment while you were editing" and reloads the form with Sam's values. A version counter is used rather than a timestamp, because two edits can share a timestamp (decided); "last edited at" is still stored for display.
- **Why the order is reliable:** each Convex mutation runs as one serializable transaction, so two saves are never applied at the same moment. Whichever commits first raises the version; the other then sees the new version and is rejected. Because the edit screen is live, it can also show "Sam just changed this" before you press Save.
- **Duplicate warnings ask, then save (decided).** A payment within 3 days of a same-amount payment for the same tenant, or a second late fee for the same month, returns `NeedsConfirmation` with the matching entry; nothing is saved. The app asks "A similar payment was logged on Mar 2. Save anyway?" and Save resends the same request with `confirmed: true`, which goes through.
- **Validation split (decided):** the app checks every rule it can decide from the form alone: amount format and the $0.01–$1,000,000.00 range, due day 1–31, grace days 0–15, text length limits, required fields, and a last day on or after move-in. Each error shows under its own field, red, as soon as the typed value breaks the rule; a missing required field is flagged only after Save is pressed. Number fields accept only digits and money fields only digits, commas and a point. The server still checks every rule, plus those that need stored data (e.g. a rent term already starting in that month). A server ValidationFailed whose details name a field shows under that field; one without a field shows at the top of the form.
- **Retry safety:** every create carries a client-generated id (`clientId`); the server treats a repeat with the same id as the same request, so a retry after a dropped connection never logs twice.
- **Previews:** "which months change if you save" is a query that takes the proposed change as input and returns the before/after calendar; it writes nothing.
- **Errors:** mutations throw `ConvexError` with `{ code, message, details }`. Codes: `NotSignedIn`, `PermissionDenied`, `NotFound`, `ValidationFailed`, `EditConflict`, `NeedsConfirmation`, `TenantArchived`, `TenantMoved`. The app maps each code to its feature's sealed error type.

- **Queries return entities only (decided).** A screen's query returns flat lists of entities, one list per table, never nested screen objects: e.g. `tenants.screen(tenantId)` returns `{ tenants, rentTerms, payments, debts,`` tenantSummaries, calendarMonths, allocations }`. Ordering is done in Room by the entities' own fields (date received, creation time). Server-computed values are entities too (`tenantSummaries`, `calendarMonths`, `allocations`).

- **Calendar years (decided):** `tenants.screen` returns the current year's `calendarMonths`; other years load with `tenants.calendar(tenantId, year)` when the year arrows are used, and are cached in Room like everything else.
- **Home totals (decided):** `home.screen` runs the engine for every tenant in every group the member can see, on each read. Fine for v1; revisit if one member sees more than about 500 tenants.
- **Limits (decided):** amounts $0.01–$1,000,000.00; names and labels up to 100 characters; notes up to 2,000 characters.

**Open questions**

None — all decided.
