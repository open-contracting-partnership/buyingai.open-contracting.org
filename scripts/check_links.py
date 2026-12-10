"""
List broken links in the built site, as CSV on standard output, and exit with 1 if any.

    uv run scripts/check_links.py > broken-links.csv

Build the site and the PDFs first. A link is broken if its page doesn't exist, or if its fragment isn't an ID on its
page. Links to the site's domain are checked against its build.
"""

import collections
import csv
import html
import re
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "_site"
DOMAIN = "buyingai.open-contracting.org"


def page_file(path):
    """Return the built file of a page, if it exists."""
    file = SITE / path.lstrip("/")
    return next(
        (
            candidate
            for candidate in (file, file.with_name(file.name + ".html"), file / "index.html")
            if candidate.is_file()
        ),
        None,
    )


def broken_links():
    """Return the paths of broken links, mapped to the pages that link to them."""
    redirects = {line.split()[0] for line in (SITE / "_redirects").read_text().splitlines() if line}

    broken = collections.defaultdict(set)
    for file in sorted(SITE.rglob("*.html")):
        page = "/" + str(file.relative_to(SITE).with_suffix("")).removesuffix("index")
        for href in re.findall(r'href="([^"]*)"', file.read_text()):
            url = urllib.parse.urlsplit(html.unescape(href))
            if not (
                (url.scheme in ("http", "https") and url.netloc == DOMAIN)
                or (href.startswith("/") and not href.startswith("//"))
            ):
                continue
            path = urllib.parse.unquote(url.path).rstrip("/") or "/"
            if path in redirects:
                continue
            if not (target_file := page_file(path)):
                broken[path].add(page)
            # A fragment is an element's ID on the target page, like a heading's.
            elif url.fragment and f'id="{url.fragment}"' not in target_file.read_text():
                broken[f"{path}#{url.fragment}"].add(page)
    return broken


def main():
    links = broken_links()
    writer = csv.writer(sys.stdout)
    writer.writerow(["path", "linked from"])
    for path, pages in sorted(links.items()):
        writer.writerow([path, " ".join(sorted(pages))])
    return 1 if links else 0


if __name__ == "__main__":
    sys.exit(main())
