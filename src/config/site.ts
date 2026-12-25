import shop from "./business.json";

export { shop };

export const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "new-used", label: "New & Used PCs" },
  { id: "contact", label: "Contact" },
] as const;

export type NavItemId = (typeof NAV_ITEMS)[number]["id"];

/** Page order, used by the scroll-spy that drives the navigation indicator. */
export const SCROLL_SECTIONS = [
  "home",
  "services",
  "new-used",
  "about",
  "process",
  "contact",
] as const;

export type ServiceOption = keyof typeof shop.services;
export const SERVICE_OPTIONS = Object.keys(shop.services) as ServiceOption[];
export const MESSAGE_CHANNELS = ["whatsapp", "email", "sms"] as const;
export type MessageChannel = (typeof MESSAGE_CHANNELS)[number];

const displayPhone = (number: string) => number.replace(/^\+91/, "+91 ");
export const contact = {
  whatsapp: { label: "WhatsApp", value: displayPhone(shop.whatsapp), href: `https://wa.me/${shop.whatsapp.replace(/\D/g, "")}` },
  phone: { label: "Phone", value: displayPhone(shop.phone), href: `tel:${shop.phone}` },
  email: { label: "Email", value: shop.email, href: `mailto:${shop.email}` },
  sms: { label: "SMS", value: displayPhone(shop.phone), href: `sms:${shop.phone}` },
  maps: {
    label: "Shop address",
    value: shop.address,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`,
  },
};

export function composeLink(channel: MessageChannel, body: string, service: ServiceOption) {
  const base = contact[channel].href;
  if (!body) return base;
  const encoded = encodeURIComponent(body);
  if (channel === "whatsapp") return `${base}?text=${encoded}`;
  if (channel === "email") {
    const subject = encodeURIComponent(`NICE COMPUTERS | ${service}`);
    return `${base}?subject=${subject}&body=${encoded}`;
  }
  // iOS Messages uses &body even when the recipient is the only other field.
  const ios = typeof navigator !== "undefined" && (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
  return `${base}${ios ? "&" : "?"}body=${encoded}`;
}

// Only capability names are included in the page. Secrets stay on the server.
const features = typeof document === "undefined" ? [] :
  document.querySelector<HTMLMetaElement>('meta[name="nice-features"]')?.content.split(",") ?? [];
export const REMOTE_AI = features.includes("ai");
export const DELIVERY_CHANNELS = MESSAGE_CHANNELS.filter((key) => features.includes(key));
export const FORM_ENDPOINT: string = import.meta.env.VITE_CONTACT_ENDPOINT?.trim() || "";
