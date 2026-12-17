import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

export type CameraMotion =
  | "push-in"
  | "pan-right"
  | "pan-left"
  | "drift-up"
  | "sweep"
  | "glide"
  | "proud-pan"
  | "elevate-zoom"
  | "flag-hold";

type CinematicStillProps = {
  src: string;
  durationInFrames: number;
  motion: CameraMotion;
  /** Local fade-in frames (cross-dissolve with previous). */
  fadeInFrames?: number;
  /** Local fade-out frames. */
  fadeOutFrames?: number;
  /** Extra golden warmth intensity 0–1. */
  warmth?: number;
};

function motionTransform(
  motion: CameraMotion,
  progress: number,
  width: number,
  height: number,
): { scale: number; x: number; y: number } {
  const ease = progress; // parent already eases via interpolate
  switch (motion) {
    case "push-in":
      return { scale: interpolate(ease, [0, 1], [1.0, 1.14]), x: 0, y: height * 0.01 * ease };
    case "pan-right":
      return {
        scale: 1.12,
        x: interpolate(ease, [0, 1], [-width * 0.04, width * 0.03]),
        y: height * 0.01,
      };
    case "pan-left":
      return {
        scale: 1.12,
        x: interpolate(ease, [0, 1], [width * 0.03, -width * 0.04]),
        y: 0,
      };
    case "drift-up":
      return {
        scale: interpolate(ease, [0, 1], [1.06, 1.16]),
        x: 0,
        y: interpolate(ease, [0, 1], [height * 0.03, -height * 0.02]),
      };
    case "sweep":
      return {
        scale: 1.14,
        x: interpolate(ease, [0, 1], [-width * 0.05, width * 0.04]),
        y: interpolate(ease, [0, 1], [height * 0.02, -height * 0.015]),
      };
    case "glide":
      return {
        scale: interpolate(ease, [0, 1], [1.04, 1.12]),
        x: interpolate(ease, [0, 1], [width * 0.01, -width * 0.02]),
        y: interpolate(ease, [0, 1], [height * 0.015, -height * 0.01]),
      };
    case "proud-pan":
      return {
        scale: interpolate(ease, [0, 1], [1.08, 1.15]),
        x: interpolate(ease, [0, 1], [-width * 0.03, width * 0.025]),
        y: 0,
      };
    case "elevate-zoom":
      return {
        scale: interpolate(ease, [0, 1], [1.0, 1.18]),
        x: 0,
        y: interpolate(ease, [0, 1], [height * 0.02, -height * 0.03]),
      };
    case "flag-hold":
      return {
        scale: interpolate(ease, [0, 1], [1.05, 1.1]),
        x: 0,
        y: 0,
      };
    default:
      return { scale: 1.08, x: 0, y: 0 };
  }
}

/**
 * Still image with Ken Burns / parallax-style camera, warm grade, film grain.
 * Intentionally renders NO text.
 */
export const CinematicStill: React.FC<CinematicStillProps> = ({
  src,
  durationInFrames,
  motion,
  fadeInFrames = 18,
  fadeOutFrames = 18,
  warmth = 0.55,
}) => {
  const frame = useCurrentFrame();
  // Composition size assumed via AbsoluteFill parent; use relative % for transforms.
  const width = 1920;
  const height = 1080;

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => t * t * (3 - 2 * t), // smoothstep ease-in-out
  });

  const { scale, x, y } = motionTransform(motion, progress, width, height);

  const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - fadeOutFrames, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const opacity = Math.min(fadeIn, fadeOut);

  // Subtle mid-layer parallax drift (second scaled copy, soft).
  const midScale = scale * 1.02;
  const midX = x * 0.55;
  const midY = y * 0.55;

  return (
    <AbsoluteFill style={{ opacity }}>
      {/* Background plate */}
      <AbsoluteFill
        style={{
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
          transformOrigin: "50% 50%",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </AbsoluteFill>

      {/* Soft midground veil for depth (parallax hint) */}
      <AbsoluteFill
        style={{
          transform: `translate(${midX}px, ${midY}px) scale(${midScale})`,
          transformOrigin: "50% 45%",
          opacity: 0.12,
          mixBlendMode: "soft-light",
          pointerEvents: "none",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(8px)",
          }}
        />
      </AbsoluteFill>

      {/* Warm golden-hour grade + atmospheric light rays */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `
            radial-gradient(ellipse 80% 60% at 30% 20%, rgba(255,200,110,${0.28 * warmth}) 0%, transparent 55%),
            radial-gradient(ellipse 70% 50% at 75% 80%, rgba(255,140,60,${0.18 * warmth}) 0%, transparent 50%),
            linear-gradient(115deg, rgba(255,190,90,${0.12 * warmth}) 0%, transparent 40%, rgba(255,160,70,${0.1 * warmth}) 100%),
            linear-gradient(180deg, rgba(255,220,160,${0.08 * warmth}) 0%, transparent 35%, rgba(40,20,5,0.22) 100%)
          `,
          mixBlendMode: "soft-light",
        }}
      />

      {/* Soft vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 40%, rgba(20,10,0,0.35) 100%)",
        }}
      />

      {/* Film grain */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.08,
          mixBlendMode: "overlay",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "180px 180px",
        }}
      />
    </AbsoluteFill>
  );
};
