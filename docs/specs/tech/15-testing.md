## 15. Testing

Status: Agreed

**Test layers (decided)**

| Layer | Tool | What is tested |
| --- | --- | --- |
| Money engine (`convex/engine/`) | Vitest | Table-driven cases with a fixed "today": the product spec's worked examples (Rent first and By date), due days 29–31, move-in and move-out edges, grace periods, bounced and back-dated payments, rounding. Plus invariant checks over random ledgers: allocations never exceed a payment or a charge; balance = charges − payments. |
| Convex functions | Vitest + `convex-test` | Every mutation against an in-memory backend: validation, version conflicts, duplicate confirmations. A permission matrix generated from the product spec's table: every action × every level, expected allow or deny. |
| Architecture rules | Konsist-style source checks (Kotlin), a lint script (TypeScript) | No feature imports another feature; no Android imports in shared code; every Convex function calls an access helper; payments, debts and rent terms are never hard-deleted. |
| Kotlin repositories | kotlin-test, in-memory Room, a fake `Backend` | A server result replaces its scope in one transaction; pending payments sync, retry and reject correctly. |
| ViewModels | kotlin-test + Turbine, fake repositories | UiState for loading, offline, error and each user action. |
| ClientAuth | its own test suite in its own repo | Token caching, refresh, sign-out. |

**Required with every change (decided)**

- Code ships with tests for the layer it touches.
- A money-engine change adds at least one table case with a fixed "today".
- A new Convex function adds its permission-matrix rows.
- CI is green: all tests, architecture checks, and generated models up to date.
- No coverage percentage target; the required test types above are the bar.

**Screenshot tests (decided):** only the calendar grid and tenant state chips, every state in light and dark, including the color-blind icons (Roborazzi on Android).

**End-to-end tests (decided):** three Maestro flows run before each release, not on every change: sign in with a test account; log a payment and see the balance update; log a payment offline, reconnect, see it sync.

**Open questions**

None — all decided.
