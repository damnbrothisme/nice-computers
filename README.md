# NICE COMPUTERS

The site can run as a static page, or with a small Node server for automatic shop notifications and optional generative chat. Both use `src/config/business.json` for public business information. Change those values in one place, rebuild, and restart the server.

## Quick start

Use Node 20.19+ or a current Node LTS.

```sh
npm ci
npm run dev
npx tsc --noEmit
node --test tests/*.test.mjs
npm run build
npm run preview
```

`npm run build` produces a self-contained `dist/index.html`. The Vite development and preview servers are frontend-only. The default static experience needs no accounts or keys:

- Phone, WhatsApp, SMS, email and Google Maps open the device's corresponding app or site. The map searches for the supplied area, not an unverified storefront pin. Opening hours are left empty; the page suggests calling before visiting.
- The contact form validates the enquiry, offers an editable review and prepares a message for the chosen app. The visitor must press Send there. Copy is available for devices without an app handler.
- **Ask NICE AI** classifies questions on the device using word and character features from shop-specific examples. It uses curated answers, remembers relevant details in the current conversation and can prepare a draft. It is not a general-purpose language model in this mode. Try "My PC won't start", "Plan a custom build", "Go to used PCs", "Open the enquiry form" or "Send WhatsApp: I'd like to arrange a PC repair".
- New conversation clears the chat. The website does not save messages to a database or send silent notifications based on browsing. The assistant cannot access a visitor's devices, business accounts or other enquiries.

## Automatic notifications

Use the included server on a Node host if visitors should be able to submit enquiries without opening a separate app. No notification service is active by default. Choose at least one delivery channel. The model key is **not** required for delivery.

1. Run `npm ci` and `npm run build` on the server.
2. Configure private environment variables using your host's secret settings or copy `.env.server.example` to `.env.server` locally. Never put a provider key, token or app password in a `VITE_` variable, the browser, the public JSON or a committed file.
3. Start with `node server.mjs` for host-managed variables or `node --env-file=.env.server server.mjs` for a local file. The default port is 3000. Visit this Node address, not the Vite preview port. Use HTTPS in production and set `SITE_ORIGIN` to the exact public origin, e.g. `https://yourdomain.example` without a trailing slash.
4. The server advertises only the names of enabled features to the page. Both forms switch to **Send enquiry** for configured notifications. Test each enabled channel and confirm receipt in your own inbox or provider console before launch.

**Gmail:** Set `GMAIL_APP_PASSWORD` to a Google app password for the sending account. `GMAIL_USER` defaults to the shop email; set it if a different authorised Gmail account sends notifications. Use [Google 2-Step Verification and an app password](https://nodemailer.com/guides/using-gmail), never the regular account password. Your host must allow outgoing SMTP over TLS.

**SMS:** Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_SMS_FROM` to credentials and an authorised SMS-capable sender. Enable the intended destination country and follow [India messaging requirements](https://www.twilio.com/en-us/guidelines/in/sms). SMS can incur charges for multiple segments.

**WhatsApp:** Use `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_SERVICE_SID` (a Twilio Messaging Service with a WhatsApp Business sender) and `TWILIO_WHATSAPP_CONTENT_SID` (an approved template). Use a separate, authorised sender and an opted-in recipient. The [approved template](https://www.twilio.com/docs/whatsapp/tutorial/send-whatsapp-notification-messages-templates) must use `{{1}}` for service, `{{2}}` for name, `{{3}}` for reply contact and `{{4}}` for the message. Example: `NICE COMPUTERS: New website enquiry for {{1}}. Customer: {{2}}. Contact: {{3}}. Message: {{4}}. Please follow up directly.`

On an explicit form submission, `POST /api/enquiry` validates the fields and notifies all enabled channels. It only targets the shop recipients in the public config, never a destination supplied in chat or a request. A submission is confirmed only if at least one provider accepts it, which is not a delivery receipt. The API returns `accepted` channel names. Check provider logs for final delivery or partial failures. If no submission is confirmed, the form retains the draft and offers manual links. Do not use the manual option as an automatic retry.

The server limits requests per connection IP per minute (5 enquiries and 24 chat requests). Use provider quotas, abuse protection and rate limits at the proxy or platform edge for public deployments, especially with multiple instances or a shared reverse proxy. Configure a privacy notice for the providers you enable. The tests use only local mocks and do not message real people.

## Optional language model

Set `OPENAI_API_KEY` on the Node host to enable the [OpenAI Responses API](https://developers.openai.com/api/docs/guides/structured-outputs). `OPENAI_MODEL` defaults to `gpt-5.4-mini`; choose a model with Responses and Structured Outputs access. Standard shop facts, page navigation and message controls stay local. For other questions the server sends up to eight recent chat turns with `store: false` and basic phone/email redaction. Don't enter sensitive data into chat. The enquiry form is separate and its fields are not sent to the model. The response is limited to text and a service suggestion. No generated links or tool calls are executed. Provider failure uses the on-device guide.

## Other configuration

- An existing alternative `VITE_CONTACT_ENDPOINT` set at **build** time takes precedence over the bundled notification server. This public URL must accept a JSON POST `{ name, contact, service, message }` and respond with HTTP 204 or successful JSON `{ "ok": true }` or `{ "success": true }`. Keep credentials on that server.
- The three supplied logo treatments are traced as resolution-independent marks in `src/components/Brand.tsx`. The processor artwork is a concept render, not a product photograph. To replace any service illustration with an actual shop photo, import the photo from `src/assets` in `src/content/content.ts` and use the imported URL as its `SERVICE_MEDIA` entry's `src`. Update `alt` to describe the photo. Vite will inline imported files in the build.
- Unconfirmed history and team details stay unpublished in `ABOUT_COPY.fileRows` until a value is provided. Prices, hardware configurations and stock levels are not hard-coded.
