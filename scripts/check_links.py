"""
List broken links in the built site, as CSV on standard output, and exit with 1 if any.

    uv run scripts/check_links.py > broken-links.csv

Build the site and the PDFs first. A link is an href, src or content attribute in a page, or a url() in a stylesheet,
whose value is a path or a URL on the site's domain. A link is broken if its page or file doesn't exist, or if its
fragment isn't an ID on its page.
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
ATTRIBUTE = re.compile(r'\b(?:href|src|content)="([^"]*)"')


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


def links():
    """Yield each link to the site, and the path of the page or stylesheet that has it."""
    for file in sorted(SITE.rglob("*.html")):
        page = "/" + str(file.relative_to(SITE).with_suffix("")).removesuffix("index")
        for value in ATTRIBUTE.findall(file.read_text()):
            yield html.unescape(value), page
    for file in sorted(SITE.rglob("*.css")):
        stylesheet = "/" + str(file.relative_to(SITE))
        for match in re.findall(r"url\(([^)]+)\)", file.read_text()):
            url = match.strip("\"'")
            if not url.startswith(("data:", "#")):
                yield urllib.parse.urljoin(stylesheet, url), stylesheet


def broken_links():
    """Return the paths of broken links, mapped to the pages and stylesheets that link to them."""
    redirects = {line.split()[0] for line in (SITE / "_redirects").read_text().splitlines() if line}

    broken = collections.defaultdict(set)
    for link, source in links():
        url = urllib.parse.urlsplit(link)
        if not (
            (url.scheme in ("http", "https") and url.netloc == DOMAIN)
            or (link.startswith("/") and not link.startswith("//"))
        ):
            continue
        path = urllib.parse.unquote(url.path).rstrip("/") or "/"
        if path in redirects:
            continue
        if not (target_file := page_file(path)):
            broken[path].add(source)
        # A fragment is an element's ID on the target page, like a heading's.
        elif url.fragment and f'id="{url.fragment}"' not in target_file.read_text():
            broken[f"{path}#{url.fragment}"].add(source)
    return broken


def main():
    broken = broken_links()
    writer = csv.writer(sys.stdout)
    writer.writerow(["path", "linked from"])
    for path, sources in sorted(broken.items()):
        writer.writerow([path, " ".join(sorted(sources))])
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
