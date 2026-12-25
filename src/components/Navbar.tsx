import { useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { ArrowUpRight, Phone } from "lucide-react";
import { contact, NAV_ITEMS } from "../config/site";
import { useScrollPast } from "../lib/hooks";
import { scrollToSection } from "../lib/scroll";
import { EASE_OUT } from "../lib/motion";
import { Logo } from "./Brand";
import { Button } from "./ui";

const ACTIVE_TRANSITION = { type: "spring" as const, stiffness: 360, damping: 32, mass: 0.6 };

/**
 * Floating navigation. Transparent over the hero, frosted glass once the page
 * moves, with a spring-animated active indicator and a full-screen mobile
 * overlay whose links enter in a stagger.
 */
export default function Navbar({ active }: { active: string }) {
  const reduce = !!useReducedMotion();
  const scrolled = useScrollPast(30);
  const activeId = active === "process" ? "about" : active;

  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef<string | null>(null);

  /* Close the overlay automatically if the viewport grows to desktop. */
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mql.matches) setOpen(false);
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  /* Lock page scroll while the overlay is open. */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("menu-open", open);
    const others = document.querySelectorAll<HTMLElement>("#main, .footer, .assistant-launch");
    others.forEach(el => el.inert = open);
    return () => {
      root.classList.remove("menu-open");
      others.forEach(el => el.inert = false);
    };
  }, [open]);

  /* Escape closes the menu and returns focus to the toggle. */
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key === "Tab") {
        const links = headerRef.current?.querySelectorAll<HTMLElement>("a, button:not([disabled])");
        if (!links?.length) return;
        const first = links[0];
        const last = links[links.length - 1];
        if (document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus(), 420);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  /* The click that navigates from inside the overlay sets a destination here.
     It is carried out once the overlay has released its scroll lock. */
  useEffect(() => {
    if (open || !pendingScroll.current) return;
    const destination = pendingScroll.current;
    pendingScroll.current = null;
    const timer = window.setTimeout(() => scrollToSection(destination), 70);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleAnchor = (id: string) => (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    scrollToSection(id);
  };

  const handleMenuAnchor = (id: string) => (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    pendingScroll.current = id;
    setOpen(false);
  };

  const handleLogoClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (open) {
      pendingScroll.current = "home";
      setOpen(false);
    } else {
      scrollToSection("home");
    }
  };

  return (
    <motion.div
      ref={headerRef}
      className="nav-wrap"
      initial={reduce ? false : { y: -14, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.6, ease: EASE_OUT }}
    >
      <header className={clsx("nav", scrolled && "nav--scrolled", open && "nav--open")}>
        <a
          href="#home"
          className="nav__logo"
          aria-label="NICE COMPUTERS home"
          onClick={handleLogoClick}
        >
          <Logo className="logo" />
        </a>

        <nav className="nav__links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={clsx("nav__link", isActive && "nav__link--active")}
                aria-current={isActive ? "location" : undefined}
                onClick={handleAnchor(item.id)}
              >
                {isActive ? (
                  <motion.span
                    layoutId="current-location"
                    className="nav__indicator"
                    transition={reduce ? { duration: 0 } : ACTIVE_TRANSITION}
                  />
                ) : null}
                <span className="nav__link-label">{item.label}</span>
              </a>
            );
          })}
        </nav>

        <a className="nav__phone" href={contact.phone.href} aria-label={`Call NICE COMPUTERS on ${contact.phone.value}`}>
          <Phone size={16} strokeWidth={1.8} /> <span>{contact.phone.value}</span>
        </a>

        <button
          ref={toggleRef}
          type="button"
          className={clsx("nav__hamburger", open && "is-open")}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="nav__hamburger-lines" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            data-lenis-prevent=""
            className="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: reduce ? 0 : 0.38, ease: EASE_OUT }}
          >
            <motion.nav
              className="mobile-menu__list"
              aria-label="Mobile navigation"
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{
                show: {
                  transition: {
                    staggerChildren: reduce ? 0 : 0.06,
                    delayChildren: reduce ? 0 : 0.08,
                  },
                },
                hidden: {
                  transition: { staggerChildren: 0, staggerDirection: -1 },
                },
              }}
            >
              {NAV_ITEMS.map((item, index) => {
                const isActive = activeId === item.id;
                return (
                  <motion.a
                    key={item.id}
                    ref={index === 0 ? firstLinkRef : undefined}
                    href={`#${item.id}`}
                    className={clsx(
                      "mobile-menu__item",
                      isActive && "mobile-menu__item--active"
                    )}
                    aria-current={isActive ? "location" : undefined}
                    variants={{
                      hidden: {
                        opacity: 0,
                        y: reduce ? 0 : 22,
                        transition: { duration: reduce ? 0 : 0.16, ease: EASE_OUT },
                      },
                      show: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: reduce ? 0 : 0.65, ease: EASE_OUT },
                      },
                    }}
                    onClick={handleMenuAnchor(item.id)}
                  >
                    <span className="mobile-menu__link-main">
                      <span className="mobile-menu__index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <ArrowUpRight className="mobile-menu__arrow" />
                  </motion.a>
                );
              })}
            </motion.nav>

            <motion.div
              className="mobile-menu__foot"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: .16 } }}
              transition={{
                duration: reduce ? 0 : 0.6,
                ease: EASE_OUT,
                delay: reduce ? 0 : 0.26,
              }}
            >
              <Button
                variant="primary"
                size="sm"
                href="#contact"
                onClick={handleMenuAnchor("contact")}
              >
                Start an enquiry
              </Button>
              <div className="mobile-menu__foot-line">
                <a href={contact.phone.href}>{contact.phone.value}</a>
                <i aria-hidden="true" />
                <a href={contact.maps.href} target="_blank" rel="noreferrer">{contact.maps.value}</a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
