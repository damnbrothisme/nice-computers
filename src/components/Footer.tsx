import type { MouseEvent as ReactMouseEvent } from "react";
import { FOOTER_COPY } from "../content/content";
import { contact, NAV_ITEMS } from "../config/site";
import type { ServiceOption } from "../config/site";
import { scrollToSection } from "../lib/scroll";
import { ArrowUp } from "lucide-react";
import { Logo } from "./Brand";

const FOOTER_SERVICES: { label: string; service: ServiceOption }[] = [
  { label: "PC repairs", service: "PC Repair" },
  { label: "Custom PC builds", service: "Custom PC Build" },
  { label: "Second-hand computers", service: "Second-hand Computer" },
  { label: "First-hand computers", service: "First-hand Computer" },
];

/** Footer: brand sign-off, sitemap, contact details and service shortcuts. */
export default function Footer({
  onEnquire,
}: {
  onEnquire: (service: ServiceOption) => void;
}) {
  const year = new Date().getFullYear();

  const handleAnchor =
    (id: string) => (event: ReactMouseEvent<HTMLElement>) => {
      event.preventDefault();
      scrollToSection(id);
    };

  return (
    <footer className="footer" aria-label="Site footer">
      <div className="shell">
        <div className="footer__top">
          <div>
            <a
              href="#home"
              className="nav__logo"
              aria-label="NICE COMPUTERS back to top"
              onClick={handleAnchor("home")}
            >
              <Logo className="logo logo--lg" />
            </a>
            <p className="footer__tagline">{FOOTER_COPY.tagline}</p>
            <div className="footer__links mt-4">
              <a className="footer__link" href={contact.phone.href}>{contact.phone.value}</a>
              <a className="footer__link" href={contact.email.href}>{contact.email.value}</a>
              <a className="footer__link" href={contact.maps.href} target="_blank" rel="noreferrer">{contact.maps.value}</a>
            </div>
          </div>

          <nav aria-label="Footer navigation">
            <p className="footer__heading">Explore</p>
            <div className="footer__links">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="footer__link"
                  onClick={handleAnchor(item.id)}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <div>
            <p className="footer__heading">Start with a service</p>
            <div className="footer__links">
              {FOOTER_SERVICES.map((item) => (
                <button
                  key={item.service}
                  type="button"
                  className="footer__link"
                  onClick={() => onEnquire(item.service)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <div className="footer__bottom-group">
            <span>© {year} NICE COMPUTERS</span>
            <i aria-hidden="true" />
            <span>{FOOTER_COPY.note}</span>
          </div>
          <button
            type="button"
            className="footer__top-btn"
            onClick={() => scrollToSection("home")}
          >
            Back to top
            <ArrowUp />
          </button>
        </div>
      </div>

      <div className="footer__wordmark" aria-hidden="true">
        NICE COMPUTERS
      </div>
    </footer>
  );
}
