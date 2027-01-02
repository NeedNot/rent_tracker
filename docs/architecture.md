# Backend and data layer

A design for the whole app, written on 2027-01-01 and changed the same day after the decisions in section 8. Nothing in it is built yet. It replaces the fixes that `UI_STUBS.md` suggests one screen at a time.

In short:

- The server works out a tenant's whole statement in one place, and every screen shows that.
- One screen makes one request. Every save answers with the new statement, so nothing is fetched again.
- An audit log keeps every action for 30 days, for Activity and Undo. What has to last longer, such as "Added by Ana", is stored with the payment itself.
- Access is checked in one file, on the group or tenant in the address. Who you are is decided in one other file.
- Hono, D1, Drizzle and React Query stay. I found no problem with any of them.

## 1. What's wrong today

**The same facts are worked out twice.**

- The worker matches payments to charges (`worker/utils/ledger.ts:99`). The browser does it again (`src/features/ledger/types/rent-history.ts:85`), because the API doesn't say what each payment covered.
- The two already differ. I ran both with $1,550 rent, due since November, and one $1,550 credit for December. The API pays November with it, the browser December.
- After a save, the browser guesses the new balance from the old one (`src/features/payments/api/use-payment-actions.ts:50`). If someone else saved something in between, the message is wrong.

**Too many requests.** Measured with 5 groups and 26 tenants: Groups makes 86, Group opened directly 85, Tenant 8. `src/features/tenants/api/get-units.ts` loads three things for every tenant, and Group does this for every group because it uses the totals of all of them.

**Saves that can stop halfway.**

- A new tenant is two requests, and the tenant is deleted again if the second fails (`src/features/tenants/api/create-tenant.ts:35`).
- Saving leases is a series of requests. If one fails, putting things back can fail too, silently (`src/features/leases/api/save-leases.ts:69`).

**Things that are forgotten or stored in the wrong place.**

- Answers to questions and the reasons for cancelling live in the browser's memory until the page reloads (`late-fee-answers.ts:8`, `payment-log.ts:12`).
- A tenant's `name` is really the unit. Venmo is a note on an "other" payment.
- Nobody's name is stored anywhere, so "Added by Ana" can't be shown.

**Access and accounts.**

- `worker/db/access.ts` is meant to be the one place for access, but `worker/api/routes/groups.ts` checks the owner itself four times (lines 38, 50, 67 and 80).
- `worker/api/middleware/auth.ts:4` makes everyone the same user.

**Small mistakes that follow from this.**

- A tenant who only owes a $120 charge gets a card that says "$1,550 paid so far, 5 days since rent was due." I checked this with `unpaidReason`.
- Groups counts days late with the date on your phone, not the group's date (`src/app/routes/groups.tsx:19`).
- A charge for next month already counts in the API. The browser takes it out again (`src/features/ledger/api/get-ledger.ts:16`).

**Code no screen uses:** `tenant-summary.ts`, `payment-detail.ts`, `lease-draft.ts`, `lease-slot.ts`, `contact-draft.ts`, `deposit-draft.ts`, `rules-draft.ts`, `charge-type.ts`, `changed-fields.ts`, `hundredths.ts`, and `useTenants`, `recentMonths` and `groupLedgerByMonth`.

## The rule for server and client

Your starting rule holds. I'd make it a bit sharper:

- **Server:** decides every fact about money, dates and status, once.
- **Client:** words, formats, sorts, filters and counts those facts. It may add up amounts that are on the screen ("Total shown"), but never works out a new fact.
- **Both:** one function in a new `shared/` folder, for what has to show before it is saved.
- **Filters** run in the browser when it has the whole list. Activity comes in pages, so its filter runs on the server.

### Where the statement is worked out

| Option                                | For                                               | Against                                                                                        |
| ------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **A. Server, each time it's asked**   | Always right, one place, also works for reminders | Uses a little computing time on every request                                                  |
| B. One shared function in the browser | Same function for everyone                        | Groups would have to download every payment of every tenant, and reminders need it server side |
| C. Store balances and statuses        | Fastest to read                                   | Rent turns due and late overnight without a save, so stored answers go stale                   |

**Pick: A.** It's fast enough. For 22 tenants with 3 years of payments, today's ledger takes 5 to 8 ms. A trial version with plain text dates took 1.5 to 3 ms with the same balances, and about 7 ms for 100 tenants with 5 years. That was on this computer, not on Cloudflare, where the free plan allows 10 ms per request. `temporal-polyfill` can go with it.

## 2. The data model

**Stored:** what a person typed, chose or answered. **Computed:** everything that follows from it, such as rent charges, balances, statuses and lateness.

### Tables

`?` means it can be empty. Every `createdAt` and `at` is a UTC time. Every other date is a plain day in the group's time zone.

