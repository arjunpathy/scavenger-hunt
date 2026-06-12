// ═══════════════════════════════════════════════
//  Office Hunt — Proxy Server
//  Keeps your Anthropic API key server-side.
//  Run: node server.js
// ═══════════════════════════════════════════════

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const url = require("url");

// ── Config ──────────────────────────────────────
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY || "";

if (!API_KEY) {
  console.error("❌  ANTHROPIC_API_KEY environment variable is not set.");
  console.error(
    "    Set it before starting: ANTHROPIC_API_KEY=sk-ant-... node server.js",
  );
  process.exit(1);
}

// ── MIME types for static files ─────────────────
const MIME = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

// ── Request handler ─────────────────────────────
const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url);

  // CORS headers (so the frontend JS can call the proxy)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  // ── POST /validate — proxy to Anthropic ──────
  if (req.method === "POST" && parsed.pathname === "/validate") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      let payload;
      try {
        payload = JSON.parse(body);
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Invalid JSON" }));
      }

      // Forward to Anthropic with the server-side key
      const anthropicBody = JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 200,
        messages: payload.messages, // frontend sends messages[], we add the key
      });

      const options = {
        hostname: "api.anthropic.com",
        path: "/v1/messages",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(anthropicBody),
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
        },
      };

      const proxyReq = https.request(options, (proxyRes) => {
        let data = "";
        proxyRes.on("data", (chunk) => {
          data += chunk;
        });
        proxyRes.on("end", () => {
          res.writeHead(proxyRes.statusCode, {
            "Content-Type": "application/json",
          });
          res.end(data);
        });
      });

      proxyReq.on("error", (err) => {
        console.error("Anthropic request failed:", err.message);
        res.writeHead(502, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Upstream error: " + err.message }));
      });

      proxyReq.write(anthropicBody);
      proxyReq.end();
    });
    return;
  }

  // ── GET — serve static frontend files ────────
  if (req.method === "GET") {
    let filePath = parsed.pathname === "/" ? "/index.html" : parsed.pathname;
    filePath = path.join(__dirname, "public", filePath);

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        return res.end("Not found");
      }
      const ext = path.extname(filePath);
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
      });
      res.end(data);
    });
    return;
  }

  res.writeHead(405);
  res.end();
});

server.listen(PORT, () => {
  console.log(`\n✅  Office Hunt server running`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Network: http://<your-ip>:${PORT}`);
  console.log(
    `\n   Share the Network URL with participants on the same WiFi.\n`,
  );
});
