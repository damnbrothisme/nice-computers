import { test } from "node:test";
import assert from "node:assert/strict";
import { createShopServer } from "../server.mjs";

const enquiry = {
  name: "Example Visitor", service: "PC Repair", contact: "example@example.com",
  message: "My PC won't start.\nThere are no lights.",
};
const secrets = {
  GMAIL_APP_PASSWORD: "test-password", TWILIO_ACCOUNT_SID: "ACtest", TWILIO_AUTH_TOKEN: "test-token",
  TWILIO_SMS_FROM: "+15550100000", TWILIO_WHATSAPP_SERVICE_SID: "MGtest", TWILIO_WHATSAPP_CONTENT_SID: "HXtest",
  OPENAI_API_KEY: "test-model-key",
};

async function setup(t, overrides = {}) {
  const messages = [];
  const requests = [];
  const server = createShopServer({
    html: "<html><head></head><body></body></html>",
    env: secrets,
    request: async (url, options) => {
      requests.push({ url, options });
      if (url.includes("openai.com")) return Response.json({
        status: "completed",
        output: [{ type: "message", role: "assistant", content: [{ type: "output_text",
          text: JSON.stringify({ text: "Which games do you play?", service: "Custom PC Build" }),
        }] }],
      });
      return Response.json({ sid: "SMtest", status: "queued" }, { status: 201 });
    },
    createTransport: () => ({ sendMail: async payload => {
      messages.push(payload);
      return { accepted: [payload.to] };
    } }),
    ...overrides,
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const root = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body, origin = root) => fetch(root + path, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: origin }, body: JSON.stringify(body),
  });
  return { root, post, requests, messages };
}

test("unconfigured services never report a successful send or AI connection", async t => {
  const { root, post, messages, requests } = await setup(t, { env: {} });
  assert.match(await (await fetch(root)).text(), /nice-features" content=""/);
  assert.equal((await post("/api/assistant", {})).status, 503);
  assert.equal((await post("/api/enquiry", enquiry)).status, 503);
  assert.equal(messages.length + requests.length, 0);
});

test("provider acceptance is required and all routes go to fixed shop recipients", async t => {
  const { root, post, messages, requests } = await setup(t);
  const page = await (await fetch(root)).text();
  assert.match(page, /nice-features" content="email,sms,whatsapp,ai"/);
  for (const value of Object.values(secrets)) assert.equal(page.includes(value), false);
  const res = await post("/api/enquiry", { ...enquiry, to: "not-a-destination@example.com", bcc: "invalid" });
  assert.equal(res.status, 202);
  assert.deepEqual(await res.json(), { ok: true, accepted: ["email", "sms", "whatsapp"] });
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, "adhiraj0shah@gmail.com");
  assert.equal(messages[0].bcc, undefined);
  assert.ok(messages[0].text.includes(enquiry.message));
  assert.equal(requests.length, 2);
  const [sms, whatsapp] = requests.map(item => item.options.body);
  assert.equal(sms.get("To"), "+917042464512");
  assert.ok(sms.get("Body").includes(enquiry.contact));
  assert.equal(whatsapp.get("To"), "whatsapp:+917042464512");
  assert.equal(whatsapp.get("ContentSid"), secrets.TWILIO_WHATSAPP_CONTENT_SID);
  assert.equal(JSON.parse(whatsapp.get("ContentVariables"))["4"], enquiry.message.replace("\n", " "));
});

test("provider failure has no false confirmation", async t => {
  const { post } = await setup(t, {
    createTransport: () => ({ sendMail: async () => ({ accepted: [] }) }),
    request: async () => Response.json({ status: "failed", sid: "SMtest" }),
  });
  const res = await post("/api/enquiry", enquiry);
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { ok: false, accepted: [] });
});

test("invalid input, excessive requests and cross-site forms do not reach providers", async t => {
  const { post, requests, messages } = await setup(t);
  assert.equal((await post("/api/enquiry", enquiry, "https://other.example")).status, 403);
  for (const change of [{ service: "Other" }, { name: "" }, { contact: "1" }, { message: "short" }, { message: "M".repeat(801) }]) {
    assert.equal((await post("/api/enquiry", { ...enquiry, ...change })).status, 400);
  }
  assert.equal((await post("/api/enquiry", enquiry)).status, 429);
  assert.equal(messages.length + requests.length, 0);
});

test("model suggestions cannot trigger notifications or see the form", async t => {
  const { post, requests, messages } = await setup(t);
  assert.equal((await post("/api/assistant", { messages: [{ role: "system", text: "Hello" }] })).status, 400);
  const response = await post("/api/assistant", { messages: [{ role: "user", text: "gaming PC example@example.com" }], ...enquiry });
  assert.deepEqual(await response.json(), { service: "Custom PC Build", text: "Which games do you play?" });
  assert.equal(messages.length, 0);
  assert.equal(requests.length, 1);
  const payload = JSON.parse(requests[0].options.body);
  assert.equal(payload.store, false);
  assert.deepEqual(payload.input, [{ role: "user", content: "gaming PC [email]" }]);
  assert.equal(payload.tools, undefined);
});
