## Known risks & open questions

All review findings from 2026-11-10 are resolved and merged into their sections. Two items remain deferred:

| # | Item | Where |
| --- | --- | --- |
| 1 | How manual account recovery verifies identity — decide before launch | Accounts |
| 2 | Sign in with Apple / App Store login rules — before iOS launch | Accounts |

Other risks to keep in view:

- Rent stored as one editable number would corrupt history — use dated rent terms.
- "Never delete" vs privacy erasure — resolved by replacing names with "Deleted user" (see Accounts).
- A member granting more access than they hold.
- Floating-point money errors — store whole cents only.
