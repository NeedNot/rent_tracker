## 1. Platform & languages

Status: Agreed

**Behavior**

- **UI (decided):** Compose Multiplatform with Material 3, one set of screens for Android and iOS.
- **Language (decided):** Kotlin for all app code — screens, ViewModels and data access — in shared code. The money math is not in the app; it runs on the server (see area 2). Swift only for the thin iOS shell: the app entry point, a small adapter that connects shared code to Convex's official Swift client (area 2), and Apple-only features where calling from Kotlin is awkward (Face ID, push registration, Sign in with Apple).
- **How it runs on iOS:** Kotlin compiles to native machine code. Compose draws its own UI (like Flutter) instead of using UIKit's built-in buttons and lists. It is not a web view. Native UIKit or SwiftUI views can be embedded where one is needed, such as a system picker.
- **Launch order (decided):** Android first. The iOS target still compiles from day one so shared code never picks up Android-only code. iOS ships later, together with Sign in with Apple.
- **Minimum versions (decided):** Android 8.0 (API 26) and iOS 16.

**Edge cases & risks**

- Android-only code (`android.*`, `java.*`) slipping into shared code. Rule: CI builds the iOS target on every change, even before the iOS launch.
- Look and feel: the app shows the same Material design on iOS, so it will not look like a stock iOS app. Accepted for v1.
- iOS behaviors (swipe back, text selection, VoiceOver) are handled by Compose Multiplatform but must be checked on a real iPhone before the iOS launch.
- Platform features need a small per-platform implementation behind a shared interface: secure token storage, biometric lock, push, Google sign-in.

**Open questions**

None — all decided.
