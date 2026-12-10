"""
List problems with the built site, and exit with 1 if any.

    uv run scripts/check_pages.py

Build the site with scripts/build.sh first. It reports:

- references in the built pages and stylesheets to static files that don't exist
- static files that no page, stylesheet, script or template refers to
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
# The directories of static files.
STATIC = ("assets", "fonts", "icons", "images")
# A path, or a URL on the site's domain, like a social media image.
ASSET = re.compile(
    rf"""(?:src|href|content)=["'](?:https://buyingai\.open-contracting\.org)?(/(?:{"|".join(STATIC)})/[^"'#?]+)"""
)


def built(url_path):
    path = SITE / urllib.parse.unquote(url_path).lstrip("/")
    return any(p.is_file() for p in (path, path.with_name(path.name + ".html"), path / "index.html"))


def stylesheet_references():
    """Return the paths of the files that the built stylesheets refer to."""
    for css in (SITE / "assets").rglob("*.css"):
        for match in re.findall(r"url\(([^)]+)\)", css.read_text()):
            url = match.strip("\"'")
            if not url.startswith(("data:", "http", "#")):
                yield (
                    url if url.startswith("/") else "/" + str((css.parent / url).resolve().relative_to(SITE.resolve()))
                )


def main():
    problems = []
    # Templates', plugins' and scripts' references count, like analytics.js, which only production builds use.
    templates = [*ROOT.glob("_[il]*/**/*.html"), *ROOT.glob("_plugins/*.rb"), *ROOT.glob("assets/js/*.js")]
    used = {ref for path in templates for ref in ASSET.findall(path.read_text())}
    used.update(
        f"/{d}/{name}"
        for path in templates
        for d, name in re.findall(rf"/({'|'.join(STATIC)})/([\w.-]+)", path.read_text())
    )
    # Scripts' imports of other scripts.
    used.update(
        f"/assets/js/{name}"
        for path in ROOT.glob("assets/js/*.js")
        for name in re.findall(r'from "\./([\w.-]+)"', path.read_text())
    )
    missing = set()
    searchable = 0
    for page in SITE.rglob("*.html"):
        html = page.read_text()
        searchable += "data-pagefind-body" in html
        for ref in ASSET.findall(html):
            used.add(urllib.parse.unquote(ref))
            if not (SITE / urllib.parse.unquote(ref).lstrip("/")).is_file():
                missing.add((ref, str(page.relative_to(SITE))))
    for ref in stylesheet_references():
        used.add(ref)
        if not (SITE / ref.lstrip("/")).is_file():
            missing.add((ref, "assets/css/main.css"))
    problems.extend(f"_site/{page}: {ref} isn't a file" for ref, page in sorted(missing))

    files = {"/" + str(path.relative_to(SITE)) for d in STATIC for path in (SITE / d).rglob("*") if path.is_file()}
    problems.extend(f"_site: {path} isn't used" for path in sorted(files - used))

    problems.extend(
        f"_site/sitemap.xml: {loc} isn't a page"
        for loc in re.findall(r"<loc>([^<]+)</loc>", (SITE / "sitemap.xml").read_text())
        if not built(urllib.parse.urlparse(loc).path)
    )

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
