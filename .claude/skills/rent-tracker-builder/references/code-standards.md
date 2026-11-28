# Code standards

Read this before writing the first file of a milestone. The goal is code a person can navigate and understand without
help: names carry the meaning, structure carries the design, and comments are rare.

## Comments

Comments rot silently; names and tests do not. So make the code say it.

- Do not comment what the code does. Rename or extract until it reads clearly: `clampDueDay(dueDay, month)` needs no comment, `// adjust day` does.
- Allowed comment: the *why* a reader could not guess. Examples already in this repo: a workaround for a library limitation, a platform constraint, a deliberate choice that looks wrong.
- No KDoc/TSDoc on obvious members, no section banners, no commented-out code, no changelog or "added for milestone N" notes, no TODO without an open question logged.
- Spec references belong in test names and the PR description, not scattered through the code.
- Run `scripts/comment_audit.py` before finishing. Delete every listed comment, or keep it only if it passes the "why" test, and name each kept one in the final report.

## Naming and structure

- Names reveal intent and domain: `allocatePayments`, `lateFeeSuggestion`, `RentPeriod`. Avoid `data`, `info`, `manager`, `helper`, `util`.
- Functions do one thing at one level of abstraction. When a function needs a comment to separate its steps, those steps are functions.
- Prefer early returns over nesting; keep nesting to two levels.
- No boolean flag parameters. Use a named type (`PaymentOrder.RentFirst`) or two functions.
- Replace magic numbers with named constants (detekt enforces it in Kotlin).
- One concept per file, named after it. When a file passes roughly 200 lines, look for the second concept inside it.
- Immutable by default: `val`, `readonly`, `const`, data classes, no shared mutable state.
- Make illegal states unrepresentable: sealed types and discriminated unions over nullable fields and status strings.
- Build only what the milestone asks. No speculative parameters, interfaces with one planned implementation, or generic frameworks. Three similar lines beat a premature abstraction.
- Follow the patterns already in the repo before inventing one. When two spots disagree, follow the spec, then the newer code.

## TypeScript (Convex, workers, tools)

- Format and lint with Biome (2 spaces, 120 columns). Run `npm run format` rather than hand-formatting.
- Every Convex function declares `args` and `returns` validators; `convex function-spec` feeds the Kotlin codegen, so a missing `returns` breaks the client models.
- Derive validators from shared shapes in `convex/validators.ts` (`.pick`, `.omit`, `.extend`) instead of redeclaring fields.
- The handler is an inline function whose first action is the access helper; the architecture lint rejects handlers passed by reference.
- Errors are `ConvexError({ code, message, details })` with the codes in area 8. Never swallow an error or turn it into a default.
- Money is whole cents; percentages use integer math. Validate with `Number.isSafeInteger` at every write.
- No hard deletes on payments, debts or rent terms; soft delete with `deletedAt`, `deletedBy`, `deleteReason`.
- Queries use `.withIndex` for every predicate the index can express. Where area 11 says a result comes whole (a tenant's ledger, a group's tenants), collecting an index range is the deliberate, specified choice. Elsewhere take a bound.
- Do not read the clock inside queries or the money engine; pass "today" in. `Date.now()` is fine in mutations.
- The money engine in `convex/engine/` is plain TypeScript: no Convex imports, no I/O, no clock, pure functions.
- Convex APIs change between versions. Before writing Convex code, read `convex/_generated/ai/guidelines.md` if it exists; otherwise use the `convex` skill or docs for the pinned version (see `package.json`) instead of memory.
- Verify, do not trust, a recalled API: check the installed types in `node_modules`.

## Kotlin (shared, androidApp)

- Everything lives in `commonMain`. No `android.*`, `java.*` or `javax.*` imports there; use `kotlinx-datetime`. Platform code is an implementation of a shared interface, registered in Koin; `expect`/`actual` only for one-line helpers.
- Layers: Screen (Composable) -> ViewModel -> repository interface (`domain/`) -> implementation (`data/`) -> Room + Backend. Composables never touch repositories; ViewModels never touch Room or Backend.
- Repositories return `Result<T, FeatureError>` (kotlin-result) with one sealed error type per feature. Nothing throws across a layer boundary.
- ViewModels: plain functions for user actions (`onSaveClicked()`), one `UiState` `StateFlow`, one-shot events through a `Channel`.
- User-facing text is a string resource wrapped in `UiText`; ViewModels never resolve resources. English only, US formats.
- Money is `Long` cents; format through `formatMoney`, always with cents, balances in words ("Owes $300.00"), never signs.
- Convex models are generated: never edit them; run `npm run codegen`. Only `data/` imports `model.*`; domain and presentation use domain models.
- Room is normalized and is the single source of truth; one server result is written in one transaction, replacing its scope.
- Features never import features; shared code moves to `core/`. The Konsist architecture test enforces this.
- Composables: stateless where possible, `modifier: Modifier = Modifier` as the first optional parameter, state hoisted to the ViewModel.
- Accessibility is part of done: 48 dp targets, content descriptions announced for calendar squares, layouts that survive 200% font scale.

## Tests

Code ships with tests for the layer it touches (area 15). Tests are documentation, so they follow the same readability bar:

- Name a test as the behavior: `rent due on the 31st falls on the last day of February`, not `test3`.
- Table-driven cases for the money engine, each with a fixed "today".
- A new Convex function adds its permission-matrix rows; a money-engine change adds at least one table case.
- Arrange / act / assert with no logic in the test body; shared setup in small named builders rather than copy-paste.
- Test the public contract of a unit, not its private steps.

## New dependencies and generated files

A library not named in the spec must be noted in the PR description (area 17); prefer the standard library or what the repo
already uses. Never edit generated files by hand (`convex/_generated`, `model/`, Room schemas).
