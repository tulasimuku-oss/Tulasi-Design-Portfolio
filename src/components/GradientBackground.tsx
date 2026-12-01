"use client";

import type { CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { isoScene } from "@/data/iso-scene";
import { isoObjectPath } from "@/lib/iso-geometry";
import { useIsMobileViewport } from "@/hooks/useIsMobileViewport";
import { useProfileChatOpen } from "@/hooks/useProfileChatOpen";
import { isSideIsoShape } from "@/hooks/useScrollParallaxY";

const STROKE_CENTER = "rgba(200, 201, 240, 0.34)";
const STROKE_SIDE = "#85CED1";
const STROKE_WIDTH = 1.1;

function useIsoParallaxLayers(active: boolean) {
  const { scrollY } = useScroll();
  const reducedMotion = useReducedMotion();
  const on = active && !reducedMotion;

  const baseY = useTransform(scrollY, (y) => (on ? -y * 0.08 : 0));
  const sideY = useTransform(scrollY, (y) => (on ? -y * 0.15 : 0));

  return { baseY, sideY };
}

export function GradientBackground() {
  const chatOpen = useProfileChatOpen();
  const isMobile = useIsMobileViewport();
  const active = !isMobile && !chatOpen;
  const { baseY, sideY } = useIsoParallaxLayers(active);

  const sideObjects = isoScene.filter((o) => isSideIsoShape(o.x));
  const centerObjects = isoScene.filter((o) => !isSideIsoShape(o.x));

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="iso-bg-base absolute inset-0" />

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        overflow="visible"
      >
        <motion.g style={{ y: baseY }} className="iso-parallax-layer">
          {centerObjects.map((object) => (
            <IsoShape key={object.id} object={object} />
          ))}
        </motion.g>
        <motion.g style={{ y: sideY }} className="iso-parallax-layer">
          {sideObjects.map((object) => (
            <IsoShape key={object.id} object={object} />
          ))}
        </motion.g>
      </svg>

      <div className="iso-grain absolute inset-0" />
    </div>
  );
}

function IsoShape({ object }: { object: (typeof isoScene)[number] }) {
  const side = isSideIsoShape(object.x);

  const style = {
    "--iso-dur": `${object.duration}s`,
    "--iso-delay": `${object.delay}s`,
    "--iso-ease": object.ease,
    transformOrigin: object.origin ?? "center",
  } as CSSProperties;

  return (
    <g transform={`translate(${object.x} ${object.y})`}>
      <g className={`iso-object iso-motion-${object.motion}`} style={style}>
        <path
          d={isoObjectPath(object)}
          fill="none"
          stroke={side ? STROKE_SIDE : STROKE_CENTER}
          strokeWidth={STROKE_WIDTH}
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}