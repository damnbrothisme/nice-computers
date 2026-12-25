import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;

/** Called by App when the Lenis instance is created or destroyed. */
export function registerLenis(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Smoothly scroll to a section by id. Uses Lenis when available and falls back
 * to the native scroll API for reduced-motion users or before Lenis boots.
 */
export function scrollToSection(id: string): void {
  if (typeof window === "undefined") return;

  const target = document.getElementById(id);
  if (!target) return;

  if (id === "home") {
    if (lenisInstance) {
      lenisInstance.scrollTo(0, {
        duration: 1,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
    return;
  }

  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      duration: 1,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }

  target.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}