| Table             | Columns                                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accounts`        | `id`, `name`, `email` (unique), `createdAt`                                                                                                                                     |
| `groups`          | `id`, `ownerId`, `name`, `address?`, `timeZone`, `paymentOrder`, `lateFeeAmount`, `lateFeeUnit`, `graceDays`, `archivedAt?`, `notifiedOn?`, `createdAt`                         |
| `members`         | `groupId` + `accountId` (key), `joinedAt`, `removedAt?`                                                                                                                         |
| `invitations`     | `id`, `groupId`, `email`, `invitedBy`, `sentAt`, `status` (waiting, accepted, declined, cancelled)                                                                              |
| `tenants`         | `id`, `groupId`, `unit`, `name`, `email?`, `phone?`, `note?`, `depositCents?`, `paymentOrder`, `lateFeeAmount`, `lateFeeUnit`, `graceDays`, `archivedAt?`, `createdAt`          |
| `past_grace_days` | `tenantId` + `untilMonth` (key), `graceDays`                                                                                                                                    |
| `leases`          | `tenantId` + `firstMonth` (key), `lastDay?`, `rentCents`, `dueDay`                                                                                                              |
| `month_prices`    | `tenantId` + `month` (key), `rentCents`                                                                                                                                         |
| `payments`        | `id`, `tenantId`, `amountCents`, `paidOn`, `method` (Venmo added), `note?`, `createdBy`, `createdAt`, `editedBy?`, `editedAt?`, `cancelReason?`, `cancelledBy?`, `cancelledAt?` |
| `charges`         | `id`, `tenantId`, `amountCents`, `chargedOn`, `lateFeeMonth?`, `note?`, `createdBy`, `createdAt`                                                                                |
| `answers`         | `tenantId` + `kind` + `month` (key), `amountCents?`, `accountId`, `at`                                                                                                          |
| `audit_log`       | `id`, `at`, `groupId`, `accountId`, `type`, `tenantId?`, `subjectId?`, `before?`, `after?`                                                                                      |
| `devices`         | `id`, `accountId`, `endpoint` (unique), `keys`, `newlyLate`, `mondaySummary`, `mutedGroupIds`, `createdAt`                                                                      |

Why these look the way they do:

- **Groups:** settings are columns, not JSON. They save one at a time, and writing a whole JSON value could undo what someone else just changed.
- **The owner** is a column on the group, so there is always exactly one. Everyone else in `members` is a manager.
- **Members** who are removed keep their row with `removedAt`. That's how the app can say "Someone removed you from Oak Lane Triplex". Someone who leaves on their own loses the row.
- **Payment order, late fee and days of grace** are set per tenant. The group's are only what new tenants start with.
- **Payments:** `cancelReason` replaces `status`. Empty means it counts. Bounced is just one of the reasons.
- **Deleted payments and charges** are really gone from their tables. Only the audit log still has them, for 30 days. A cancelled payment stays on the ledger, crossed out.
- **A charge can be dated in the future, a payment can't.** Until its day a charge counts for nothing: not the balance, the group's totals or what a payment covers. Nothing has to run on that day, because the statement is worked out each time with the group's date.
- **Charges:** `lateFeeMonth` replaces `type`, `forMonth` and `cancelled`. If it's filled in, the charge is a late fee. The database allows one late fee per tenant per month, so two people who both tap "Add late fee" can't add two.
- **No credit payments.** A price per month replaces them, as decided.
- **Invitations** allow one waiting invitation per email and group.

### Leases by month

| Option                                         | For                                                                                 | Against                                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **A. First month, and a last day**             | Matches "leases run by whole months", and the key itself allows one start per month | The columns change                                                                             |
| B. Keep first day, `closedByLeaseId`, triggers | No change to the table                                                              | Keeps about 200 lines that close and reopen leases, and rules for starts the editor can't make |

**Pick: A.** All leases of a tenant are saved together, so one check covers it: no two leases share a month. The triggers, `closedByLeaseId` and lease ids all go. If two people edit the same leases at once, the last save wins, and the audit log still has the earlier list.

### Price per month

A row in `month_prices` is the whole feature. Removing it puts the usual rent back.

- **The reason isn't stored.** "20 of 31 days" shows when the price equals what the leases suggest for that month. Otherwise it only says "usually $1,550".
- **When the leases change,** a price that came from the old suggestion goes away with it. Otherwise a tenant who stays after all would keep a cheap December that nobody notices. Prices typed in by hand stay. Prices for months without a lease are removed.
- **A price of $0** makes the month read "No rent", and it keeps "See details" so it can be changed back.

### Days of grace

New days of grace count for every month that isn't paid in full. So an unpaid month can become late, or stop being late. A month that is paid stays as it was.

Your two ideas, and two others:

| Option                                                   | For                                                 | Against                                                                                             |
| -------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **A. Keep the old number for the paid months**           | One small row per change, and none for most tenants | One more table                                                                                      |
| B. A list of months to leave alone (your first idea)     | Easy to picture                                     | A row for every month, and each change has to work out which months to add                          |
| C. A log of each change with its time (your second idea) | Full history                                        | Each month has to be matched to a time. The audit log can't do it, because it forgets after 30 days |
| D. The days of grace with every month                    | Simple to read                                      | Months aren't stored. Something would have to write a row per tenant every month                    |

**Pick: A.** It's your second idea, but by month instead of by time. It works because rent is always paid oldest month first, so the paid months are all months up to a certain one.

- The tenant has the current number. Changing it from 5 to 3 while November is the last paid month also writes one row: "until November 2026: 5 days".
- To know the days of grace for a month, take the first row that reaches it. Without one, it's the current number.
- If payments were cancelled or deleted since an earlier change, the rows for months that are unpaid again go, so those months follow the new number too.
- It costs almost nothing. Someone who changes it every year for ten years has ten rows, and they are read together with the rest.
- If the payment order changes in the same save, the paid months are worked out with the new order.

If a month stops being late and already has a late fee, the app asks "This late fee may not apply", as it does today.

The late fee itself doesn't need this. A fee that was added keeps its own amount, so a new amount only changes what the app suggests.

### Who did what

Two different needs:

- **Forever:** who added, last edited and cancelled a payment. A payment from two years ago still says "Added by Ana Lopez".
- **For 30 days:** everything anyone did, like Discord's audit log.

So the first is stored on the payment, and the second in `audit_log`. Nothing else depends on the log, so old entries can go without anything breaking.

**The audit log**

- Every save that changes something in a group writes one entry, together with the change, all or nothing.
- An entry says who did what, to whom and when, with the fields that changed, before and after.
- Nobody can change or remove an entry. Undo adds an entry of its own.
- Entries belong to the group where it happened. After a tenant moves, the old group still has the entries from before.
- A daily job deletes what is older than 30 days. The app never shows older entries, even if the job is late.
- It can be filtered by person, by kind of action and by group.

What it records:

- **Money:** payment added, edited, cancelled, restored, deleted. Charge or late fee added, deleted. Price of a month changed. Leases changed.
- **Tenants:** added, details changed, archived, brought back, moved (in both groups).
- **Group:** created, settings changed, archived, brought back, new owner.
- **People:** invited, invitation sent again or cancelled, joined, left, removed.

**Answers** ("Not now", "Keep it", "Keep $1,550") have their own small table. They must not come back after 30 days, and everyone in the group shares them. They change nothing, so the log leaves them out. A question about a lower price comes back if the amount changes. Deleting a late fee also counts as "Not now" for that month, or the app would ask to add it again right away. Undo takes both back.

**Undo**

| Option                                                    | For                             | Against                                                                                                             |
| --------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **A. The server puts back what the log entry had before** | Everything is exactly as it was | One more endpoint                                                                                                   |
| B. The browser sends the opposite                         | Works today                     | Undoing an edit leaves "Edited by Ana". Undoing a deleted charge adds it again in your name, with a new date and id |

**Pick: A.** You can undo only your own action, only while it's the latest on that payment, charge or month, and only for ten minutes. The bar with Undo shows for ten seconds.

### What Reports will need

Reports can't use the audit log, because it forgets. They don't need to:

- Collected, due and late fees per month come from payments, leases, prices and charges. Nothing in the app deletes a tenant or a group.
- "Paid late" stays right for past months, because paid months keep their days of grace.
- Gone after 30 days: payments, charges and late fees that were deleted, and how a payment or lease was before an edit.
- After a move, a tenant's whole history counts for the new group.

### Accounts for now

`auth.ts` stays the one place that decides who you are. It reads a cookie with an account id, and without one you are Sam. Real sign-in replaces that file and nothing else.

- The seed script makes Sam, Ana, Jordan and Casey, and groups they share. Casey gets an invitation once those exist.
- A switcher on the `/dev` page sets the cookie and reloads, so no data of the last account stays behind.

### Access

One file, `worker/api/middleware/access.ts`, runs for everything under `/groups/:groupId` and `/tenants/:tenantId`. It loads the group, checks the membership and passes the group and your role on. Every address that touches a payment, charge or lease starts with its tenant, so a new route can't forget the check.

- Not a member: 404, as now. Removed: 403 with the group's name.
- `/payments`, `/charges`, `/ledger` and `/leases` don't have the tenant in their address until steps 3 and 6 move them. They check the same rule inside their queries, and someone who was removed gets 404 there. `canAccessTenant` goes with them.
- Custom access later: the same file gets a second argument, such as `payments`, and `members` gets a column.

There are two roles. Managers can do everything that isn't destructive for the group or its invitations:

|                                                 | Owner                 | Manager |
| ----------------------------------------------- | --------------------- | ------- |
| Payments, charges, leases, prices               | Yes                   | Yes     |
| Add, edit, archive, bring back and move tenants | Yes                   | Yes     |
| Group settings                                  | Yes                   | Yes     |
| Invite someone, send an invitation again        | Yes                   | Yes     |
| Cancel an invitation                            | Yes                   | No      |
| Remove someone                                  | Yes                   | No      |
| Archive the group, or bring it back             | Yes                   | No      |
| Hand over the group                             | Yes                   | No      |
| Leave                                           | After handing it over | Yes     |

The same file has the check for the owner. The app hides what you can't do, and the server refuses it.

## 3. Every computed value

"Shared" is one function in `shared/`, used by both sides.

### Statement

| Value                                            | Now                                                                          | Should be | Why                                                                             |
| ------------------------------------------------ | ---------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------- |
| Balance, and the balance after each entry        | `worker/utils/ledger.ts:126`, corrected in `get-ledger.ts:16`                | Server    | A fact. A charge counts from its day on, one rule for all                       |
| What each payment covered                        | `ledger.ts:99` and `rent-history.ts:85`                                      | Server    | Done twice today                                                                |
| Open charges, what the balance is made of        | `rent-history.ts`                                                            | Server    | Follows from the line above                                                     |
| Rent charges per month, also coming ones         | `ledger.ts` `dueDates`, `rent-history.ts:54`, `lease-months.ts:33`           | Shared    | Done three times. The lease editor needs it before saving                       |
| Due date in a month (the 31st in February)       | `ledger.ts` `dueDates`, `new-lease.ts:53`                                    | Shared    | Forms show it before saving                                                     |
| The day rent turns late                          | `ledger.ts:200`, `new-lease.ts:60`                                           | Shared    | Forms show it before saving. The server passes the days of grace that month had |
| Is the tenant late                               | `ledger.ts:200`                                                              | Server    | A fact. Always no for an archived tenant                                        |
| Month: paid, left, paid on, late fee             | `rent-history.ts`                                                            | Server    | A fact                                                                          |
| Month status, and whether it was late            | `rent-month.ts:51`, `:65`                                                    | Server    | The late fee rules depend on it                                                 |
| Month can have a late fee                        | `charge-draft.ts` `lateFeeMonths`                                            | Server    | The save checks the same thing                                                  |
| "9 of 12 on time"                                | `rent-month.ts` `yearSummary`                                                | Client    | Counts statuses                                                                 |
| Calendar cells, captions, month sentences        | `rent-month.ts`                                                              | Client    | Layout and wording                                                              |
| Which month or year to open first                | `firstMonthToShow`, `monthToShowIn`                                          | Client    | Only about the screen                                                           |
| Lines on the Month sheet                         | `month-statement.ts`                                                         | Client    | Arranges entries. "Still owed" comes from the server                            |
| Names and notes of entries                       | `ledger-entry.ts`, `payment-log.ts`, `payment-method.ts`, `cancel-reason.ts` | Client    | Wording                                                                         |
| Ledger filter and how many entries show          | `ledger-month.ts` `recentEntries`                                            | Client    | It has the whole list                                                           |
| Where a payment went, and "Credit, not used yet" | `payment-parts.ts`                                                           | Client    | Lists the server's parts. The server also sends what's unused                   |
| Which sheet opens                                | `statement-sheet.ts`, `statement.ts`                                         | Client    | Only about the screen                                                           |

### Balances in words and previews

| Value                                   | Now                                                                                                                             | Should be | Why                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------- |
| "Covers January and $450 of February"   | `balance.ts`, `balance-words.ts`                                                                                                | Client    | Words the server's months                                                                            |
| Balance after something was saved       | `use-payment-actions.ts:50`, `:57`, `:63`, `add-charge-sheet.tsx:51`, `record-payment-sheet.tsx:36`                             | Server    | The save returns it                                                                                  |
| Balance before saving ("will owe $100") | `charge-form.tsx:125`, `edit-payment-form.tsx:46`, `payment-sheet.tsx:93`, `record-payment-form.tsx:87`, `repeat-payment.ts:53` | Client    | One plus or minus on the server's balance. The order payments are applied in never changes the total |
| "Did you already record this?"          | `repeat-payment.ts` `findRepeat`                                                                                                | Client    | A warning about something not saved yet. The name comes with the entry                               |
| Form checks and what forms send         | `payment-draft.ts`, `charge-draft.ts`, `tenant-draft.ts`, `group-draft.ts`, `new-lease.ts`                                      | Client    | Not saved yet. The server still checks what it gets                                                  |

### Groups and tenants

| Value                                         | Now                                              | Should be | Why                                                                                 |
| --------------------------------------------- | ------------------------------------------------ | --------- | ----------------------------------------------------------------------------------- |
| A tenant's row: rent, paid, balance, start    | `get-units.ts`                                   | Server    | Facts, and three requests per tenant today                                          |
| Row status, and whether they're behind        | `tenant-status.ts`                               | Server    | Groups, Group and the filters have to agree                                         |
| Totals of a group                             | `get-group-summaries.ts`, `unit.ts` `sumUnits`   | Shared    | The server sums a group, the client sums what a filter shows                        |
| Totals of all groups                          | `group-summary.ts` `sumGroups`                   | Shared    | Same function                                                                       |
| Who hasn't paid, longest overdue first        | `get-unpaid-tenants.ts`                          | Server    | Reminders need the same list                                                        |
| "Nothing paid yet, 5 days since rent was due" | `unpaid-tenant.ts`                               | Client    | Wording, but from the group's date and the kind of charge that's owed               |
| Order of the units                            | `unit.ts` `compareUnits`                         | Server    | The list arrives in order                                                           |
| Filters and search                            | `unit-filter.ts`, `group-filter.ts`              | Client    | It has the whole list                                                               |
| Today's date                                  | `time-zone.ts` `todayIn`, `date.ts` `localToday` | Server    | The group's date, sent with every answer. The month above Groups stays your phone's |
| List of time zones                            | `time-zone.ts`                                   | Client    | A choice in a form                                                                  |
| Day a past tenant left, what they still owe   | `past-tenant.ts`, empty today                    | Server    | A fact                                                                              |

### Late fees and charges

| Value                                            | Now                                      | Should be | Why                                                 |
| ------------------------------------------------ | ---------------------------------------- | --------- | --------------------------------------------------- |
| Amount of a late fee                             | `src/utils/late-fee.ts`                  | Shared    | Filled in by the form, and in the server's question |
| Whether to ask "Add the late fee?"               | `late-fee-question.ts` `lateFeeQuestion` | Server    | Two people should see the same question             |
| Late fees that may not apply, and why            | `late-fee-question.ts` `lateFeesInDoubt` | Server    | Same. The client words the reason                   |
| The amount and text of a charge for days between | `charge-draft.ts` `daysChargeDraft`      | Client    | A suggestion in a form                              |

### Leases and prices

| Value                                               | Now                                                | Should be | Why                                                             |
| --------------------------------------------------- | -------------------------------------------------- | --------- | --------------------------------------------------------------- |
| First month of a lease                              | `lease-months.ts` `firstMonthOf`                   | Stored    | It's what the landlord picks                                    |
| Last month of a lease                               | `lease-months.ts` `lastMonthOf`                    | Shared    | The editor needs it before saving                               |
| Leases that share a month                           | Database triggers                                  | Shared    | The server refuses them. The editor can't make them             |
| Moving, cutting and adding leases in the editor     | `lease-plan.ts`, `lease-grid.ts`, `lease-color.ts` | Client    | Not saved yet                                                   |
| "This changes past months"                          | `lease-plan.ts` `changesPast`                      | Client    | A warning before saving, with the shared rent charges           |
| Lower price for a last month, and its reason        | `loose-ends.ts` `daysLeft`                         | Shared    | The server asks and gives the reason. Gains the earlier due day |
| Days not covered by a later due day                 | `loose-ends.ts` `daysNotCovered`                   | Shared    | The client fills in Add charge after saving                     |
| Timeline, progress, months left, gaps               | `lease-timeline.ts`                                | Client    | Display                                                         |
| Which lease the page leads with, its terms in words | `rent-overview.ts`, `lease-details.ts`             | Client    | Display                                                         |
| "First charge: $1,525 on Jan 1"                     | `new-lease.ts`                                     | Client    | Wording, with the shared dates                                  |
| The leases after archiving a tenant or a group      | Not built                                          | Shared    | The sheet shows the last day before saving                      |

### Not built yet

| Value                                  | Should be | Why                                                                               |
| -------------------------------------- | --------- | --------------------------------------------------------------------------------- |
| Balance after a move                   | Client    | Always the same: the tenant keeps their late fee, days of grace and payment order |
| Who gains and loses access with a move | Client    | Compares two lists of people it already has                                       |
| Audit log entries                      | Server    | In pages, with the fields that changed. The client words them                     |
| Newly late rent and the Monday summary | Server    | Runs while no app is open                                                         |
| Rent roll, statement PDF, payments CSV | Client    | The same data as the screens, in another form                                     |

## 4. The API

Three rules:

1. One screen, one request.
2. Everything under `/tenants/:tenantId` that saves returns the tenant's new statement and the id of the log entry, to undo it with.
3. Everything under `/groups/:groupId` that saves returns the group again. A new tenant's id comes with it, and leaving a group returns nothing.

The alternative to big answers is many small endpoints. Those can be reused more freely, but they bring back the loading order, half-loaded screens and refetching we have now. Most screens about a tenant need nearly all of the statement anyway.

### Reading

| Endpoint                                     | Returns                                                                                                                | Used by                                                                                        |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `GET /groups`                                | Groups with totals, unit count, days of grace and today's date. Unpaid tenants. Archived groups. Number of invitations | Groups, Archived groups, Account, Move, Notifications                                          |
| `GET /groups/:groupId`                       | Settings, your role, today's date, totals, tenant rows, past tenants, people, waiting invitations                      | Group, New tenant, Past tenants, Group settings, People, Person, Move, Leave, Archive group    |
| `GET /tenants/:tenantId`                     | The statement, below                                                                                                   | Tenant, Ledger, Rent and lease, Edit leases, Past tenant, Month and every sheet about a tenant |
| `GET /activity?person=&type=&group=&before=` | 50 log entries, newest first, from your groups                                                                         | Activity                                                                                       |
| `GET /invitations`                           | For you, and sent by you                                                                                               | Invitations, Account                                                                           |
| `GET /account`                               | Id, name, email                                                                                                        | Account                                                                                        |
| `GET /devices/:deviceId`                     | This phone's switches                                                                                                  | Notifications                                                                                  |

The statement:

```ts
type Statement = {
  today: string
  group: { id: string; name: string }
  tenant: Tenant // unit, name, contact, note, deposit, late fee, days of grace, payment order, archivedAt
  leases: {
    firstMonth: string
    lastDay: string | null
    rentCents: number
    dueDay: number
  }[]
  balanceCents: number
  isLate: boolean
  entries: Entry[] // oldest first; a payment has what it covered, and who added, edited and cancelled it
  months: Month[] // up to December of next year, with status, price and reason, late fee, what's left
  openCharges: OpenCharge[]
  comingCharges: Charge[] // dated after today; dim in the ledger and not in the balance
  questions: Question[] // add a late fee, delete one, lower a price; in the order to ask
}
```

### Saving

| Endpoint                                                            | Does                                                                                                             | Used by                            |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `POST /groups`                                                      | New group with address. You become its owner                                                                     | New group                          |
| `PATCH /groups/:groupId`                                            | One or more settings                                                                                             | Group settings                     |
| `POST` and `DELETE /groups/:groupId/archive`                        | Archives the group with its tenants, brings it back with them. Owner only                                        | Archive group, Archived groups     |
| `POST /groups/:groupId/tenants`                                     | Tenant and first lease, all or nothing                                                                           | New tenant                         |
| `POST /groups/:groupId/invitations`                                 | Invites an email                                                                                                 | Invite someone                     |
| `POST …/invitations/:invitationId/resend`, `DELETE …/:invitationId` | Sends it again, or cancels it (owner only)                                                                       | People, Invitations                |
| `PUT /groups/:groupId/owner`                                        | Hands the group over. Owner only                                                                                 | Person                             |
| `DELETE /groups/:groupId/people/:accountId`                         | Removes someone (owner only), or you leave                                                                       | Person, Leave group                |
| `POST /invitations/:invitationId/accept`, `/decline`                | Joins the group or not. Only for the invited email                                                               | Invitation                         |
| `PATCH /tenants/:tenantId`                                          | Unit, contact, note, deposit, late fee, days of grace, payment order. A new payment order counts for every month | Edit details, Edit contact, Tenant |
| `PUT /tenants/:tenantId/leases`                                     | All leases at once, all or nothing                                                                               | Edit leases, Set up rent           |
| `PUT /tenants/:tenantId/prices/:month`                              | One month's price. `null` is the usual rent                                                                      | Edit price, Month, Rent and lease  |
| `POST /tenants/:tenantId/payments`                                  | Adds a payment, not dated after today                                                                            | Record payment                     |
| `PATCH /tenants/:tenantId/payments/:paymentId`                      | Edits it. A `cancelReason` cancels it, `null` restores it                                                        | Edit, Cancel and Restore payment   |
| `DELETE /tenants/:tenantId/payments/:paymentId`                     | Deletes it                                                                                                       | Delete payment                     |
| `POST /tenants/:tenantId/charges`                                   | Adds a charge or late fee. Refuses a late fee for a month that can't have one                                    | Add charge, the late fee question  |
| `DELETE /tenants/:tenantId/charges/:chargeId`                       | Deletes it                                                                                                       | Charge, the late fee question      |
| `POST /tenants/:tenantId/answers`                                   | Remembers a "no" to a question                                                                                   | Tenant, Ledger, Rent and lease     |
| `POST /tenants/:tenantId/undo/:entryId`                             | Undoes it, or 409 when it's too late                                                                             | The bar with Undo                  |
| `POST` and `DELETE /tenants/:tenantId/archive`                      | Archives and ends the lease. Brings back, and leaves the lease as it is                                          | Archive tenant, Past tenant        |
| `POST /tenants/:tenantId/move`                                      | To another group you're in. The tenant keeps their late fee, days of grace and payment order                     | Move                               |
| `PATCH /account`                                                    | Name                                                                                                             | Account                            |
| `PUT /devices`, `DELETE /devices/:deviceId`                         | This phone's switches, or off                                                                                    | Notifications                      |

**Goes away:** `/ledger`, `/leases`, `/payments` and `/charges` as addresses of their own, `GET /tenants`, `POST /tenants`, and deleting groups and tenants, which no screen does.

Sign-in, changing your email, deleting your account and sending invitation emails wait for real sign-in. Until then an invitation shows up when you switch to the account with that email.

### Archiving

**A tenant.** The last lease decides. If it has an end date, nothing changes. If not, it ends the day before the next due date: on Dec 21 with rent due the 1st, that is Dec 31. If it hasn't started yet, it's removed.

**A group.** Every tenant in it is archived by the same rule, all at once. So rent stops with this month, except for a lease with an end date, which runs until then.

**Bringing a group back** also brings back the tenants that were archived with it. They're the ones with the same `archivedAt` as the group. Tenants who were archived before that stay past tenants. They come back the way any archived tenant does: the lease stays ended, and rent starts again with a new lease.

### Notifications

A job runs every 15 minutes, because some time zones are 30 or 45 minutes off. For each group where it's between 9:00 and 10:00 and `notifiedOn` isn't today, it sets `notifiedOn` and sends at most one message per phone: newly late rent, and on Mondays who still owes. If one run fails before that, the next one picks it up. The service worker needs one small extra file for this, which the current setup can load (`importScripts`).

### Requests

| Screen                                   | Now                           | After               |
| ---------------------------------------- | ----------------------------- | ------------------- |
| Groups                                   | 86 (3 + groups + 3 × tenants) | 1                   |
| Group, opened directly                   | 85 (2 + groups + 3 × tenants) | 1                   |
| Group, from Groups within a minute       | 1                             | 1                   |
| Tenant                                   | 8, or 7 from Group            | 1                   |
| Ledger, Rent and lease                   | 8 opened directly             | 1, or 0 from Tenant |
| "Paid" on Groups, before the sheet opens | about 8 \*                    | 1                   |
| After saving a payment on Tenant         | about 5 more \*               | 0 more              |

Measured in Chrome on the local app with 5 groups and 26 tenants. \* Counted from the code, not measured.

## 5. The frontend data layer

### Hooks

| Hook today                                                                                                                                                                           | After                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `useGroups`, `useGroupSummaries`, `useUnpaidTenants`                                                                                                                                 | `useGroups`                                                                |
| `useGroup`, `useGroupDetails`, `useUnits`, `usePastTenants`                                                                                                                          | `useGroup`                                                                 |
| `useTenant`, `useLedger`, `useRentHistory`, `useLeases`, `usePaymentLogs`, `useLateFeeAnswers`, `useStatement`                                                                       | `useStatement`, one request                                                |
| `useTenants`                                                                                                                                                                         | Goes, unused                                                               |
| `useLedgerSave`                                                                                                                                                                      | `useTenantSave`, for everything that saves under a tenant                  |
| `useCreatePayment`, `useEditPayment`, `useCancelPayment`, `useRestorePayment`, `useCreateCharge`, `useDeleteLateFee` (becomes `useDeleteCharge`), `useUpdateTenant`, `useSaveLeases` | Stay, each a few lines on `useTenantSave`                                  |
| `useSaveLateFeeAnswer`                                                                                                                                                               | `useAnswer`, for all three questions                                       |
| `useCreateLease`, `updateLease`, `deleteLease`                                                                                                                                       | Go. `useSaveLeases` covers them                                            |
| `forgetLateFeeAnswer`, `withSavedMethod`, `withShownMethod`                                                                                                                          | Go                                                                         |
| `useLateFeeQuestion`                                                                                                                                                                 | `useQuestion`. Words the server's question and sends the answer            |
| `usePaymentActions`, `usePaidTenant`, `useCreateGroup`, `useCreateTenant`                                                                                                            | Stay, shorter                                                              |
| New                                                                                                                                                                                  | `useSaveGroup`, `useActivity`, `useInvitations`, `useAccount`, `useDevice` |

Types come from the API. The hand-written copies (`RentMonth`, `UnitStatement`, `GroupSummary`, `UnpaidTenant`, `PaymentLog`) go.

### After a save

`useTenantSave` does the same thing every time:

1. Stop any fetch of this statement that is still running, so an older answer can't replace the newer one.
2. Put the returned statement in place. Tenant, Ledger, Rent and the open sheet all change together.
3. Mark the groups and Activity as out of date. They load again when you go there, or right away if they're on screen.

The message and its Undo come from the same answer: the real new balance and the id of the log entry. `useSaveGroup` does the same for a group.

### Changes by someone else

Today nothing refreshes when you come back to the app. I'd turn on `refetchOnWindowFocus`: it will cost one request per screen instead of up to 86, and it also catches the new date after a night in your pocket. Live updates aren't needed for this.

## 6. Every row of `UI_STUBS.md`

| Stub                     | Result                       | By what                                                                                                                   |
| ------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `get-group-summaries.ts` | Changed                      | Totals come with `GET /groups` and `GET /groups/:groupId`. No endpoint of their own. "Without credits" falls away         |
| `get-unpaid-tenants.ts`  | Changed                      | In `GET /groups`. Also says what kind of charge is owed, so the card can't talk about rent when it's something else       |
| `get-group-details.ts`   | Solved                       | `groups.address`, in `GET /groups/:groupId`                                                                               |
| `get-units.ts`           | Changed                      | Tenant rows in `GET /groups/:groupId`, with a ready status. They're tenants, not units                                    |
| `get-past-tenants.ts`    | Changed                      | In `GET /groups/:groupId`. The day they left is the last day of their last lease                                          |
| `create-group.ts`        | Solved                       | `POST /groups` takes the address                                                                                          |
| `create-tenant.ts`       | Solved, other address        | `POST /groups/:groupId/tenants`. Contact fields are flat. The server copies the payment order from the group              |
| `get-tenant.ts`          | Solved                       | `tenants.unit` and `tenants.name`                                                                                         |
| `get-rent-history.ts`    | Changed                      | Months, open charges and what each payment covered are part of the statement. `creditCents` is gone, months have a status |
| `late-fee-answers.ts`    | Changed                      | The server decides the questions, so the answers aren't sent. `POST …/answers` saves one in `answers`, Undo removes it    |
| `saved-method.ts`        | Half solved, half not needed | Venmo is a method. Credit payments are gone, replaced by a price per month                                                |
| `payment-log.ts`         | Solved                       | Who and when are columns on the payment, and so is `cancelReason`                                                         |
| `repeat-payment.ts`      | Solved                       | The name comes with each payment. Finding the repeat stays in the browser                                                 |
| `save-leases.ts`         | Changed                      | `PUT /tenants/:tenantId/leases`, by month and without ids                                                                 |
| `get-ledger.ts`          | Solved                       | A charge counts from its day on. Until then it's in `comingCharges`, which the ledger shows dim                           |

## 7. Build order

Every step leaves the app working and is one review.

Until the app is released there is only one migration. A step that changes tables, marked **(reset)**, makes it again from the schema and starts the local database over with sample data. `npm run db:reset` does all of that. Drizzle doesn't know the lease triggers, so the script adds them until step 6 removes them. Migrations start to add up with the first release.

**For the screens that exist**

1. **Accounts and access (reset). Built 2027-01-01.** `accounts`, `members`, the access file with both roles, the switcher, the seed script, the `shared/` folder. The nine migrations become one, and `npm run db:reset` makes it. The app looks the same. To check: switch to Jordan and see only Jordan's groups.
2. **Everything in its own column (reset).** Unit and name, contact, group settings, address, Venmo, cancel reason, late fee month, who added, edited and cancelled. Credit payments go, so until step 6 the app offers nothing for a tenant who leaves mid-month. New tenant becomes one request. Solves 5 stubs.
3. **The statement on the server.** One function with tests: the ledger's, moved, plus the ones of `rent-history.ts`, which is deleted. Saving payments and charges moves under `/tenants/:tenantId` and returns the statement, with names. Leases follow in step 6, Undo and the late fee questions in step 5. This is the biggest step, and apart from the names the screens should look the same after it. Solves 4 stubs.
4. **Groups and Group in one request.** Also fixes the card for other charges. Solves 4 stubs.
5. **Audit log, Undo and questions (reset).** `audit_log` with its daily cleanup, Undo on the server, questions from the server with answers that last. Deleting payments and charges, with the new Charge sheet, because Undo needs the log for it. Charges still to come show dim in the ledger. Every later step adds its own actions to the log. Solves 1 stub.
6. **Leases by month and price per month (reset).** Saving leases at once, Edit price, the lower price questions, the earlier due day. Solves the last stub, and `UI_STUBS.md` goes.

**New screens**

7. **Tenant details (reset):** the More sheet, Edit contact, Edit details with payment order, and days of grace that leave paid months alone. The unused files of section 1 that this step doesn't need are deleted.
8. **Archive a tenant (reset):** Past tenants, past tenant, bring back.
9. **Group settings (reset):** every setting, archive a group with its tenants, Archived groups.
10. **People (reset):** invite, Invitations, hand over, remove, leave, "You're not in this group anymore".
11. **Move a tenant.** After People, because it shows who gains and loses access.
12. **Activity:** the audit log on a screen.
13. **Account and notifications (reset):** name, switches per phone, the job that sends them.
14. **Exports:** statement PDF and rent roll.

Reports and real sign-in come after this.

### What can be built side by side

Steps 1 to 6 go one after another, because each changes the tables and code of the one before. After step 6:

| Step                         | Waits for | Why                                                                          |
| ---------------------------- | --------- | ---------------------------------------------------------------------------- |
| 7 Tenant details             |           |                                                                              |
| 8 Archive a tenant           | 7         | "Archive tenant" is in the More sheet                                        |
| 9 Group settings             | 8         | Archiving a group archives its tenants                                       |
| 10 People                    |           | Its rows in Group settings come with step 9                                  |
| 11 Move a tenant             | 7, 10     | It's in the More sheet, and shows who gains and loses access                 |
| 12 Activity                  |           |                                                                              |
| 13 Account and notifications |           | Its rows for Invitations and Archived groups come with steps 10 and 9        |
| 14 Exports                   | 7, 9      | "Share statement" is in the More sheet, "Export rent roll" in Group settings |

So at most: 7, 10, 12 and 13 together, then 8 and 11, then 9, then 14. A row that leads to a screen that isn't there yet is left out, and whichever of the two steps lands last adds it.

## 8. Decisions

Decided on 2027-01-01:

1. **The log works like Discord's audit log**: every action, kept for 30 days.
2. **Payment order is set per tenant**, for fine control. The group's is what new tenants start with. A new order always counts for every month, without a question. Something finer can come later.
3. **One migration until the release**, made from scratch each time the tables change. The local database is reset with it.
4. **Two roles, Owner and Manager.** Managers can do everything that isn't destructive for the group or its invitations. The table under Access says what that means.
5. **A lower price you accepted goes away** when the lease's end changes.
6. **New days of grace don't change paid months.** Unpaid months follow the new number.
7. **Deleted late fees show in Activity**, for 30 days like everything else.
8. **Archiving a group archives its tenants**, which ends their leases. A lease with an end date runs until then. Bringing the group back brings them back without rent.
9. **A deployed site** needs nothing special for now.
10. **Payments and charges can be deleted.** Then they're gone from the ledger, and only Activity shows it, for 30 days.
11. **A charge can be dated in the future.** It shows dim in the ledger and doesn't count until its day. Add charge still opens after saving a later due day, filled in with that date.
12. **Someone who only owes a charge** gets a card that says so: "Owes $120 for Broken window."
13. **Bringing back a tenant asks first**, and says that they return without rent.
14. **Cancel payment stays next to Delete payment.** Cancelling keeps a bounced check on the ledger, crossed out.

### In the design file

All of this is drawn since 2027-01-01. The drawings with "What can they do?" are kept as "custom access, later", and "Recalculate past months?" is gone.
