// api/validate.js — Vercel serverless function
// Vercel automatically injects ANTHROPIC_API_KEY from your project settings.

const https = require("https");

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).end();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY not set in Vercel environment variables." });
  }

  try {
    const { messages } = req.body;

    const anthropicBody = JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 200,
      messages
    });

    const data = await new Promise((resolve, reject) => {
      const options = {
        hostname: "api.anthropic.com",
        path: "/v1/messages",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(anthropicBody),
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        }
      };

      const proxyReq = https.request(options, (proxyRes) => {
        let raw = "";
        proxyRes.on("data", chunk => raw += chunk);
        proxyRes.on("end", () => resolve({ status: proxyRes.statusCode, body: raw }));
      });

      proxyReq.on("error", reject);
      proxyReq.write(anthropicBody);
      proxyReq.end();
    });

    res.status(data.status).setHeader("Content-Type", "application/json").end(data.body);

  } catch (err) {
    console.error("Proxy error:", err);
    res.status(502).json({ error: "Upstream request failed." });
  }
}
