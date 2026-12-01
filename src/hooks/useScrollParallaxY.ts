"use client";

import { useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useIsMobileViewport } from "@/hooks/useIsMobileViewport";

/** Objects in the left/right bands (viewBox 1440); center keeps lavender stroke. */
export function isSideIsoShape(x: number) {
  return x < 480 || x > 960;
}

/**
 * Parallax locked to scroll position (no spring lag).
 * Negative Y while scrolling down.
 */
export function useScrollParallaxY(
  factor: number,
  enabled = true,
): ReturnType<typeof useTransform<number, number>> {
  const { scrollY } = useScroll();
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const active = enabled && !isMobile && !reducedMotion;

  return useTransform(scrollY, (y) => (active ? -y * factor : 0));
}