"""
Serve a built site as Cloudflare Pages does, with /path served from path.html, and 404.html for missing pages.

    uv run scripts/serve.py [DIRECTORY] [PORT]
"""

import functools
import http.server
import sys
from pathlib import Path


class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        local = Path(self.translate_path(path))
        # A page with subpages is both path.html and a directory, and the page takes precedence.
        if path != "/" and local.with_name(local.name + ".html").is_file():
            self.path = path.rstrip("/") + ".html"
        return super().send_head()

    def send_error(self, code, message=None, explain=None):
        page = Path(self.directory) / "404.html"
        if code != http.HTTPStatus.NOT_FOUND or not page.is_file():
            super().send_error(code, message, explain)
            return
        body = page.read_bytes()
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def log_message(self, *args):
        pass


def server(directory="_site", port=0):
    """Return a server for the directory, on the port (0 for any free port)."""
    handler = functools.partial(Handler, directory=directory)
    return http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)


def main():
    directory = sys.argv[1] if sys.argv[1:] else "_site"
    port = int(sys.argv[2]) if sys.argv[2:] else 4100
    print(f"Serving {directory} at http://127.0.0.1:{port}/")
    server(directory, port).serve_forever()


if __name__ == "__main__":
    main()
