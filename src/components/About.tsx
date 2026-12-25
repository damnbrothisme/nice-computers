import { ABOUT_COPY } from "../content/content";
import { MapPin, ArrowUpRight } from "lucide-react";
import { contact } from "../config/site";
import { Logo } from "./Brand";
import { Eyebrow, HeadlineLines, Reveal } from "./ui";

export default function About() {
  return (
    <section id="about" className="about section" aria-label="About NICE COMPUTERS">
      <div className="shell">
        <div className="about__head">
          <Eyebrow>{ABOUT_COPY.eyebrow}</Eyebrow>
          <span className="mono-meta">{ABOUT_COPY.meta}</span>
        </div>

        <h2 className="display about__title">
          <HeadlineLines headline={ABOUT_COPY.title} stagger={0.1} />
        </h2>

        <div className="about__grid">
          <div className="about__story">
            {ABOUT_COPY.paragraphs.map((paragraph, index) => (
              <Reveal key={paragraph.slice(0, 24)} delay={index * 0.08} y={22}>
                <p className={index === 0 ? "body-copy body-copy--lg" : "body-copy"}>
                  {paragraph}
                </p>
              </Reveal>
            ))}

            <Reveal delay={0.1} y={22}>
              <p className="about__pull">{ABOUT_COPY.pullQuote}</p>
            </Reveal>

            <div className="about__values">
              {ABOUT_COPY.values.map((value, index) => (
                <Reveal key={value.title} delay={0.06 * index} y={18} amount={0.35}>
                  <div className="about__value">
                    <h3>
                      <i aria-hidden="true" />
                      {value.title}
                    </h3>
                    <p>{value.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal y={32} delay={0.12} amount={0.15}>
            <figure className="brand-sheet" role="img" aria-label="NICE COMPUTERS logo artwork in white and orange">
              <div><Logo /></div>
              <div><Logo variant="hex" /></div>
              <div><Logo variant="signal" /></div>
            </figure>
            <a className="about__location" href={contact.maps.href} target="_blank" rel="noreferrer">
              <MapPin size={18} /> {contact.maps.value} <ArrowUpRight size={18} />
            </a>
            {ABOUT_COPY.fileRows.map(row => row.value && (
              <p className="body-copy" key={row.label}>{row.label}: {row.value}</p>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
