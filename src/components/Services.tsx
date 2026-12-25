import type { MouseEvent as ReactMouseEvent } from "react";
import type { ServiceOption } from "../config/site";
import {
  NEW_USED_INTRO,
  SERVICE_CHAPTERS,
  SERVICE_MEDIA,
  SERVICES_INTRO,
} from "../content/content";
import type { ChapterKey } from "../content/content";
import {
  Button,
  Eyebrow,
  HeadlineLines,
  Magnetic,
  Reveal,
} from "./ui";
import {
  CustomBuildVisual,
  FirstHandVisual,
  PreOwnedVisual,
  RepairVisual,
} from "./visuals/ServiceVisuals";

type EnquireHandler = (service: ServiceOption) => void;

function ChapterVisual({ chapterKey }: { chapterKey: ChapterKey }) {
  if (chapterKey === "repairs") return <RepairVisual />;
  if (chapterKey === "custom") return <CustomBuildVisual />;
  if (chapterKey === "preowned") return <PreOwnedVisual />;
  return <FirstHandVisual />;
}

function VisualFrame({ chapterKey }: { chapterKey: ChapterKey }) {
  const media = SERVICE_MEDIA[chapterKey];
  return (
    <figure className="visual-frame">
      <div className="visual-frame__stage">
        {media.src ? (
          <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
        ) : (
          <ChapterVisual chapterKey={chapterKey} />
        )}
      </div>
      {!media.src && <figcaption className="sr-only">NICE COMPUTERS concept illustration: {SERVICE_CHAPTERS[chapterKey].name}</figcaption>}
    </figure>
  );
}

function ServiceChapter({
  chapterKey,
  onEnquire,
}: {
  chapterKey: ChapterKey;
  onEnquire: EnquireHandler;
}) {
  const chapter = SERVICE_CHAPTERS[chapterKey];

  const handleEnquire = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    onEnquire(chapter.service);
  };

  return (
    <article className="chapter" id={chapterKey} aria-labelledby={`chapter-title-${chapterKey}`}>
      <div className="chapter__head">
        <span className="chapter__num">Service {chapter.number}</span>
        <span className="chapter__name">{chapter.name}</span>
        <span className="chapter__line" aria-hidden="true" />
      </div>
      <div className="chapter__grid">
        <Reveal className="chapter__copy" y={24} delay={0.04}>
          <h3 id={`chapter-title-${chapterKey}`} className="display chapter__title">
            <HeadlineLines headline={chapter.headline} stagger={0.085} />
          </h3>
          <p className="body-copy">{chapter.body}</p>
          <p className="chapter__note">{chapter.note}</p>
          <Magnetic strength={5}>
            <Button variant="ghost" href="#contact" onClick={handleEnquire}>
              {chapter.cta}
            </Button>
          </Magnetic>
        </Reveal>

        <Reveal className="chapter__visual" y={34} delay={0.12} amount={0.12}>
          <VisualFrame chapterKey={chapterKey} />
        </Reveal>
      </div>
    </article>
  );
}

/**
 * Services hold four chapters. Chapters 01–02 live in the main services block;
 * chapters 03–04 sit inside #new-used, which the navigation targets directly.
 */
export default function Services({ onEnquire }: { onEnquire: EnquireHandler }) {
  return (
    <section id="services" className="services section" aria-label="Services">
      <div className="shell">
        <header>
          <div className="section-head__top">
            <Eyebrow>{SERVICES_INTRO.eyebrow}</Eyebrow>
            <span className="mono-meta section-head__meta">{SERVICES_INTRO.meta}</span>
          </div>
          <h2 className="display section-head__title">
            <HeadlineLines headline={SERVICES_INTRO.title} stagger={0.09} />
          </h2>
          <div className="section-head__row">
            <Reveal>
              <p className="body-copy">{SERVICES_INTRO.body}</p>
            </Reveal>
          </div>
        </header>

        <ServiceChapter chapterKey="repairs" onEnquire={onEnquire} />
        <ServiceChapter chapterKey="custom" onEnquire={onEnquire} />

        <div id="new-used" className="newused">
          <div className="section-head">
            <div className="section-head__top">
              <Eyebrow>{NEW_USED_INTRO.eyebrow}</Eyebrow>
              <span className="mono-meta section-head__meta">{NEW_USED_INTRO.meta}</span>
            </div>
            <h2 className="display section-head__title">
              <HeadlineLines headline={NEW_USED_INTRO.title} stagger={0.09} />
            </h2>
            <div className="section-head__row">
              <Reveal>
                <p className="body-copy">{NEW_USED_INTRO.body}</p>
              </Reveal>
            </div>
          </div>

          <ServiceChapter chapterKey="preowned" onEnquire={onEnquire} />
          <ServiceChapter chapterKey="new" onEnquire={onEnquire} />
        </div>
      </div>
    </section>
  );
}
