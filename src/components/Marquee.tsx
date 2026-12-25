import { Fragment } from "react";
import { Star } from "./ui";

const MARQUEE_ITEMS = [
  { label: "Repairs", style: "solid" },
  { label: "Custom builds", style: "serif" },
  { label: "New computers", style: "outline" },
  { label: "Pre-owned computers", style: "solid" },
  { label: "Built right", style: "serif" },
] as const;

/**
 * Infinite typographic band. The visible track is duplicated for a seamless
 * loop and hidden from assistive tech; a plain sentence is provided instead.
 */
export default function Marquee() {
  return (
    <div className="marquee">
      <p className="sr-only">
        NICE COMPUTERS: computer repairs, custom PC builds, new computers and
        pre-owned computers. Technology, built right.
      </p>
      <div className="marquee__track" aria-hidden="true">
        {[0, 1].map((groupIndex) => (
          <div className="marquee__group" key={groupIndex}>
            {MARQUEE_ITEMS.map((item) => (
              <Fragment key={`${groupIndex}-${item.label}`}>
                <span
                  className={
                    item.style === "outline"
                      ? "marquee__item marquee__item--outline"
                      : item.style === "serif"
                        ? "marquee__item marquee__item--serif"
                        : "marquee__item"
                  }
                >
                  {item.label}
                </span>
                <Star className="marquee__star" />
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
