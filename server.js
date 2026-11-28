const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.resolve(__dirname, "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".gif": "image/gif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8"
};

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Allow": "GET, HEAD" });
    return res.end("Method Not Allowed");
  }

  let pathname;
  try {
    pathname = new URL(req.url, "http://localhost").pathname;
  } catch {
    res.writeHead(400);
    return res.end("Bad Request");
  }

  if (pathname === "/health") {
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    });
    return res.end(JSON.stringify({
      project: "AETHER RELICS",
      status: "online",
      mode: "public-preview",
      payments_enabled: false,
      admin_api: false
    }));
  }

  if (pathname === "/") pathname = "/index.html";

  if (
    pathname !== "/index.html" &&
    pathname !== "/pricing.json" &&
    !pathname.startsWith("/assets/") &&
    !pathname.startsWith("/metadata/")
  ) {
    res.writeHead(404);
    return res.end("Not Found");
  }

  const target = path.resolve(PUBLIC_DIR, "." + pathname);
  const relative = path.relative(PUBLIC_DIR, target);

  if (
    relative.startsWith("..") ||
    path.isAbsolute(relative) ||
    !fs.existsSync(target) ||
    !fs.statSync(target).isFile()
  ) {
    res.writeHead(404);
    return res.end("Not Found");
  }

  res.writeHead(200, {
    "Content-Type": MIME[path.extname(target).toLowerCase()] ||
      "application/octet-stream",
    "Cache-Control": pathname.endsWith(".html")
      ? "no-cache"
      : "public, max-age=3600",
    "X-Content-Type-Options": "nosniff"
  });

  if (req.method === "HEAD") return res.end();

  const stream = fs.createReadStream(target);
  stream.on("error", () => {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
  stream.pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`AETHER RELICS PUBLIC PREVIEW on port ${PORT}`);
});
