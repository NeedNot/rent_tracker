## 3. Project structure & shared code

Status: Agreed

**Behavior**

- **One repository (decided)** for backend and app, so a Convex function and the Kotlin code that calls it change in the same commit.
- **Generated Kotlin models (decided).** Every Convex function declares `args` and `returns` validators. `npx convex function-spec` lists them as JSON ([Convex CLI](https://docs.convex.dev/cli/reference/function-spec)); our script in `tools/codegen/` turns that into Kotlin `@Serializable` classes, one package per Convex file plus a `shared` package for types used by several files. Generated files are never edited by hand; CI fails if they are out of date.
- **Organized by feature (decided)**, using the per-feature layout from 100-photos-app: `data/`, `domain/`, `presentation/` (`navigation`, `screens`, `components`, `uistate`, `viewmodel`) and `di/`.
- **Adapted to run on Android and iOS (decided):** Koin instead of Hilt; `kotlinx-datetime` instead of `java.time`; no `android.*` or `java.*` imports in shared code; strings come from Compose Multiplatform resources, and ViewModels expose `UiText`, never resource lookups.
- **Domain layer (decided):** repository interfaces live in `domain/`, implementations in `data/`. Screens use domain models from `domain/`. Generated Convex models and Room entities stay in `data/`; repositories map Convex model → entity on write and entity → domain model on read (area 11). Use cases only when one action combines two or more repositories.
- **Typed errors (decided):** repositories return `kotlin-result` `Result<T, FeatureError>`; nothing throws across a layer boundary. Each feature has one sealed error type, e.g. `PaymentError.PossibleDuplicate`, `PermissionDenied`, `TenantArchived`, `Offline`.
- **Calendar lives inside the `tenants` feature (decided)**, since only the tenant screen shows it.
- **Platform code stays at the edges.** Everything lives in `commonMain`. `androidMain` and `iosMain` hold only implementations of shared interfaces (Backend, secure storage, biometric lock, push, Google sign-in), registered in Koin. Prefer an interface + Koin over `expect`/`actual` classes; use `expect`/`actual` only for one-line helpers.

**Layout (decided)** (three Gradle modules: `shared`, `androidApp`, `iosApp`)

```
rent-tracker/
  convex/
    schema.ts
    engine/                  # pure money math, unit-tested on its own
    groups.ts  tenants.ts  payments.ts  debts.ts  rentTerms.ts  members.ts  invites.ts
    pushTokens.ts  support.ts  app.ts  crons.ts  auth.config.ts
  auth-worker/               # Better Auth on Cloudflare Workers + D1 (area 5)
  email-worker/              # the only sender of email (area 13)
  backup-worker/             # nightly Convex export to R2 (area 14)
  shared/                    # Gradle module, Kotlin Multiplatform
    src/commonMain/kotlin/net/neednot/renttracker/
      core/
        backend/             # Backend interface: subscribe, mutation, action, auth state
        data/                # Room database, pending-payments queue, connectivity
        designsystem/        # theme, components, money and date formatting
        navigation/          # route definitions for every screen
        telemetry/           # Telemetry interface (NoOp, Logcat, Sentry)
        ui/                  # MessageDispatcher, UiText
      model/                 # generated Convex models, never edited by hand
        shared/  groups/  tenants/  payments/  debts/  members/
      feature/
        tenants/
          data/              # TenantRepositoryImpl, Room entities and DAOs, mappers
          domain/            # TenantRepository, domain models, TenantError, use cases if needed
          presentation/
            navigation/  screens/  components/  uistate/  viewmodel/
          di/                # Koin module
        auth/  home/  group/  payments/  debts/  members/  settings/  account/
      app/                   # Koin start-up, root navigation host
    src/androidMain/         # Android implementations of shared interfaces
    src/iosMain/             # iOS implementations (at iOS launch)
  androidApp/                # Gradle module: Application, MainActivity, official Convex Android client
  iosApp/                    # Xcode project at iOS launch: Swift entry point + Convex Swift client adapter
  tools/codegen/
```

**Boundary rules** (checked by an architecture test in CI)

- `feature.X` may import `core.*` and `model.*`, never `feature.Y`. To open another feature's screen, navigate to its route in `core.navigation`.
- `core` never imports `feature`.
- `model` imports nothing except kotlinx.serialization. Only data/ packages import model.*; domain and presentation never see Convex models.
- `presentation` imports its feature's `domain`, never its `data`.
- Code needed by two or more features moves into `core`.

**Open questions**

None — all decided. Three Gradle modules (decided); features can move into their own modules later if build times grow, without changing code inside them.
