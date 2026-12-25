import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { answerQuestion, chatInput } from "./server/assistant.mjs";
import { notificationProviders, validateEnquiry } from "./server/notifications.mjs";

const shop = JSON.parse(readFileSync(new URL("./src/config/business.json", import.meta.url), "utf8"));

function reply(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}

async function readJson(req) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 24000) return null;
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { return null; }
}

function sameOrigin(req, siteOrigin) {
  if (req.headers["sec-fetch-site"] === "cross-site") return false;
  const source = req.headers.origin;
  if (!source) return true;
  if (siteOrigin) return source === siteOrigin;
  return source === `https://${req.headers.host}` || source === `http://${req.headers.host}`;
}

export function createShopServer({ env = process.env, request = fetch, createTransport, html } = {}) {
  const providers = notificationProviders(shop, env, request, createTransport);
  const channels = Object.keys(providers);
  const features = env.OPENAI_API_KEY ? [...channels, "ai"] : channels;
  const index = html ?? readFileSync(new URL("./dist/index.html", import.meta.url), "utf8");
  const page = index.replace("</head>", `<meta name="nice-features" content="${features.join(",")}"></head>`);

  const counters = new Map();
  function limited(key, max) {
    const now = Date.now();
    for (const [address, state] of counters) if (now >= state.until) counters.delete(address);
    const state = counters.get(key) || { until: now + 60000, count: 0 };
    counters.set(key, state);
    return ++state.count > max;
  }

  return createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    const path = req.url.split("?")[0];
    if (["GET", "HEAD"].includes(req.method) && ["/", "/index.html"].includes(path)) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(req.method === "HEAD" ? undefined : page);
      return;
    }
    if (path !== "/api/assistant" && path !== "/api/enquiry") return reply(res, 404, { ok: false });
    if (req.method !== "POST") return reply(res, 405, { ok: false });
    if (!sameOrigin(req, env.SITE_ORIGIN)) return reply(res, 403, { ok: false });
    if (req.headers["content-type"]?.split(";")[0] !== "application/json") return reply(res, 415, { ok: false });
    const chat = path === "/api/assistant";
    if (chat ? !env.OPENAI_API_KEY : channels.length === 0) return reply(res, 503, { ok: false });
    if (limited(`${path}:${req.socket.remoteAddress}`, chat ? 24 : 5)) return reply(res, 429, { ok: false });
    try {
      const input = await readJson(req);
      if (chat) {
        const messages = chatInput(input);
        if (!messages) return reply(res, 400, { ok: false });
        return reply(res, 200, await answerQuestion(messages, shop, env, request));
      }
      const enquiry = validateEnquiry(input, shop);
      if (!enquiry) return reply(res, 400, { ok: false });
      const attempts = await Promise.allSettled(channels.map(channel => providers[channel](enquiry)));
      const accepted = channels.filter((_, i) => attempts[i].status === "fulfilled" && attempts[i].value);
      if (accepted.length !== channels.length) {
        console.warn("Unconfirmed enquiry channels:", channels.filter(channel => !accepted.includes(channel)));
      }
      return reply(res, accepted.length ? 202 : 502, { ok: accepted.length > 0, accepted });
    } catch {
      // Keep credentials, provider errors and visitor data out of responses and logs.
      return reply(res, 502, { ok: false });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createShopServer().listen(port, () => console.log(`NICE COMPUTERS listening on port ${port}`));
}
