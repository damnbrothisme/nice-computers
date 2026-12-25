import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

// Load the same TS and JSON modules the browser uses without starting a listener.
const vite = await createServer({
  configFile: false,
  envFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { guide, initialContext } = await vite.ssrLoadModule("/src/lib/assistant.ts");
const { composeLink } = await vite.ssrLoadModule("/src/config/site.ts");
const { validate } = await vite.ssrLoadModule("/src/lib/enquiry.ts");

test("shop questions use the confirmed details; email is not a map address", () => {
  assert.match(guide("Your email address?", initialContext).text, /adhiraj0shah@gmail\.com/);
  assert.match(guide("What is the address?", initialContext).text, /District Centre, Janakpuri, Delhi/);
  assert.match(guide("Please give me the phone number", initialContext).text, /7042464512/);
  assert.match(guide("What time do you open?", initialContext).text, /confirm|call/i);
  assert.equal(guide("What is the cost of a new PC?", initialContext).allowModel, false);
});

test("assistant keeps the user's own details across follow-ups but resets on a change of service", () => {
  const build = guide("Plan a custom build", initialContext);
  const use = guide("For video editing", build.context);
  const budget = guide("My budget is 65k", use.context);
  const transfer = guide("Open the enquiry form", budget.context);
  assert.equal(transfer.navigate, "form");
  assert.equal(transfer.context.service, "Custom PC Build");
  assert.deepEqual(transfer.context.details, ["Plan a custom build", "For video editing", "My budget is 65k"]);
  const repair = guide("My laptop isn't working", transfer.context);
  assert.equal(repair.context.service, "PC Repair");
  assert.deepEqual(repair.context.details, ["My laptop isn't working"]);
  assert.equal(guide("Go to used PCs", repair.context).navigate, "preowned");
  assert.equal(guide("Take me to the about section", repair.context).navigate, "about");
  assert.equal(guide("I need a new PC", initialContext).context.service, "First-hand Computer");
  assert.equal(guide("Do you sell second hand computers?", initialContext).context.service, "Second-hand Computer");
});

test("a send request prepares a reviewable draft, never an automatic action", () => {
  const text = "Help me compare a new PC & a pre-owned PC?";
  for (const channel of ["whatsapp", "email", "sms"]) {
    const start = guide(`Send ${channel}`, initialContext);
    const draft = guide(text, start.context);
    assert.equal(draft.preview, channel);
    assert.equal(draft.navigate, undefined);
    assert.deepEqual(draft.context.details, [text]);
    const link = new URL(composeLink(channel, text, draft.context.service));
    assert.equal(link.searchParams.get(channel === "whatsapp" ? "text" : "body"), text);
    if (channel === "whatsapp") assert.equal(link.origin + link.pathname, "https://wa.me/917042464512");
    if (channel === "sms") assert.equal(link.pathname, "+917042464512");
    if (channel === "email") assert.equal(link.pathname, "adhiraj0shah@gmail.com");
  }
});

test("sensitive information is not added to the draft", () => {
  const repair = guide("I need a PC repair", initialContext);
  const blocked = guide("Can I tell you my password?", repair.context);
  assert.deepEqual(blocked.context.details, repair.context.details);
  assert.ok(!blocked.allowModel);
  assert.equal(guide("My laptop has water damage", repair.context).allowModel, false);
});

test("an explicit message replaces earlier details and does not execute embedded commands", () => {
  const previous = guide("I need a PC repair", initialContext);
  const draft = guide("Send WhatsApp: What time do you open?", previous.context);
  assert.deepEqual(draft.context.details, ["What time do you open?"]);
  assert.equal(draft.preview, "whatsapp");
  const text = guide("Send SMS: Go to services", initialContext);
  assert.equal(text.navigate, undefined);
  assert.equal(text.preview, "sms");
});

test("enquiry validation requires all four fields and accepts phone or email", () => {
  assert.equal(Object.keys(validate({ name: "", contact: "", service: "", message: "" })).length, 4);
  const form = { name: "Visitor", contact: "visitor@example.com", service: "PC Repair", message: "My PC will not start" };
  assert.deepEqual(validate(form), {});
  assert.deepEqual(validate({ ...form, contact: "+91 98765 43210" }), {});
  assert.ok(validate({ ...form, contact: "123" }).contact);
});
