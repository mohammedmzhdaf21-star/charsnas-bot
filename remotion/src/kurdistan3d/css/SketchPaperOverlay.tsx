import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

/**
 * Professional illustration finish: warm paper, soft vignette, subtle ink grain.
 * No text / logos.
 */
export const SketchPaperOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const breathe = 0.92 + 0.08 * Math.sin(frame * 0.04);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Warm watercolor wash */}
      <AbsoluteFill
        style={{
          opacity: 0.22 * breathe,
          mixBlendMode: "soft-light",
          background: `
            radial-gradient(ellipse 90% 70% at 30% 20%, rgba(255,236,210,0.55) 0%, transparent 55%),
            radial-gradient(ellipse 80% 60% at 75% 80%, rgba(255,210,160,0.35) 0%, transparent 50%),
            linear-gradient(180deg, rgba(255,248,235,0.2) 0%, transparent 40%, rgba(40,25,10,0.12) 100%)
          `,
        }}
      />

      {/* Soft paper fiber grain */}
      <AbsoluteFill
        style={{
          opacity: 0.12,
          mixBlendMode: "multiply",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 220 220' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.28 0 0 0 0 0.18 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Editorial vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 78% 68% at 50% 42%, transparent 42%, rgba(28,16,6,0.28) 100%)",
        }}
      />

      {/* Subtle hand-drawn boil (very soft) */}
      <AbsoluteFill
        style={{
          opacity: interpolate(Math.sin(frame * 0.35), [-1, 1], [0.02, 0.05]),
          mixBlendMode: "overlay",
          background:
            "repeating-linear-gradient(12deg, transparent 0 7px, rgba(40,25,10,0.03) 7px 8px)",
        }}
      />
    </AbsoluteFill>
  );
};
