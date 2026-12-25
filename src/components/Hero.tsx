import { useRef, type MouseEvent, type PointerEvent } from "react";
import { ArrowDown } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import core from "../assets/nice-core.webp";
import { HERO_COPY } from "../content/content";
import { EASE_OUT } from "../lib/motion";
import { scrollToSection } from "../lib/scroll";
import { Button, HeadlineLines, Magnetic } from "./ui";

// Traces are registered to the motherboard in the image's own coordinates.
const traces = [
  "M198 214L307 214L362 246L414 246 M414 208L455 233",
  "M333 607L383 607L439 565L439 517L543 449",
  "M607 498L529 554L529 619L393 719",
  "M710 542L674 570L675 629L769 716",
  "M888 506L943 543L948 643L1055 720",
  "M980 447L1032 483L1037 551L1101 622",
  "M1250 463L1162 408L1103 407L1043 368",
  "M1243 217L1177 255L1111 255L1084 272",
  "M1036 244L1082 212L1081 176L1216 99",
  "M900 158L944 131L945 88L1037 35",
  "M536 25L541 138L570 154",
];

function CircuitLight() {
  return (
    <svg viewBox="0 0 1280 720" fill="none" className="circuit-light">
      <defs>
        <linearGradient id="edge-glow">
          <stop stopColor="#1674ff" stopOpacity="0" />
          <stop offset=".45" stopColor="#378eff" />
          <stop offset="1" stopColor="#0a52ef" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="core-glow" stroke="url(#edge-glow)" strokeWidth="18" d="M410 328L734 541M768 548L1080 318" />
      <g strokeLinecap="round" strokeWidth="1.55">
        {traces.map((d, index) => (
          <path key={d} d={d} className="circuit-trace" pathLength="1"
            style={{ animationDelay: `${index * -2.34}s`, animationDuration: `${5 + index % 4}s` }} />
        ))}
      </g>
    </svg>
  );
}

const go = (id: string) => (event: MouseEvent<HTMLElement>) => {
  event.preventDefault();
  scrollToSection(id);
};

export default function Hero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 85]);
  const opacity = useTransform(scrollYProgress, [0, 0.78], [1, 0]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 165]);
  const driftX = useSpring(0, { stiffness: 48, damping: 16 });
  const driftY = useSpring(0, { stiffness: 48, damping: 16 });

  function move(event: PointerEvent<HTMLElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    driftX.set(((event.clientX - box.left) / box.width - 0.5) * 26);
    driftY.set(((event.clientY - box.top) / box.height - 0.5) * 19);
  }

  const enter = (delay: number) => ({
    initial: reduce ? false as const : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.72, ease: EASE_OUT, delay: reduce ? 0 : delay },
  });

  return (
    <section id="home" ref={sectionRef} className="hero" aria-label="NICE COMPUTERS"
      onPointerMove={move} onPointerLeave={() => { driftX.set(0); driftY.set(0); }}>
      <motion.div aria-hidden="true" className="hero__backdrop" style={reduce ? undefined : { y: visualY, opacity }}>
        <motion.div className="hero__scene" style={{ x: driftX, y: driftY }}
          initial={reduce ? false : { scale: 1.12, opacity: .6 }}
          animate={{ scale: 1, opacity: 1 }} transition={{ ease: EASE_OUT, duration: 1.45 }}>
          <img src={core} alt="" width="2560" height="1440" fetchPriority="high" />
          {!reduce && <CircuitLight />}
        </motion.div>
      </motion.div>
      <motion.div className="hero__content shell" style={reduce ? undefined : { y: contentY, opacity }}>
        <motion.div className="hero__kicker" {...enter(.02)}>
          <span aria-hidden="true" /> NICE COMPUTERS
        </motion.div>
        <h1 className="display hero__title" aria-label="Technology. Built right.">
          <HeadlineLines headline={[[{ text: "TECHNOLOGY." }], [{ text: "BUILT RIGHT." }]]}
            play startDelay={.03} stagger={.09} />
        </h1>
        <motion.p className="hero__copy" {...enter(.23)}>{HERO_COPY.support}</motion.p>
        <motion.div className="hero__actions" {...enter(.31)}>
          <Magnetic strength={4}>
            <Button href="#services" icon="down" onClick={go("services")}>
              <span className="action-full">{HERO_COPY.ctaPrimary}</span>
              <span className="action-short">Explore Services</span>
            </Button>
          </Magnetic>
          <Magnetic strength={4}>
            <Button href="#contact" variant="ghost" onClick={go("contact")}>
              <span className="action-full">{HERO_COPY.ctaSecondary}</span>
              <span className="action-short">Contact Us</span>
            </Button>
          </Magnetic>
        </motion.div>
      </motion.div>
      <motion.div className="hero__foot shell" {...enter(.48)}>
        <a href="#services" className="hero__scroll" onClick={go("services")} aria-label={HERO_COPY.scrollCue}>
          <span><ArrowDown strokeWidth={1.5} size={17} /></span>{HERO_COPY.scrollCue}
        </a>
      </motion.div>
    </section>
  );
}
