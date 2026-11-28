## How to use this doc

This is the single source of truth for what the rent tracker does. It will be handed to a coding agent to produce the technical design, so every rule here should be specific enough to build without guessing.

- Each area section starts with a **Status** line: *Draft* (first pass, not discussed), *Discussing*, or *Agreed*.
- Inside each section: **Behavior** (how it works), **Edge cases & risks**, and **Open questions**. Once a question is answered, the answer moves into Behavior and a row goes in the Decision log.
- Either of us can edit anything. Comments are for disagreements or things to come back to.

### Glossary

| Term | Meaning |
| --- | --- |
| Account | A person who signs in to the app. |
| Group | A collection of tenants, e.g. "Apartments on 1st Street". Owned by one account, shareable with others. |
| Member | An account that has access to a group, with a set of permissions. |
| Tenant | A rental unit or lease that pays rent, e.g. "Apt 3B". Has one contact name, phone, email, notes and a security deposit. Always belongs to exactly one group. Has no login. |
| Rent term | The amount and due day a tenant pays, valid from a start date. A tenant can have several over time. |
| Charge | Money the tenant owes: a monthly rent charge, a late fee, or a custom debt (any manual amount with a note). |
| Payment | Money received from the tenant. Can be partial. |
| Balance | Total charges minus total payments. Positive = tenant owes; negative = tenant has credit. |
| Period | One rent month for a tenant, from one due date to the next. |
