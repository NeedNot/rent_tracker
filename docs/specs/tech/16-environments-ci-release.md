## 16. Environments, CI & release

Status: Agreed

**Behavior**

- **CI on GitHub Actions** for every pull request: TypeScript tests (engine + Convex functions), Kotlin tests, architecture checks, generated-models freshness, Android build, and a compile of the iOS target.
- **Secrets** (Convex deploy keys, Cloudflare API token, Google client IDs, Sentry DSN, signing keys) live in GitHub Actions secrets and Cloudflare/Convex environment settings; never in the repository. Local values go in `local.properties` and `.dev.vars`, both git-ignored.
- **Android releases** go through Google Play's internal testing track first, then production, triggered by a version tag.

- **Two environments: dev and production (decided).** Each developer has their own Convex dev deployment and runs the Workers locally with `wrangler dev`. Testers use the production app with their own test groups. No staging copy in v1.
- **The repository is public (decided).** CI minutes are free, so the iOS target compiles on every pull request (macOS runner). Nothing secret is ever committed; pull requests from forks run without secrets.
- **Backend deploys automatically on merge to main (decided):** tests pass → `npx convex deploy` → `wrangler deploy` for `auth-worker`, `email-worker` and `backup-worker`. App releases stay manual (version tag).
- **The backend must keep working with the app already on phones.** Schema and function changes are additive: new fields are optional, nothing used by a released app is renamed or removed until that app version is retired. An `app.minimumVersion` query lets the server force an update screen when an old version truly cannot work.

- **App identifiers (decided):** Android `applicationId` and iOS bundle ID `net.neednot.renttracker`.

**Open questions**

None — all decided.
