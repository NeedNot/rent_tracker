#!/usr/bin/env python3
"""Convert a Claude Docs read result into one Markdown file per H2 section.

Usage:
    spec_to_markdown.py --input <saved read result> --out docs/specs/tech \
        --source-url https://claude.ai/artifact/... --label "Rent Tracker - Technical Spec"

The input is the file the Claude Docs `read` of a tab's content node saved (a JSON array whose
text holds the document), or the bare `<doc ...>` XML. Numbered headings ("## 7. Money engine")
become `07-money-engine.md`; other sections keep a slug of their title. INDEX.md records the
source, revision and files.
"""

import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path

PAYLOAD_MARKER = '{"verdict"'


def load_document(path: Path) -> tuple[ET.Element, str]:
    raw = path.read_text()
    if raw.lstrip().startswith("["):
        raw = next(item["text"] for item in json.loads(raw) if PAYLOAD_MARKER in item.get("text", ""))
    marker = raw.find(PAYLOAD_MARKER)
    if marker == -1:
        root = ET.fromstring(raw)
        return root, root.get("rev", "unknown")
    data = json.JSONDecoder().raw_decode(raw, marker)[0]["data"]
    return ET.fromstring(data["xml"]), str(data.get("rev", "unknown"))


def inline(element: ET.Element) -> str:
    parts = [element.text or ""]
    for child in element:
        parts.append(inline_child(child))
        parts.append(child.tail or "")
    return "".join(parts)


def inline_child(child: ET.Element) -> str:
    inner = inline(child)
    match child.tag:
        case "bold":
            return f"**{inner}**" if inner.strip() else inner
        case "italic":
            return f"*{inner}*" if inner.strip() else inner
        case "code":
            return f"`{inner}`"
        case "link":
            return f"[{inner}]({child.get('href', '')})"
        case "date":
            return child.get("value", "")
        case "mention":
            return f"@{child.get('name', '')}"
        case _:
            return inner


def paragraph_text(paragraph: ET.Element) -> str:
    return inline(paragraph).replace("****", "").strip()


def render_list(list_element: ET.Element, depth: int = 0) -> list[str]:
    lines: list[str] = []
    ordered = list_element.get("kind") == "ordered"
    for index, item in enumerate(list_element.findall("listItem"), start=1):
        marker = f"{index}." if ordered else "-"
        text = " ".join(t for t in (paragraph_text(p) for p in item.findall("paragraph")) if t)
        lines.append(f"{'  ' * depth}{marker} {text}")
        for nested in item.findall("list"):
            lines.extend(render_list(nested, depth + 1))
    return lines


def render_table(table: ET.Element) -> str:
    rows = [
        [" <br> ".join(paragraph_text(p) for p in cell.findall("paragraph")).replace("|", "\\|") for cell in row]
        for row in table.findall("row")
    ]
    if not rows:
        return ""
    width = max(len(row) for row in rows)
    padded = [row + [""] * (width - len(row)) for row in rows]
    lines = [f"| {' | '.join(padded[0])} |", f"| {' | '.join('---' for _ in range(width))} |"]
    lines.extend(f"| {' | '.join(row)} |" for row in padded[1:])
    return "\n".join(lines)


def render_block(block: ET.Element) -> list[str]:
    match block.tag:
        case "paragraph":
            text = paragraph_text(block)
            level = block.get("heading")
            if not text:
                return []
            return [f"{'#' * int(level)} {text}" if level else text]
        case "list":
            return ["\n".join(render_list(block))]
        case "table":
            return [rendered] if (rendered := render_table(block)) else []
        case "codeBlock":
            code = "".join("".join(t.itertext()) for t in block.findall("text"))
            return [f"```\n{code.rstrip()}\n```"]
        case "embed":
            return [f"<!-- not captured: embedded diagram '{block.get('caption', '')}' -->"]
        case _:
            return [rendered for child in block for rendered in render_block(child)]


def slugify(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def file_name(heading: str) -> str:
    numbered = re.match(r"(\d+)\.\s*(.+)", heading)
    if numbered:
        return f"{int(numbered.group(1)):02d}-{slugify(numbered.group(2))}.md"
    return f"{slugify(heading)}.md"


def split_sections(root: ET.Element) -> list[tuple[str, list[str]]]:
    sections: list[tuple[str, list[str]]] = []
    for block in root:
        rendered = render_block(block)
        if block.tag == "paragraph" and block.get("heading") == "2" and rendered:
            sections.append((rendered[0].removeprefix("## "), rendered))
        elif sections:
            sections[-1][1].extend(rendered)
    return sections


def write_sections(sections: list[tuple[str, list[str]]], out: Path) -> list[tuple[str, str]]:
    out.mkdir(parents=True, exist_ok=True)
    for stale in out.glob("*.md"):
        stale.unlink()
    written = []
    for heading, blocks in sections:
        name = "00-overview.md" if heading == "Overview" else file_name(heading)
        (out / name).write_text("\n\n".join(blocks) + "\n")
        written.append((name, heading))
    return written


def write_index(out: Path, label: str, source_url: str, rev: str, files: list[tuple[str, str]]) -> None:
    rows = "\n".join(f"| [{name}]({name}) | {heading} |" for name, heading in files)
    (out / "INDEX.md").write_text(
        f"# {label}\n\n"
        f"- Source: {source_url}\n"
        f"- Docs revision: {rev}\n"
        f"- Snapshot taken: {date.today().isoformat()}\n"
        "- Generated by `.claude/skills/rent-tracker-builder/scripts/spec_to_markdown.py`. "
        "Do not edit by hand; change the source doc and refresh.\n\n"
        f"| File | Section |\n| --- | --- |\n{rows}\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--source-url", required=True)
    parser.add_argument("--label", required=True)
    args = parser.parse_args()

    root, rev = load_document(args.input)
    files = write_sections(split_sections(root), args.out)
    write_index(args.out, args.label, args.source_url, rev, files)
    print(f"{args.label}: revision {rev}, {len(files)} files written to {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
