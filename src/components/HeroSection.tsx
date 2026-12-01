"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { FadeIn } from "@/components/AnimatedSection";
import { ContactDialog } from "@/components/ContactDialog";
import { ProfileChatLauncher } from "@/components/ProfileChatLauncher";
import { useProfileChatOpen } from "@/hooks/useProfileChatOpen";
import { MotionReveal } from "@/components/MotionReveal";
import { useIsMobileViewport } from "@/hooks/useIsMobileViewport";
import { useScrollParallaxY } from "@/hooks/useScrollParallaxY";

const HIGHLIGHTS = [
  "deep research",
  "visual thinking",
  "high empathy",
  "untapped potential",
  "seamless inclusivity",
] as const;

const CYCLE_MS = 3800;
const HEADLINE_FONT =
  "text-3xl font-medium leading-[1.15] text-text-primary md:text-4xl lg:text-[2.75rem]";

const wordTransition = {
  duration: 0.52,
  ease: [0.22, 1, 0.36, 1] as const,
};

function KineticTagline() {
  const prefersReducedMotion = useReducedMotion();
  const chatOpen = useProfileChatOpen();
  const pauseMotion = prefersReducedMotion || chatOpen;
  const [phase, setPhase] = useState(0);
  const [wordWidths, setWordWidths] = useState<number[]>([]);
  const measureRef = useRef<HTMLSpanElement>(null);
  const activeWord = HIGHLIGHTS[phase];
  const activeWidth = wordWidths[phase] ?? null;

  useEffect(() => {
    const measureWords = () => {
      if (!measureRef.current) return;

      const nodes =
        measureRef.current.querySelectorAll<HTMLElement>("[data-measure]");
      setWordWidths(
        HIGHLIGHTS.map((_, index) => nodes[index]?.offsetWidth ?? 0),
      );
    };

    measureWords();
    window.addEventListener("resize", measureWords);
    void document.fonts?.ready.then(measureWords);

    return () => window.removeEventListener("resize", measureWords);
  }, []);

  useEffect(() => {
    if (pauseMotion) return;

    const timer = window.setInterval(() => {
      setPhase((current) => (current + 1) % HIGHLIGHTS.length);
    }, CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [pauseMotion]);

  if (pauseMotion && !prefersReducedMotion) {
    return (
      <h1 className={HEADLINE_FONT}>
        <span className="block">
          <span>I turn </span>
          <span className="kinetic-highlight whitespace-nowrap">{activeWord}</span>
        </span>
        <span className="mt-1 block text-text-primary">
          into better experiences.
        </span>
      </h1>
    );
  }

  if (prefersReducedMotion) {
    return <h1 className={HEADLINE_FONT}>{site.tagline}</h1>;
  }

  return (
    <h1 className={`relative ${HEADLINE_FONT}`}>
      <span
        ref={measureRef}
        className="pointer-events-none absolute h-0 overflow-hidden opacity-0"
        aria-hidden
      >
        {HIGHLIGHTS.map((word) => (
          <span
            key={word}
            data-measure
            className={`${HEADLINE_FONT} kinetic-highlight inline-block whitespace-nowrap`}
          >
            {word}
          </span>
        ))}
      </span>

      <span className="block">
        <span>I turn </span>
        <LayoutGroup id="kinetic-tagline">
          <motion.span
            className="inline-block h-[1.15em] overflow-hidden align-bottom"
            animate={{ width: activeWidth ?? "auto" }}
            transition={wordTransition}
            style={activeWidth ? { width: activeWidth } : undefined}
          >
            <span className="relative block h-full">
              <AnimatePresence initial={false}>
                <motion.span
                  key={activeWord}
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "-100%" }}
                  transition={wordTransition}
                  className="kinetic-highlight absolute left-0 top-0 whitespace-nowrap will-change-transform"
                >
                  {activeWord}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.span>
        </LayoutGroup>
      </span>
      <span className="mt-1 block text-text-primary">into better experiences.</span>
    </h1>
  );
}

export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const chatOpen = useProfileChatOpen();
  const isMobile = useIsMobileViewport();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const useScrollMotion = !isMobile && !chatOpen;
  const portraitParallaxY = useScrollParallaxY(0.2, useScrollMotion);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[68svh] items-center px-6 pb-6 pt-24 md:min-h-[72svh] md:pb-8 md:pt-28"
    >
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="hero-grid relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-14 lg:pt-2">
          <motion.div
            style={
              useScrollMotion
                ? { y: contentY, opacity: contentOpacity }
                : { y: 0, opacity: 1 }
            }
            className="relative min-w-0"
          >
            <FadeIn className="relative z-[2] min-w-0">
              <p className="label-caps text-peri-glow">Tulasi Mukunda</p>
              <p className="label-caps mt-2 text-text-subtle">{site.title}</p>
              <div className="mt-5">
                <KineticTagline />
              </div>
            </FadeIn>
            <motion.div
              className="hero-portrait-gif pointer-events-none hidden lg:block will-change-transform"
              style={{ y: portraitParallaxY }}
              aria-hidden
            >
              <div className="hero-portrait-gif__halftone" />
            </motion.div>
          </motion.div>

          <MotionReveal
            className="relative z-[3]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-bio-panel">
              <div className="hero-bio-panel__glass" aria-hidden />
              <div className="hero-bio-panel__content p-6 md:p-8">
                <div className="hero-bio-panel__intro">
                  <p className="hero-bio-panel__text text-base leading-relaxed md:text-lg">
                    {site.bio}
                  </p>
                  <p className="hero-bio-panel__meta mt-4 text-sm">
                    {site.availability}
                  </p>
                </div>

                <div className="hero-bio-panel__actions">
                  <ProfileChatLauncher />
                  <a
                    href="/Tulasi%20Mukunda_CV.pdf"
                    download="Tulasi Mukunda_CV.pdf"
                    className="hero-bio-panel__projects-link"
                  >
                    <span className="hero-bio-panel__cta-label hero-bio-panel__cta-label--full">
                      Download CV
                    </span>
                    <span className="hero-bio-panel__cta-label hero-bio-panel__cta-label--short">
                      CV
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setContactOpen(true)}
                    className="cta-button"
                  >
                    <span className="hero-bio-panel__cta-label hero-bio-panel__cta-label--full">
                      Let&apos;s Connect
                    </span>
                    <span className="hero-bio-panel__cta-label hero-bio-panel__cta-label--short">
                      Connect
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </MotionReveal>

        </div>
      </div>

      <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
    </section>
  );
}
