## Area map

The tech spec has 18 areas. Areas 1 and 2 come first because every other area depends on the platform and the database.

| # | Area | Covers |
| --- | --- | --- |
| 1 | Platform & languages | Compose on Android and iOS, Kotlin vs Swift, what is shared |
| 2 | Backend & realtime database | Database choice, server logic, hosting |
| 3 | Project structure & shared code | Gradle modules, common vs platform code, dependency rules |
| 4 | Data model | Tables, columns, constraints, indexes |
| 5 | Auth & sessions | Google sign-in, email codes, tokens, app lock, account deletion |
| 6 | Permission enforcement | Where and how permissions are checked |
| 7 | Money engine | Balance, allocation, late status, calendar states, late-fee suggestion |
| 8 | Reads, writes & validation | Every query and command, payloads, errors, duplicate warnings |
| 9 | Realtime updates & caching | Live updates between members, local cache, Offline banner |
| 10 | Offline payment logging | Pending outbox, sync, rejection |
| 11 | Client architecture | Layers, state, DI, navigation, error handling |
| 12 | UI & design system | Screens, navigation map, components, accessibility, formatting |
| 13 | Notifications & scheduled jobs | Late push, weekly reminder, invite email |
| 14 | Ledger, cancelling & data safety | Ledger display, cancel and restore, backups, anonymizing |
| 15 | Testing | Engine, permissions, integration, UI tests |
| 16 | Environments, CI & release | Dev and production, CI, secrets, store releases |
| 17 | Rules for the coding agent | Conventions, forbidden patterns, definition of done |
| 18 | Build order | Milestones in the order to build them |
