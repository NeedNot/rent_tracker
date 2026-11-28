## 2. Backend & realtime database

Status: Agreed

**Behavior**

- **Backend: Convex (decided).** Data lives in Convex tables. Query functions compute everything the app shows (balances, calendar, lists) in TypeScript, and Convex re-runs them and pushes the new result whenever their data changes. Every write is a Convex mutation, which runs as one transaction. The late-notification job is a Convex cron.
- **Realtime (decided):** a change by any member appears on every open screen in the same group near-instantly (target under 1 second), including permission changes. No pull-to-refresh needed.
- **Money math runs on the server, in TypeScript (decided).** Balances, allocation, late status, calendar states and "what will change" previews are computed by Convex functions. The app never computes money; it shows what the server returns. This works because offline is read-only and pending payments affect nothing (product spec).
- **Client libraries: only what Convex officially supports (decided).** Android uses the official Convex Android client ([docs](https://docs.convex.dev/client/android)). iOS will use the official Convex Swift client ([docs](https://docs.convex.dev/client/swift)). Shared Kotlin code never imports either; it talks to our own small `Backend` interface (subscribe, mutation, action, auth state). The Android app implements it with the Android client; at iOS launch, the Swift shell implements it with the Swift client.
- **Budget (decided):** free tiers while building; roughly $25–35 per month at launch.
- Considered and not chosen: Supabase (pushes raw row changes, not computed results) and an own backend on Cloudflare Durable Objects (sign-in, sync protocol and cross-group data all built by us).

**Edge cases & risks**

- **Sign-in provider.** The official mobile clients document Auth0 and Clerk as auth providers, plus custom OpenID Connect providers. Convex Auth is not documented for the Swift client ([open request](https://github.com/get-convex/convex-swift/issues/8)). Resolved in area 5: our own Better Auth Worker issues JWTs that Convex accepts as a custom JWT provider, and the Android client plugs in through its AuthProvider interface.
- **Numbers.** Convex's Android docs warn about number handling between Kotlin and Convex. Money is integer cents; the exact Convex type is set in area 4.
- Previews ("these months change if you save") need a server call, so they work online only. Matches the product spec: only payment logging works offline.
- Offline screens show the last server results cached on the phone, read-only.

**Open questions**

None — all decided.
