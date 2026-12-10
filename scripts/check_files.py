"""
List the static files in assets/ that nothing uses, and exit with 1 if any.

    uv run scripts/check_files.py

Build the site with scripts/build.sh first. A file is used if a built page or stylesheet links to it, or if a
template, plugin or script refers to it (like analytics.js, which only production builds link to).
"""

import re
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "_site"
# A path in assets/, or a URL on the site's domain, like the social media image.
ASSET = re.compile(r"(?:https://buyingai\.open-contracting\.org)?(/assets/[\w./-]+)")


def stylesheet_references():
    """Yield the paths of the files that the built stylesheets refer to."""
    for css in (SITE / "assets").rglob("*.css"):
        stylesheet = "/" + str(css.relative_to(SITE))
        for match in re.findall(r"url\(([^)]+)\)", css.read_text()):
            url = match.strip("\"'")
            if not url.startswith(("data:", "http", "#")):
                yield urllib.parse.urljoin(stylesheet, url)


def main():
    sources = [
        *SITE.rglob("*.html"),
        *ROOT.glob("_[il]*/**/*.html"),
        *ROOT.glob("_plugins/*.rb"),
        *ROOT.glob("scripts/*.py"),
    ]
    used = {urllib.parse.unquote(ref) for path in sources for ref in ASSET.findall(path.read_text())}
    used.update(stylesheet_references())
    # Scripts' imports of other scripts.
    used.update(
        f"/assets/js/{name}"
        for path in ROOT.glob("assets/js/*.js")
        for name in re.findall(r'from "\./([\w.-]+)"', path.read_text())
    )

    files = {"/" + str(path.relative_to(SITE)) for path in (SITE / "assets").rglob("*") if path.is_file()}
    problems = [f"_site: {path} isn't used" for path in sorted(files - used)]
    for problem in problems:
        print(problem)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
