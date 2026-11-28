# Refreshing the spec snapshot

`docs/specs/` is a generated copy of two Claude Docs documents, kept in the repo so the skill works offline, loads only
the areas a milestone needs, and versions the spec with the code. It goes stale when the Docs change. Refresh when the user
says the spec changed, or when `INDEX.md` shows a revision older than the live doc.

| Snapshot | Source doc id | Output |
| --- | --- | --- |
| Technical spec | `AwRTYD36iu73G22UFNKeKQ` (https://claude.ai/artifact/AwRTYD36iu73G22UFNKeKQ) | `docs/specs/tech` |
| Product spec | `PAw9Djq7QXbvHgeMMbeGeU` (https://claude.ai/artifact/PAw9Djq7QXbvHgeMMbeGeU) | `docs/specs/product` |

Needs the Claude Docs connector. If it is unavailable, tell the user and stop; do not edit the snapshot by hand.

## Steps

1. Load the docs tools (the `anthropic-skills:docs` skill and the Claude Docs `read` tool) before the first call.
2. For each doc, `read` the project to get its tab id, then `read` the tab's file to get the content node id, then `read`
   that node. The node is large, so the tool saves it to a file and prints the path. That file is the input.
3. Convert:
   ```
   python3 -I .claude/skills/rent-tracker-builder/scripts/spec_to_markdown.py \
     --input <saved file> --out docs/specs/tech \
     --source-url https://claude.ai/artifact/AwRTYD36iu73G22UFNKeKQ --label "Rent Tracker - Technical Spec"
   ```
   Same for the product spec with `--out docs/specs/product`.
4. The conversion replaces every file in the output folder. Check `git diff --stat docs/specs`, then read the diff of the
   areas relevant to the milestone in progress and tell the user what changed.
5. Re-add the `## Unsynced decisions` block to `docs/specs/tech/decision-log.md` if it existed and its rows are not yet in
   the Docs; the refresh would otherwise erase them. Check the Docs decision log before dropping any row.

Embedded diagrams (such as the navigation map in area 12) are not captured; the converter leaves a marker comment where one was.
