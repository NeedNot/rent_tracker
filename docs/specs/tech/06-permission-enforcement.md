## 6. Permission enforcement

Status: Agreed

**Behavior**

- **Every Convex function checks access itself.** Convex has no database-level permission rules, so each query and mutation starts with one shared helper: `requireMember(ctx, groupId)` for reads, `requirePermission(ctx, groupId, category, level)` for writes. Functions outside a group call requireIdentity(ctx) (a valid sign-in only, used by accounts.ensure before the account row exists) or requireAccount(ctx) (the caller's own account). A function without one of these helpers fails an automated test (area 15).
- **Permission changes reach open screens automatically.** A query that checked a membership row re-runs when that row changes, so a downgrade or removal updates every open phone within the realtime target. Mutations re-check on every save, which covers "any action already on screen is checked again on save".
- **Stored on the `memberships` row:** `role` (`owner` or `member`); levels `tenants`, `rentTerms`, `payments`, `debts`, `members` (each `read`, `addEdit` or `full`); `settings` (`read` or `full`); and one `editOthers` switch. The owner's level fields are ignored; owner always means full control.
- **One "edit others' entries" switch (decided)** covering Payments and Debts together. It only takes effect in a category where the member has Add & edit; Full control in a category already includes others' entries. Presets: Viewer off, Bookkeeper off, Manager on.
- **No Export permission yet (decided).** It is added together with reports.
- **Ordering for comparisons:** read < addEdit < full; switch off < on. "At or below your own" means every category and the switch are at or below yours.
- **Escalation rules in one helper:** you can grant only levels you hold; nobody can change or remove the owner; members with Members: Add & edit can remove only members at or below their own permissions; Members: Full can change anyone's permissions except the owner's.
- **Ownership transfer** is one mutation: the new owner's role becomes `owner`, the old owner becomes `member` with the Manager preset.
- **The app reads its own permissions** from a `myMembership(groupId)` query and uses them only to shape the UI; the server decides.
- **Controls you cannot use are hidden (decided).** A member with no write access anywhere in the group sees a small "View only" label on the group screen.
- **Removed while the group is open (decided):** the group's screens close, the app returns to the home screen with "You no longer have access to 1st Street", unsaved input is discarded, and any queued offline payment for that group is marked Rejected.

- **Archiving groups (decided):** only the owner can archive or unarchive a group. An archived group disappears for every member; the owner sees it in an "Archived groups (1)" row at the top of Home, and unarchiving brings it back for everyone.

**Open questions**

None — all decided.
