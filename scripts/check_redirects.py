"""
List problems in _redirects, and exit with 1 if any.

    uv run scripts/check_redirects.py

Build the site first. It reports lines that aren't "SOURCE TARGET 301", duplicate sources, sources that are pages or
files (which Cloudflare Pages serves instead), targets that are redirects (chains and loops) or that aren't pages or
files, and more rules than Cloudflare Pages allows.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "_site"
# Cloudflare Pages' limit on static redirects.
LIMIT = 2000


def built():
    """Return the paths that the built site serves, with and without .html."""
    paths = set()
    for file in SITE.rglob("*"):
        if file.is_file():
            path = "/" + str(file.relative_to(SITE))
            paths.add(path)
            if path.endswith(".html"):
                paths.add(path.removesuffix(".html").removesuffix("index").rstrip("/") or "/")
    return paths


def main():
    count = 0

    def report(number, message):
        nonlocal count
        count += 1
        print(f"_redirects:{number}: {message}")

    pages = built()
    rules = {}
    for number, line in enumerate((ROOT / "_redirects").read_text().splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        match line.split():
            case [source, target, "301"] if source.startswith("/"):
                pass
            case _:
                report(number, f"not SOURCE TARGET 301: {line!r}")
                continue
        if source in rules:
            report(number, f"duplicate source: {source}")
        if source in pages:
            report(number, f"source is a page: {source}")
        rules[source] = (target, number)
    if len(rules) > LIMIT:
        report(len(rules), f"{len(rules)} rules, more than {LIMIT}")
    for source, (target, number) in rules.items():
        if target.startswith(("http://", "https://")):
            continue
        path = target.split("#", 1)[0].split("?", 1)[0]
        if path in rules:
            report(number, f"redirect to a redirect: {source} -> {target} -> {rules[path][0]}")
        elif path not in pages:
            report(number, f"target isn't a page: {source} -> {target}")
    return 1 if count else 0


if __name__ == "__main__":
    sys.exit(main())
