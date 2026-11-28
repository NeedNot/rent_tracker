## 5. Auth & sessions

Status: Agreed

**Requirements from the product spec:** Google sign-in or email one-time code (10 minutes, single use, limited guesses); no passwords; one email = one account across both methods; Sign in with Apple at iOS launch; optional biometric app lock; account deletion by manual request; lost email = manual recovery.

**Behavior**

- **Own auth server (decided):** [Better Auth](https://better-auth.com/) on a Cloudflare Worker, the same pattern as 100-photos (Better Auth issues JWTs, the backend checks them against a public key list). Clerk and Auth0 were rejected: Clerk's free plan caps sessions at 7 days (custom session length is a paid feature), which breaks "signed in until you sign out", and paid plans cost about $20–25+ per month.
- **Plugins:** email OTP sign-in (`type: "sign-in"`, 10-minute expiry, limited attempts); Google sign-in by ID token from Android's native Credential Manager, so no browser redirect ([Better Auth docs](https://better-auth.com/docs/beta/authentication/google)); the JWT plugin, which serves short-lived JWTs and a JWKS endpoint; Apple added at iOS launch. Accounts with the same verified email are linked.
- **Convex trusts the Worker** through a `customJwt` provider in `convex/auth.config.ts` (issuer, JWKS URL, `applicationID`, algorithm) ([Convex docs](https://docs.convex.dev/auth/advanced/custom-jwt)). Convex never talks to Better Auth's database.
- The JWT algorithm is ES256 with audience `rent-tracker`, because Convex cannot verify Better Auth's EdDSA default. Convex reads the issuer from its `AUTH_ISSUER` variable; with it unset, no provider is configured, so CI can still push.
- **On the phone:** the ClientAuth library (sign in, sign out, cached JWT with refresh, auth state as a Flow), released as better-auth-android and used on Android only for now (iOS will need its own implementation). It uses Ktor instead of Retrofit, kotlin-result errors, and token storage behind a SecureStorage interface (Keystore and DataStore on Android). The Android app plugs it into the official Convex client through Convex's `AuthProvider` interface; iOS does the same in Swift later.
- **First sign-in** creates a Convex `accounts` row keyed by the JWT `sub`. All app data references `accounts._id`.
- **Display name (decided):** defaults to the part of the email before the @ (`dalton.h@gmail.com` → `dalton.h`), editable any time. Not unique. Member emails are visible to everyone in the same group.
- **Session length (decided):** signed in until the member signs out or the session is revoked. JWTs stay short-lived and refresh silently from the long-lived session.
- **App lock (decided):** off by default; when on, asks for Face ID / fingerprint / device PIN on a cold start only. The setting is stored on the device, not the server.
- **Account deletion:** the team deletes the Better Auth user (which revokes sessions) and anonymizes the `accounts` row (name → "Deleted user", email removed). If that email signs up again later, it gets a new, empty account.

- **ClientAuth becomes its own library (decided).** It is split out of 100-photos-app into its own repository, released as better-auth-android (MIT, Android only for now, distributed through JitPack), and used by Rent Tracker now and by 100-photos-app when it migrates. It knows nothing about rent.
- **Code emails are sent with Cloudflare Email Service (decided)**, through one central `email-worker` that owns the email binding, so everything stays on Cloudflare (area 13). It requires the Workers Paid plan (about $5/month) and is in public beta ([Cloudflare docs](https://developers.cloudflare.com/email-service/)).

- **ClientAuth is an open-source project with versioned releases (decided).** rent-tracker depends on a released version. While changing both at once, a developer may build ClientAuth to Maven Local and point rent-tracker at it temporarily; that switch is never committed.
- **The auth Worker lives in rent-tracker (decided)** as `auth-worker/`, next to `convex/`. It holds the app-specific setup: Google client IDs, the code email's wording and sender, token settings. The ClientAuth repository stays phone-side only.
- **Domain (decided for now):** code emails come from `rent-tracker@hornor.com`; the Worker is served from a `hornor.com` subdomain (e.g. `auth.rent-tracker.hornor.com`). `hornor.com` must have its DNS on Cloudflare for Email Service. Both values are configuration, not code.

- **Token lifetimes (decided):** JWT 15 minutes; Better Auth session 1 year, extended on every use, so active members never sign in again.
- **Sign-in code limits (decided):** 6-digit code, valid 10 minutes; 3 wrong guesses cancel it; a new code can be requested after 60 seconds; at most 5 codes per hour per email.

**Edge cases & risks**

- We now own security-sensitive code: OTP rate limiting, signing-key storage and rotation, and token refresh. Better Auth handles the first two; the JWKS must keep old keys published until every token signed with them has expired.
- Cloudflare Email Service is in beta; its API may change before general availability. Sending lives only in email-worker so a change (or a switch to another provider) touches one place.
- If the Worker is down, nobody can sign in, and signed-in phones cannot refresh JWTs, so Convex calls fail once the current JWT expires.

**Open questions**

Open: (1) a failed sign-in-code email is reported to the app as sent, so the member waits out the 60-second wait for a code that never arrives; decide whether a failed send should release that wait. (2) Better Auth's per-IP rate limit (3 requests a minute on the code and code sign-in routes) could block many people behind one carrier address; decide the limits. Moving to a new domain later is a planned migration: Convex lists both the old and new issuer until every phone runs an app version that uses the new address. Still deferred from the product spec: how manual account recovery verifies identity (before launch) and Sign in with Apple (before iOS launch).
