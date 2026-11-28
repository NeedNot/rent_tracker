## Overview

This doc turns the product spec into build instructions a coding agent can follow without guessing. It is written area by area, like the product spec: each area is Draft, Discussing or Agreed, and the doc goes to the coding agent only when every area is Agreed.

**How a coding agent uses this doc**

- The [Rent Tracker — Product Spec](https://claude.ai/artifact/PAw9Djq7QXbvHgeMMbeGeU) says *what* the app does. This doc says *how* it is built. Read both before writing code.
- Behavior questions are answered by the product spec. Implementation questions are answered here. If the two disagree, or neither answers the question, stop and ask. Never pick silently.
- **Binding rules:** every rule marked (decided) and every forbidden pattern in area 17. If a rule looks wrong or does not fit, stop and ask (area 17); never deviate silently.
- When two areas of this doc disagree, the lower layer wins: Data model → Permission enforcement → Reads & writes → Client architecture → UI.

**In scope for v1**

- Accounts: Google sign-in and email one-time code, optional biometric app lock, manual deletion request.
- Groups, members, email invites, per-category permissions and presets, ownership transfer.
- Tenants, rent terms, payments, late fees, custom debts, bounced payments, cancel and restore.
- Computed balances, payment allocation, 12-month calendar, month detail, late-fee suggestion.
- A bank-style ledger per tenant: payments in, charges out; cancelled and bounced entries stay visible; edited entries show who edited them. No change log.
- One push notification type: rent is late.
- Offline payment logging; everything else read-only offline.

**Not in v1** — reports and export, receipt photos, messages to tenants, Sign in with Apple, the iOS release, a web app, currencies other than USD, two-step login, bulk undo, debt write-off.
