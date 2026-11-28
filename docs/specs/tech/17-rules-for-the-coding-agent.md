## 17. Rules for the coding agent

Status: Agreed

**Forbidden patterns** (each one has bitten apps like this before)

- `Double`, `Float` or JavaScript fractional math for money. Money is whole cents; percentages use integer math.
- Reading a clock inside the money engine, or `LocalDate.now()` / `new Date()` without the group's time zone.
- Hard-deleting payments, debts or rent terms.
- A Convex function without an access helper.
- Business rules in Composables, ViewModels or the app; the server decides; the app only repeats the form-level checks of area 8, shown under each field.
- A feature importing another feature; Android or Java imports in shared code.
- Editing generated files by hand.
- Swallowing an error (`catch {}`) or turning it into a silent default.
- Adding a library not named in this spec without noting it in the pull request.

**Definition of done** — the area 15 test requirements, plus: the change matches this spec and the product spec; the decision log is updated if the change decides anything new.

**Working rules (decided)**

- **When the spec does not answer something, stop and ask.** The agent pauses that task, states the question with the options it sees, and waits. It never fills a gap with a guess, however small.
- **One pull request per vertical slice:** roughly one user action end to end (e.g. "Log a payment": Convex function and tests, Room entity, repository, ViewModel, screen). Reviewable in one sitting.
- **Conventional Commits:** `feat(payments): log payment`, `fix(engine): due day 31 in February`.
- **Formatters and linters:** ktlint and detekt for Kotlin, Biome for TypeScript. They run in CI and fail the build; the agent runs them before every commit.

**Open questions**

None — all decided.
