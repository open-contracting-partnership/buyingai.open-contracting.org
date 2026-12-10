"""
List problems with the built site's lists of pages, and exit with 1 if any.

    uv run scripts/check_pages.py

Build the site with scripts/build.sh first. It reports:

- URLs in the sitemap that aren't built pages
- a search index that doesn't have every page that it should (those with data-pagefind-body)
"""

import json
import re
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "_site"


def built(url_path):
    path = SITE / urllib.parse.unquote(url_path).lstrip("/")
    return any(p.is_file() for p in (path, path.with_name(path.name + ".html"), path / "index.html"))


def main():
    problems = [
        f"_site/sitemap.xml: {loc} isn't a page"
        for loc in re.findall(r"<loc>([^<]+)</loc>", (SITE / "sitemap.xml").read_text())
        if not built(urllib.parse.urlparse(loc).path)
    ]

    searchable = sum("data-pagefind-body" in page.read_text() for page in SITE.rglob("*.html"))
    entry = SITE / "pagefind" / "pagefind-entry.json"
    if not entry.is_file():
        problems.append("_site: no search index (build with scripts/build.sh)")
    else:
        count = sum(language["page_count"] for language in json.loads(entry.read_text())["languages"].values())
        if count != searchable or not count:
            problems.append(f"_site: the search index has {count} pages, not {searchable}")

    for problem in problems:
        print(problem)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
