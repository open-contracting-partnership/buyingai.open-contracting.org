"""
Print each chapter's print page in _site/ to _site/pdfs/, with the installed Chrome. Build the site first.

    uv run --group pdfs scripts/build_pdfs.py
"""

import base64
import re
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright
from serve import server

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "_site"

CONFIG = (ROOT / "_config.yml").read_text()
SITE_TITLE = re.search(r'^title: "(.+)"$', CONFIG, re.MULTILINE).group(1)
SITE_DOMAIN = re.search(r"^url: https://(.+)$", CONFIG, re.MULTILINE).group(1)
COPYRIGHT_YEAR = re.search(r"^copyright_year: (\d+)$", CONFIG, re.MULTILINE).group(1)

# Chrome renders the header in isolation: it can't load external resources, and it can only use installed fonts.
# The deploy workflow installs GT Eesti Text with scripts/install_fonts.py.
LOGO = base64.b64encode((ROOT / "assets" / "images" / "logo-grey.svg").read_bytes()).decode()
HEADER_TEMPLATE = f"""
<div style="width: 100%; margin: 0 15mm; display: flex; justify-content: space-between; align-items: center; font-family: 'GT Eesti Text', Helvetica, Arial, sans-serif; font-size: 8pt; color: #000;">
  <div>
    <div style="font-weight: bold;">{SITE_TITLE}</div>
    <div>Open Contracting Partnership {COPYRIGHT_YEAR}. More at: {SITE_DOMAIN}</div>
  </div>
  <img src="data:image/svg+xml;base64,{LOGO}" style="height: 10mm;">
</div>"""  # noqa: E501


def main():
    slugs = sorted(path.parent.name for path in (SITE / "chapter").glob("*/print.html"))
    (SITE / "pdfs").mkdir(exist_ok=True)

    httpd = server(str(SITE))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(channel="chrome")
            page = browser.new_page()
            for slug in slugs:
                page.goto(f"http://127.0.0.1:{port}/chapter/{slug}/print", wait_until="networkidle")
                page.evaluate("document.fonts.ready")
                page.pdf(
                    path=SITE / "pdfs" / f"{slug}.pdf",
                    format="Letter",
                    print_background=True,
                    # Lays out the page wider than Tailwind's md breakpoint (768px), as on desktop.
                    scale=0.85,
                    margin={"top": "30mm", "right": "15mm", "bottom": "15mm", "left": "15mm"},
                    display_header_footer=True,
                    header_template=HEADER_TEMPLATE,
                    footer_template="<span></span>",
                )
                print(f"✓ pdfs/{slug}.pdf")
            browser.close()
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
