import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import type { MouseEventHandler, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import clsx from "clsx";
import { EASE_OUT } from "../lib/motion";
import type { Headline } from "../content/content";

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */
type IconProps = { className?: string };

export function WhatsApp({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 17a9.4 9.4 0 1 1 3.2 3L2 21.5z" stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round" />
      <path d="M9.5 7.3 10.6 10c.1.3 0 .6-.2.9l-.9 1c.9 1.7 1.7 2.5 3.3 3.2l1.1-1.3c.2-.2.6-.3.9-.2l2.4 1.2c.3.1.4.3.4.6-.1 1.7-1.8 2.8-3.7 2.2-3-.9-6.8-4.6-7.2-7.6-.2-1.2.9-3.2 2.2-3.1.4 0 .5.1.6.4Z" fill="currentColor" />
    </svg>
  );
}

export function Star({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" className={className}>
      <path d="M12 0c.6 6.6 4.8 10.8 12 12-7.2 1.2-11.4 5.4-12 12-.6-6.6-4.8-10.8-12-12C7.2 10.8 11.4 6.6 12 0Z" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Eyebrow                                                             */
/* ------------------------------------------------------------------ */
export function Eyebrow({
  children,
  dot = true,
  line = false,
  className,
}: {
  children: ReactNode;
  dot?: boolean;
  line?: boolean;
  className?: string;
}) {
  return (
    <span className={clsx("eyebrow", className)}>
      {dot ? <i className="eyebrow__dot" aria-hidden="true" /> : null}
      <span>{children}</span>
      {line ? <i className="eyebrow__line" aria-hidden="true" /> : null}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons + magnetic interaction                                      */
/* ------------------------------------------------------------------ */
type ButtonIcon = "up-right" | "right" | "down";

export type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "ghost";
  size?: "md" | "sm";
  icon?: ButtonIcon;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
  block?: boolean;
  className?: string;
  ariaLabel?: string;
};

function renderIcon(icon: ButtonIcon) {
  if (icon === "right") return <ArrowRight />;
  if (icon === "down") return <ArrowDown />;
  return <ArrowUpRight />;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  icon = "up-right",
  href,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  block = false,
  className,
  ariaLabel,
}: ButtonProps) {
  const classes = clsx(
    "btn",
    `btn--${variant}`,
    size === "sm" && "btn--sm",
    block && "btn--block",
    className
  );

  const inner = (
    <>
      <span className="btn__label">{children}</span>
      <span className="btn__icon" aria-hidden="true">
        {loading ? <span className="btn__spinner" /> : renderIcon(icon)}
      </span>
    </>
  );

  if (href && !disabled) {
    return (
      <a
        href={href}
        className={classes}
        data-icon={icon}
        onClick={onClick}
        aria-label={ariaLabel}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      data-icon={icon}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
    >
      {inner}
    </button>
  );
}

/** Small magnetic pull for primary actions. Mouse-only and disabled for reduced motion. */
export function Magnetic({
  children,
  strength = 6,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 230, damping: 20, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 230, damping: 20, mass: 0.35 });

  const handleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - rect.left) / rect.width - 0.5) * strength * 2);
    y.set(((event.clientY - rect.top) / rect.height - 0.5) * strength * 2);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={clsx("magnetic", className)}
      style={{ x: springX, y: springY }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Motion primitives                                                   */
/* ------------------------------------------------------------------ */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  once = true,
  amount = 0.2,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  amount?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: reduce ? 0 : 0.9, ease: EASE_OUT, delay: reduce ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}

/** A single line of display type that slides up from behind a mask. */
export function LineReveal({
  children,
  delay = 0,
  play,
  once = true,
  amount = 0.35,
  duration = 0.95,
}: {
  children: ReactNode;
  delay?: number;
  /** Provide during an intro-controlled animation; omit to trigger when scrolled into view. */
  play?: boolean;
  once?: boolean;
  amount?: number;
  duration?: number;
}) {
  const reduce = useReducedMotion();

  /**
   * The in-view trigger sits on the OUTER mask. The inner line starts shifted
   * below it and is clipped by `overflow: hidden`, so observing the inner span
   * directly would never report an intersection. Variants carry the motion
   * from the outer wrapper down to the clipped line.
   */
  const triggerProps =
    play === undefined
      ? {
          initial: reduce ? false : ("hidden" as const),
          whileInView: "show" as const,
          viewport: { once, amount },
        }
      : {
          initial: reduce ? false : ("hidden" as const),
          animate: play ? ("show" as const) : ("hidden" as const),
        };

  return (
    <motion.span
      className="line-mask"
      variants={{ hidden: {}, show: {} }}
      {...triggerProps}
    >
      <motion.span
        variants={{
          hidden: { y: reduce ? "0%" : "112%" },
          show: {
            y: "0%",
            transition: {
              duration: reduce ? 0 : duration,
              ease: EASE_OUT,
              delay: reduce ? 0 : delay,
            },
          },
        }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

function withAccentDot(text: string): ReactNode {
  if (!text.endsWith(".")) return text;
  return (
    <>
      {text.slice(0, -1)}
      <span className="dot-accent">.</span>
    </>
  );
}

/**
 * Renders a structured headline (one mask per line, optional serif segments).
 * A trailing full stop is tinted electric blue throughout the site.
 */
export function HeadlineLines({
  headline,
  play,
  startDelay = 0,
  stagger = 0.09,
  once = true,
  amount = 0.35,
}: {
  headline: Headline;
  play?: boolean;
  startDelay?: number;
  stagger?: number;
  once?: boolean;
  amount?: number;
}) {
  return (
    <>
      {headline.map((line, lineIndex) => (
        <LineReveal
          key={lineIndex}
          delay={startDelay + lineIndex * stagger}
          play={play}
          once={once}
          amount={amount}
        >
          {line.map((segment, segmentIndex) =>
            segment.serif ? (
              <em key={segmentIndex}>{withAccentDot(segment.text)}</em>
            ) : (
              <span key={segmentIndex}>{withAccentDot(segment.text)}</span>
            )
          )}
        </LineReveal>
      ))}
    </>
  );
}
