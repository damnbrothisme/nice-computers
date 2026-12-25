import { ArrowUpRight, Clock3, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { contact, shop } from "../config/site";
import { CONTACT_COPY } from "../content/content";
import EnquiryForm, { type EnquiryPreselection } from "./EnquiryForm";
import { Eyebrow, HeadlineLines, Reveal, WhatsApp } from "./ui";

const routes = [
  { ...contact.whatsapp, Icon: WhatsApp },
  { ...contact.phone, Icon: Phone },
  { ...contact.email, Icon: Mail },
  { ...contact.sms, Icon: MessageSquare },
  { ...contact.maps, Icon: MapPin },
];

export default function Contact({ preselection }: { preselection: EnquiryPreselection | null }) {
  return (
    <section id="contact" className="contact section" aria-label="Contact NICE COMPUTERS">
      <div className="shell">
        <div className="contact__head"><Eyebrow>{CONTACT_COPY.eyebrow}</Eyebrow></div>
        <h2 className="display contact__title" aria-label="Contact NICE COMPUTERS">
          <HeadlineLines headline={CONTACT_COPY.title} />
        </h2>
        <div className="contact__grid">
          <Reveal className="contact__intro" amount={.1}>
            <p className="body-copy body-copy--lg contact__lede">{CONTACT_COPY.lede}</p>
            <address className="channels not-italic">
              {routes.map(({ label, href, value, Icon }) => (
                <a key={label} className="channel" href={href}
                  target={href.startsWith("https:") ? "_blank" : undefined} rel="noreferrer">
                  <span className="channel__icon"><Icon /></span>
                  <span>
                    <span className="channel__title">{label}</span>
                    <span className="channel__value">{value}</span>
                    {label === contact.maps.label && <span className="map-link">Open in Google Maps</span>}
                  </span>
                  <ArrowUpRight className="channel__arrow" size={19} />
                </a>
              ))}
              <div className="channel">
                <span className="channel__icon"><Clock3 /></span>
                <span>
                  <span className="channel__title">Opening hours</span>
                  <span className="channel__value">
                    {shop.hours || <a href={contact.phone.href}>Call to confirm before visiting</a>}
                  </span>
                </span>
              </div>
            </address>
          </Reveal>
          <Reveal delay={.08} amount={.08}>
            <EnquiryForm preselection={preselection} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
