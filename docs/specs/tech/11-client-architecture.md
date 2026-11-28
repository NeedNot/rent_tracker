## 11. Client architecture

Status: Agreed

**Already decided elsewhere:** per-feature `data / domain / presentation / di` layout (area 3); Koin; repository interfaces in `domain`; typed `kotlin-result` errors; Room as the single source of truth fed by Convex subscriptions (area 9).

**Behavior**

- **Layers:** Screen (Composable) → ViewModel → repository interface → repository implementation → Room + `Backend`. A Composable never touches a repository; a ViewModel never touches Room or `Backend` directly.
- **ViewModels** use the multiplatform androidx `ViewModel`, so the same class runs on Android and iOS.
- **Subscriptions follow the screen:** a repository opens its Convex subscription when its Room flow gains a collector and closes it 5 seconds after the last one leaves (`SharingStarted.WhileSubscribed(5000)`), so rotating or briefly switching apps does not drop it.
- **Navigation:** Navigation Compose (multiplatform) with `@Serializable` route classes in `core/navigation`; each feature registers its own graph; `app/` builds the root host.
- **Messages:** snackbars and toasts go through the shared `MessageDispatcher`, with text as `UiText`.

- **ViewModel pattern (decided): copy 100-photos.** Plain functions for user actions (`onSaveClicked()`), one `UiState` StateFlow the screen draws from, one-shot events (navigate back, show a dialog) through a `Channel`.
- **Room is normalized (decided).** One Room table per kind of thing, and each part of a screen observes its own small query: the tenant, its payments, its debts, its summary, its calendar months. No nested screen-sized objects. A ViewModel `combine`s the flows it needs into its `UiState`.
- **Server results are stored as their own tables too.** The money math stays on the server, so what it computes is cached like any other data: `tenantSummaries` (balance split, state, late-fee suggestion), `calendarMonths` (tenant, month, state, covered and owed amounts, fee marker), `allocations` (payment, charge, amount) for the month-detail screen.
- **One server result = one Room transaction.** A repository receives a Convex result and writes every table it touches in a single transaction, so the separate flows never show a half-updated mix. For the scope it covers (e.g. one tenant), it replaces rows rather than merging, so entries deleted on the server also disappear from Room.
- **Crash and error reporting (decided): Sentry**, behind the existing `Telemetry` interface (NoOp and Logcat versions kept for development and tests).

- **Three model kinds, each in its own layer (decided):** generated Convex models and Room entities in `data/`; domain models in `domain/`, which are what ViewModels and screens use. The database may store a different shape than the screen needs. Repositories hold the two mappings: Convex model → entity when writing a server result, entity → domain model when reading.
- **No paging for anything with a bounded size.** A tenant's whole ledger, rent terms and calendar come in one result (a tenant adds roughly 12–30 entries a year, and the balance needs all of them anyway). A group's tenant list, archived list and member list also load whole. For these, "replace the scope" removes anything deleted on the server.

**Open questions**

None — all decided.
