## Accounts & authentication

**Status:** Agreed

**Behavior**

- **No passwords (decided).** Sign-in options: Sign in with Google, or enter an email address and type a one-time code sent to it. Sign in with Apple is planned for later.
- **One email = one account (decided).** Google sign-in and email-code sign-in with the same email address open the same account.
- **One-time codes (decided):** expire after 10 minutes, work only once, and limit guesses.
- An account has: display name, email, time zone, created date.
- One account can own and be a member of any number of groups.
- **No two-step login for now (decided).**
- **Optional app lock (decided):** a setting, off by default, that requires Face ID / fingerprint / device PIN when the app opens.
- **Account deletion is a manual request (decided).** The user requests deletion in the app; it is handled manually by the app team, not automatically.
  - Before deletion, ownership of any group they own must be transferred, unless those groups and tenants have already been deleted or transferred.
  - The account record persists with nothing personal left: name, email and contact info are removed.
  - **Their name is replaced with "Deleted user" everywhere**, including on past payments and edited entries. Financial records stay.
- **Lost email access (decided):** the account is recovered manually by the app team.

**Edge cases & risks**

- **Lost email access = lost account** until manual recovery. If a sole owner is locked out, nobody can manage their groups in the meantime.
- **Changing email address.** Needs a code sent to both the old and new address, or a manual request.
- **Apple App Store rules** may require Sign in with Apple or an equivalent option when Google sign-in is offered on iOS. Deferred until the iOS launch.
- **Ledger readability after deletion.** Several deleted members all show as "Deleted user", so the ledger can't tell them apart. Accepted trade-off for privacy.
- Invites sent to an email that has no account yet wait until that email signs up.

**Open questions**

- Manual recovery: how will identity be verified? (Deferred — decide before launch.) Also open: this spec gives each account a time zone, but the tech decision log (2026-11-11) says accounts store none; one of the two must change.
