## 13. Notifications & scheduled jobs

Status: Agreed

**From the product spec:** one push type, "rent is late"; sent when tenants newly become late, plus a weekly reminder while anyone is late; at most one push per group per day; recipients are the owner and members who can log payments; can be muted per account per group; tapping opens the group's tenant list; invites go by email; tenants are never messaged.

**Behavior**

- **Android push: Firebase Cloud Messaging, messaging library only (decided).** The app includes `firebase-messaging` and nothing else from Firebase (no Analytics, no Crashlytics). It is small, about 158 KB in one published measurement ([MoEngage](https://www.moengage.com/docs/ja/developer-guide/android-sdk/performance/sdk-size-impact.md)), because delivery runs through Google Play services already on the phone. Android has no other route for background push on Play-services phones.
- **iOS push: decided at iOS launch.** iOS does not need Firebase: the server can send straight to Apple's push service (APNs) with an APNs key, or use FCM's iOS library. The shared code only sees a `PushTokens` interface, so either fits.
- **Timing (decided):** both pushes go out at 9:00 AM in the group's time zone; the weekly reminder on Mondays. Every member gets it at 9:00 AM group time, wherever they are (decided: simplest to build, one send per group). Accounts store no time zone; screens show times in the phone's own time zone. A Convex cron runs hourly and handles groups whose local time just reached 9:00. A tenant counts as newly late on the day after their grace period ends.
- **One per group per day:** the cron writes a `notificationLog` row (group, local date) before sending; an existing row means skip. A newly-late push replaces that Monday's weekly reminder.
- **Message:** "1st Street: 2 tenants just became late — 4 late in total, $4,200.00 owed." Weekly: "1st Street: 4 tenants are late, $4,200.00 owed." Tapping opens that group's tenant list.
- **Push tokens:** the app registers its token with `pushTokens.register` after sign-in and whenever it changes; tokens are removed on sign-out and when the push service reports them invalid.
- **Notification permission (decided):** asked after the person's first group is created or joined ("Get notified when rent is late?"), not on first launch.
- **Emails go through one central `email-worker` (decided)** on Cloudflare that owns the Email Service binding. The auth Worker calls it through a service binding for sign-in codes; Convex calls it over HTTPS with a shared secret for invites. Sender: `rent-tracker@hornor.com`.

- **Invite email (decided):** names the inviter and the group, and says to install Rent Tracker and sign in with this address. No deep link: the invite appears on Home after sign-in. Invites expire after 14 days.
- **Calls from Convex to the Workers carry a shared secret (decided):** a long random value stored as a Convex environment variable and as a Worker secret, sent in a header on every call. `email-worker` (invites) and `auth-worker` (deleting a Better Auth user) refuse any call without it, so nobody else can send email as `rent-tracker@hornor.com` or delete sign-ins.

**Open questions**

None — all decided. iOS push route is chosen at iOS launch.
