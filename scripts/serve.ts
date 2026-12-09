import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const CONTENT_TYPES: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".json": "application/json",
  ".otf": "font/otf",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

// Resolve URLs the way Cloudflare Pages does: "/a/b" serves "a/b", "a/b.html" or "a/b/index.html".
function resolveFile(root: string, urlPath: string): string | undefined {
  const base = path.join(root, decodeURIComponent(urlPath));
  if (!base.startsWith(root)) {
    return undefined;
  }
  return [base, `${base}.html`, path.join(base, "index.html")].find(
    (candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile(),
  );
}

// Serve the built site in a directory, on the given port (0 for any free port).
export function serve(port = 0, directory = "_site"): Promise<http.Server> {
  const root = path.resolve(directory);
  const server = http.createServer((req, res) => {
    const file = resolveFile(root, new URL(req.url ?? "/", "http://localhost").pathname);
    const notFound = path.join(root, "404.html");
    if (!file && !fs.existsSync(notFound)) {
      res.writeHead(404).end();
      return;
    }
    const servedFile = file ?? notFound;
    res.writeHead(file ? 200 : 404, {
      "Content-Type": CONTENT_TYPES[path.extname(servedFile)] ?? "application/octet-stream",
    });
    fs.createReadStream(servedFile).pipe(res);
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

// Usage: tsx scripts/serve.ts [port] [directory]
if (process.argv[1]?.endsWith("serve.ts")) {
  const port = Number(process.argv[2] ?? 4100);
  const directory = process.argv[3] ?? "_site";
  serve(port, directory).then(() => console.log(`Serving ${directory}/ at http://127.0.0.1:${port}`));
}
