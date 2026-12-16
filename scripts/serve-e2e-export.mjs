#!/usr/bin/env node
// Serve the shipped Pages base path locally; only reads the existing out directory.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../out");
const port = Number(process.argv[2] || 3113);
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};
if (!fs.existsSync(path.join(root, "index.html")))
  throw new Error("Run GITHUB_PAGES=true npm run build before serving the export.");
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${port}`);
  if (!url.pathname.startsWith("/MT-Immigration/") && url.pathname !== "/MT-Immigration") {
    res.writeHead(302, { Location: `/MT-Immigration${url.pathname}${url.search}` });
    res.end();
    return;
  }
  let relative;
  try {
    relative = decodeURIComponent(url.pathname.slice("/MT-Immigration".length));
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }
  let file = path.resolve(root, `.${relative}`);
  if (file !== root && !file.startsWith(`${root}${path.sep}`)) {
    res.writeHead(403);
    res.end();
    return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  let status = 200;
  if (!fs.existsSync(file)) {
    file = path.join(root, "404.html");
    status = 404;
  }
  res.writeHead(status, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
server.listen(port, "127.0.0.1", () =>
  console.log(`Pages export: http://127.0.0.1:${port}/MT-Immigration/`)
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.close(() => process.exit(0)));
