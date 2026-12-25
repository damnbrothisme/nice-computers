import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { SCROLL_SECTIONS, type ServiceOption } from "./config/site";
import { scrollToSection, registerLenis } from "./lib/scroll";
import { useActiveSection, useMediaQuery } from "./lib/hooks";
import Navbar from "./components/Navbar";
import Assistant from "./components/Assistant";
import Hero from "./components/Hero";
import Services from "./components/Services";
import About from "./components/About";
import Marquee from "./components/Marquee";
import Process from "./components/Process";
import Contact from "./components/Contact";
import type { EnquiryPreselection } from "./components/EnquiryForm";
import Footer from "./components/Footer";

export default function App() {
  const [preselection, setPreselection] = useState<EnquiryPreselection | null>(null);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const active = useActiveSection(SCROLL_SECTIONS);

  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (!anchor) return;
    const frame = requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);

  /* Lenis smooth scrolling for pointer users; reduced-motion visitors keep the
     browser's native scroll exactly as it is. */
  useEffect(() => {
    if (reduceMotion) return;

    const lenis = new Lenis({
      autoRaf: true,
      duration: .9,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.6,
    });

    registerLenis(lenis);
    return () => {
      registerLenis(null);
      lenis.destroy();
    };
  }, [reduceMotion]);

  const handleEnquire = useCallback((service: ServiceOption, message?: string) => {
    setPreselection({ service, message });
    requestAnimationFrame(() => scrollToSection("enquiry-form-card"));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Navbar active={active} />
      <Assistant nearContact={active === "contact"} onEnquire={handleEnquire} />

      <main id="main" tabIndex={-1}>
        <Hero />
        <Services onEnquire={handleEnquire} />
        <About />
        <Marquee />
        <Process />
        <Contact preselection={preselection} />
      </main>

      <Footer onEnquire={handleEnquire} />
    </MotionConfig>
  );
}
