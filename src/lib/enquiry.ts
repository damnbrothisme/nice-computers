import { DELIVERY_CHANNELS, FORM_ENDPOINT, SERVICE_OPTIONS, type ServiceOption } from "../config/site";

export const MESSAGE_LIMIT = 800;
export const canSubmit = Boolean(FORM_ENDPOINT || DELIVERY_CHANNELS.length);

export type Enquiry = {
  name: string;
  contact: string;
  service: ServiceOption | "";
  message: string;
};
export type Errors = Partial<Record<keyof Enquiry, string>>;

export function validate(values: Enquiry) {
  const errors: Errors = {};
  const name = values.name.trim();
  const reply = values.contact.trim();
  const digits = reply.replace(/\D/g, "");
  const validPhone = /^\+?[\d\s().-]+$/.test(reply) && digits.length >= 7 && digits.length <= 15;
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(reply);
  if (name.length < 2 || !/\p{L}/u.test(name)) errors.name = "Please enter your name.";
  if (!validEmail && !validPhone) errors.contact = "Enter a valid email or phone number.";
  if (!values.service || !SERVICE_OPTIONS.includes(values.service)) errors.service = "Select a service.";
  if (values.message.trim().length < 10) errors.message = "Please give a little more detail (at least 10 characters).";
  if (values.message.length > MESSAGE_LIMIT) errors.message = `Keep the message under ${MESSAGE_LIMIT} characters.`;
  return errors;
}

export function summaryFor({ name, contact, service, message }: Enquiry) {
  return [
    `NICE COMPUTERS | ${service}`,
    `Name: ${name.trim()}`,
    `Contact: ${contact.trim()}`,
    "",
    message.trim(),
  ].join("\n");
}

export async function sendEnquiry(values: Enquiry) {
  if (!canSubmit) throw new Error("No provider configured");
  const response = await fetch(FORM_ENDPOINT || "/api/enquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      service: values.service, name: values.name.trim(),
      contact: values.contact.trim(), message: values.message.trim(),
    }),
    signal: AbortSignal.timeout(22000),
  });
  // A static host may return index.html with HTTP 200 for an unknown API route.
  if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
    throw new Error("Submission not accepted");
  }
  if (FORM_ENDPOINT && response.status === 204) return;
  const data = await response.json();
  if (data?.ok !== true && data?.success !== true) throw new Error("Submission not confirmed");
}
