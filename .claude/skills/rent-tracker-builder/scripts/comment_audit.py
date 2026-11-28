#!/usr/bin/env python3
"""List comments added since a git base so each can be deleted or justified.

Usage: comment_audit.py [--base HEAD]

Looks at added lines in tracked changes plus the whole content of untracked files, for
.kt, .kts, .ts and .tsx files. Tool directives (biome-ignore, @Suppress, ts-expect-error,
triple-slash references) are not comments about code and are skipped.
"""

import argparse
import re
import subprocess
import sys
from pathlib import Path

SOURCE_SUFFIXES = {".kt", ".kts", ".ts", ".tsx"}
DIRECTIVE = re.compile(r"biome-ignore|ts-expect-error|ts-ignore|ktlint-|@Suppress|^\s*///\s*<reference")
COMMENT = re.compile(r"(^\s*(//|/\*|\*))|(\s//\s)")


def git(*args: str) -> str:
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def is_source(path: str) -> bool:
    return Path(path).suffix in SOURCE_SUFFIXES and "/generated/" not in path and "/_generated/" not in path


def added_lines_in_tracked_files(base: str) -> dict[str, list[tuple[int, str]]]:
    added: dict[str, list[tuple[int, str]]] = {}
    current_file, line_number = "", 0
    for line in git("diff", "--unified=0", base).splitlines():
        if line.startswith("+++ b/"):
            current_file = line[6:]
        elif line.startswith("@@"):
            line_number = int(re.search(r"\+(\d+)", line).group(1)) - 1
        elif line.startswith("+") and not line.startswith("+++"):
            line_number += 1
            added.setdefault(current_file, []).append((line_number, line[1:]))
    return added


def lines_in_untracked_files() -> dict[str, list[tuple[int, str]]]:
    untracked = git("ls-files", "--others", "--exclude-standard").splitlines()
    return {
        path: list(enumerate(Path(path).read_text(errors="ignore").splitlines(), start=1))
        for path in untracked
        if is_source(path)
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base", default="HEAD")
    base = parser.parse_args().base

    candidates = {**added_lines_in_tracked_files(base), **lines_in_untracked_files()}
    findings = [
        f"{path}:{number}: {text.strip()}"
        for path, lines in sorted(candidates.items())
        if is_source(path)
        for number, text in lines
        if COMMENT.search(text) and not DIRECTIVE.search(text)
    ]

    print("\n".join(findings))
    print(f"\n{len(findings)} comment(s) to review: delete each, or keep it only if it explains a why the code cannot.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
