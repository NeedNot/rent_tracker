# Asking clarifying questions

The spec says to stop and ask whenever it is silent, and never fill a gap with a guess, however small. A wrong guess costs
more than a question: it becomes code, tests and later milestones built on top of it.

## What counts as "not concrete"

Ask when any of these is true:

- The spec does not answer it, or two spec areas disagree. Walk the precedence in SKILL.md first; ask only if it does not settle it.
- The request conflicts with a decided rule (for example, a different default late-fee percentage). Name the rule and its area, and
  ask whether the rule or the request wins. Never deviate silently.
- A name, shape, boundary or ordering is needed that nothing defines (field names of an engine result, how an id is formed).
- The work needs something outside the repo or only the user can provide: credentials, accounts, a physical phone.
- The request could mean different amounts of work (which screens, how far a milestone goes).
- A prerequisite milestone is incomplete.

Do not ask about things the spec, the existing code or the conventions already decide. Look first; asking what the repo already
answers wastes the user's time and teaches them to ignore your questions.

## How to ask

- Batch related questions into one `AskUserQuestion` call (up to 4 questions, 2-4 options each). Several round trips feel like an interrogation.
- Put your recommended option first, labelled "(Recommended)", with the reason in its description. Base options on the spec and the code, not on generic alternatives.
- Make each question stand alone: say what you found and where, because the user may only see the dialog.
- When you cannot ask interactively (no `AskUserQuestion`), write the questions to the place the user named, or stop and state them as the final message. Do not continue past the gap.
- Ask before planning when the answer changes the plan; ask during the build only for gaps you could not have foreseen. When a gap appears mid-slice, finish only the parts that do not depend on it.

## Recording answers

The spec's definition of done requires the decision log to be updated when a change decides something new. The source of
truth is the Claude Docs spec, which this skill cannot edit silently. So:

1. Append each answer to `docs/specs/tech/decision-log.md` under a `## Unsynced decisions` heading at the top, as
   `| date | decision | area |` rows.
2. Tell the user in the final report that these rows need porting to the Docs spec, then a refresh will carry them over.

Do not change the area text of the snapshot; it is generated.
