const https = require("https");

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).end();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "ANTHROPIC_API_KEY not set in Vercel environment variables.",
    });
  }

  try {
    const { messages } = req.body;
    console.log("[api/validate] received messages count:", messages?.length);
    console.log(
      "[api/validate] first message content types:",
      messages?.[0]?.content?.map((c) => c.type),
    );

    const anthropicBody = JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 200,
      messages,
    });
    console.log(
      "[api/validate] anthropic request body length:",
      anthropicBody.length,
    );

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
        },
      };

      const proxyReq = https.request(options, (proxyRes) => {
        let raw = "";
        proxyRes.on("data", (chunk) => (raw += chunk));
        proxyRes.on("end", () =>
          resolve({ status: proxyRes.statusCode, body: raw }),
        );
      });

      proxyReq.on("error", (e) => {
        console.error("[api/validate] https request error:", e.message);
        reject(e);
      });
      proxyReq.write(anthropicBody);
      proxyReq.end();
    });

    console.log("[api/validate] anthropic response status:", data.status);
    if (data.status !== 200) {
      console.error("[api/validate] anthropic error body:", data.body);
    }

    res
      .status(data.status)
      .setHeader("Content-Type", "application/json")
      .end(data.body);
  } catch (err) {
    console.error("[api/validate] proxy error name:", err.name);
    console.error("[api/validate] proxy error message:", err.message);
    console.error("[api/validate] proxy error stack:", err.stack);
    res
      .status(502)
      .json({ error: "Upstream request failed.", detail: err.message });
  }
}
