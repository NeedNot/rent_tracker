## Groups & sharing

**Status:** Agreed

**Behavior**

- A group is a named collection of tenants, e.g. "Apartments on 1st Street" or "Shared property".
- **One owner (decided).** The account that creates a group is its Owner, with full control of everything. Every other member has specific per-category permissions (see Permissions). Ownership can be transferred to another member; the old owner gets the Manager preset, which the new owner can change.
- **Invites by email only (decided).** The owner (or anyone with the member-management permission) invites by email and picks permissions at invite time. Invites are pending until accepted, can be revoked, and expire after 14 days.
- A member can leave a group at any time. The owner cannot leave without transferring ownership first.
- **Currency: USD only for now (decided).** Stored as whole cents.
- Group settings: name, time zone, payment order, grace period, suggested late fee amount.
- **Home screen (decided):** a list of every group the account can see, one card per group showing group name, total owed, number of tenants, and number of late tenants. Tapping a card opens the group.
- **Moving a tenant to another group (decided):** allowed. The tenant's full history (rent terms, charges, payments, cancelled entries) moves with them. Requires Full control on Tenants in both groups.

**Edge cases & risks**

- **Privilege escalation.** A member who can manage members could grant themselves or a friend more access. Rule: you can only grant permissions you hold yourself, and nobody can change the owner's permissions.
- **Removed member's past entries.** Payments they logged stay, still attributed to them by name.
- **Deleting a group.** Soft delete (archive), owner only, with a confirmation that names the tenant count and total owed.
- **Moving a tenant changes who can see it.** Members of the old group lose access to that tenant's ledger; members of the new group gain it. The confirmation should say so.
- **Moving between groups with different settings** (payment order, grace period) recalculates the tenant's month colors under the new group's settings.
- **Home screen totals:** "total owed" counts active tenants; archived tenants' debt is shown separately on the card so old debt doesn't inflate it.
- **Invite to an email with no account.** The invite waits; when that person signs up with the same email, it appears for them to accept.

**Open questions**

None — all decided.
