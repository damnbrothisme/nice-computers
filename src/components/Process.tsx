import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import clsx from "clsx";
import { PROCESS_COPY } from "../content/content";
import { useMediaQuery } from "../lib/hooks";
import { EASE_OUT } from "../lib/motion";
import { Eyebrow, HeadlineLines, Reveal } from "./ui";

const STEPS = PROCESS_COPY.steps;
const STEP_COUNT = STEPS.length;

function stepFromProgress(value: number): number {
  return Math.min(STEP_COUNT - 1, Math.max(0, Math.floor(value * STEP_COUNT)));
}

/**
 * On desktop, the section is a tall scroll track with a sticky
 * stage. Scroll position selects the active step while a thin progress line
 * fills. Touch, narrow and reduced-motion visitors get the same story as a
 * clean stacked list, so no content depends on a scroll-jacking effect.
 */
export default function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const isDesktopWidth = useMediaQuery("(min-width: 1024px) and (min-height: 640px) and (pointer: fine)");
  const reduce = !!useReducedMotion();
  const useStickyStage = isDesktopWidth && !reduce;

  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 28,
    mass: 0.4,
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (!useStickyStage) return;
    const next = stepFromProgress(value);
    setActive((previous) => (previous === next ? previous : next));
  });

  useEffect(() => {
    if (!useStickyStage) return;
    setActive(stepFromProgress(scrollYProgress.get()));
  }, [useStickyStage, scrollYProgress]);

  return (
    <section
      id="process"
      ref={sectionRef}
      className={clsx("process", useStickyStage ? "process--sticky" : "section")}
      style={useStickyStage ? { height: "380vh" } : undefined}
      aria-label="How we work"
    >
      {useStickyStage ? (
        <div className="process__sticky">
          <div className="shell process__grid">
            <div className="process__intro">
              <div className="process__eyebrow">
                <Eyebrow>{PROCESS_COPY.eyebrow}</Eyebrow>
              </div>
              <h2 className="display process__title">
                <HeadlineLines headline={PROCESS_COPY.title} stagger={0.09} />
              </h2>
              <p className="body-copy process__copy">{PROCESS_COPY.body}</p>

              <ul className="process__legend" aria-hidden="true">
                {STEPS.map((step, index) => (
                  <li
                    key={step.number}
                    className={clsx(
                      "process__legend-item",
                      index === active && "process__legend-item--active"
                    )}
                  >
                    <span>{step.number}</span>
                    <span>{step.title}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="process__stage" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`ghost-${active}`}
                  className="process__ghost"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                >
                  {STEPS[active].number}
                </motion.span>
              </AnimatePresence>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  className="process__step-body"
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                >
                  <span className="process__step-meta">
                    Step {STEPS[active].number} of{" "}
                    {String(STEP_COUNT).padStart(2, "0")}
                  </span>
                  <h3 className="process__step-title">{STEPS[active].title}</h3>
                  <p className="process__step-copy">{STEPS[active].body}</p>
                </motion.div>
              </AnimatePresence>

              <div className="process__pips" aria-hidden="true">
                {STEPS.map((step, index) => (
                  <span
                    key={step.number}
                    className={clsx(
                      "process__pip",
                      index <= active && "process__pip--on"
                    )}
                  />
                ))}
              </div>

              <div className="process__progress" aria-hidden="true">
                <motion.span
                  className="process__progress-fill"
                  style={{ scaleX: smoothProgress }}
                />
              </div>
            </div>

            {/* Accessible equivalent of the visual sticky stage. */}
            <ol className="sr-only">
              {STEPS.map((step) => (
                <li key={step.number}>
                  <strong>
                    Step {step.number}: {step.title}.
                  </strong>{" "}
                  {step.body}
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : (
        <div className="shell">
          <div className="process__eyebrow">
            <Eyebrow>{PROCESS_COPY.eyebrow}</Eyebrow>
          </div>
          <h2 className="display process__title">
            <HeadlineLines headline={PROCESS_COPY.title} stagger={0.09} />
          </h2>
          <p className="body-copy process__copy">{PROCESS_COPY.body}</p>

          <ol className="process__stack">
            {STEPS.map((step) => (
              <li key={step.number} className="process-step">
                <Reveal y={22} amount={0.25}>
                  <div className="process-step__head">
                    <span className="process-step__num" aria-hidden="true">
                      {step.number}
                    </span>
                    <span className="mono-meta process-step__meta">
                      Step {step.number} of {String(STEP_COUNT).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="display process-step__title">{step.title}</h3>
                  <p className="process-step__copy">{step.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>

          <p className="process__stack-note">{PROCESS_COPY.stackNote}</p>
        </div>
      )}
    </section>
  );
}
