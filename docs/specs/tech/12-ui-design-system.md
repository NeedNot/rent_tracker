## 12. UI & design system

Status: Agreed

**Screens** (decided)

- **Sign in** → email code entry → display name (first sign-in only).
- **Home:** group cards (name, total owed, tenant count, late count, archived debt) and pending invites to accept.
- **Group:** active tenant list (balance, next due date, Late / Owes / Paid up). An "Archived (3) · Owes $2,400.00" row sits at the top of the list (decided), so it is reachable without scrolling. Members and Settings are reached from a ⋮ menu in the group's top bar (decided).
- **Tenant:** balance split, state, late-fee reminder, 3 × 4 calendar with year arrows, ledger (bank-style, with Cancelled, Bounced and Edited labels), rent terms, details and deposit. Month detail opens from a calendar square.
- **Editors:** log payment, add late fee / custom debt, rent term, tenant details, move tenant, invite member, member permissions (with presets).
- **Account:** display name, app lock, notifications per group, sign out, request deletion.

<!-- not captured: embedded diagram 'navigation map · 4 levels from sign-in to tenant' -->

Home is the hub: a group is one tap away, a tenant two, and any editor or group screen three.

**Rules**

- Calendar states always pair a color with an icon or label, so they read without color (product spec).
- Money shows as words, never signs: "Owes $300", "Credit $300".

- **Visual base (decided):** Material 3 with a custom color theme. Missing pieces, such as the OTP field from 100-photos, are ported into `core/designsystem`.
- **Dark mode (decided):** follows the phone's system setting. Calendar state colors are picked to read in both themes, each paired with an icon.
- **Money always shows cents (decided)**, everywhere including home cards and list rows: "Owes $1,500.00".

- **Name and color (decided):** "Rent Tracker" as the working name; a teal brand color as the Material 3 theme seed, kept clearly apart from the calendar's green, amber and red.

- **Accessibility (decided):** layouts work at system font size up to 200%; every calendar square is announced, e.g. "March, partial, $500.00 owed"; touch targets at least 48 dp.
- **Language and formats (decided):** English only in v1, all text in string resources; US formats such as "$1,500.00" and "Mar 2, 2026". Times are shown in the phone's own time zone.

**Open questions**

None — all decided.
