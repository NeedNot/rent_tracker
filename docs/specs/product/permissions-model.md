## Permissions model

**Status:** Agreed

**Being a member means seeing everything (decided).** Any member can view every tenant, balance, payment, debt, setting and every tenant's full ledger. There are no tenant-level permissions and no hidden tenants. Permissions only control what a member can change. The owner has full control of everything and is not configurable.

**Categories**

| Category | Read only | Add & edit | Full control |
| --- | --- | --- | --- |
| Tenants (details, notes, deposit) | View | Add tenants, edit details, set per-tenant grace period and late fee amount | Also archive / restore / move between groups |
| Rent terms (amount, due day) | View | Change rent or due day from a current or future month | Also back-dated changes |
| Payments | View | Log payments; edit, delete and restore own entries; mark own entries bounced | Edit / delete / restore anyone's entries |
| Debts (late fees, custom debts) | View | Add debts; edit, delete and restore own | Edit / delete / restore anyone's entries |
| Members & sharing | See who has access | Invite members; remove members whose permissions are all at or below your own | Change anyone's permissions except owner |
| Group settings (name, time zone, payment order, grace period, late fee amount) | View | — | Edit settings |
| Export (when reports are added, not v1) | Off | — | Can export group data |

**Editing others' entries is a separate switch (decided).** For Payments and Debts, *Add & edit* covers only entries you created. A separate "Edit others' entries" switch lets a member edit or delete entries made by anyone. *Full control* includes it.

**Presets (decided)** fill in every category at once; changing any single category afterwards shows "Custom".

| Preset | Tenants | Rent terms | Payments | Debts | Members | Settings |
| --- | --- | --- | --- | --- | --- | --- |
| Viewer | Read | Read | Read | Read | Read | Read |
| Bookkeeper | Read | Read | Add & edit | Add & edit | Read | Read |
| Manager | Add & edit | Add & edit | Add & edit + others' | Add & edit + others' | Read | Read |

**Edge cases & risks**

- **Privilege escalation:** a member can only grant levels they hold themselves; nobody can change the owner.
- Permission changes take effect immediately, including on another member's phone that is open right now. Any action already on screen is checked again on save.
- **Losing access to your own entries:** if a member is downgraded to Read only, their past entries stay but they can no longer edit them.

**Open questions**

None — all decided.
