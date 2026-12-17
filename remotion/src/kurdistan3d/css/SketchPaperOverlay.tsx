import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

/**
 * Pencil-on-paper finish: cream paper, graphite grain, soft vignette.
 * No text / logos.
 */
export const SketchPaperOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const grain = 0.1 + 0.03 * Math.sin(frame * 0.2);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Cream sketchbook paper wash */}
      <AbsoluteFill
        style={{
          opacity: 0.28,
          mixBlendMode: "multiply",
          background:
            "linear-gradient(180deg, #f4ecd8 0%, #ebe1c8 45%, #e2d5b8 100%)",
        }}
      />

      {/* Warm paper tint soft-light */}
      <AbsoluteFill
        style={{
          opacity: 0.18,
          mixBlendMode: "soft-light",
          background:
            "radial-gradient(ellipse 85% 70% at 50% 40%, rgba(255,245,220,0.7) 0%, rgba(210,190,150,0.25) 100%)",
        }}
      />

      {/* Graphite paper tooth */}
      <AbsoluteFill
        style={{
          opacity: grain,
          mixBlendMode: "multiply",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.25 0 0 0 0 0.22 0 0 0 0 0.18 0 0 0 0.65 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Soft sketchbook vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 78% 70% at 50% 45%, transparent 48%, rgba(60,45,25,0.22) 100%)",
        }}
      />

      {/* Subtle pencil stroke direction */}
      <AbsoluteFill
        style={{
          opacity: interpolate(Math.sin(frame * 0.15), [-1, 1], [0.015, 0.04]),
          mixBlendMode: "multiply",
          background:
            "repeating-linear-gradient(118deg, transparent 0 5px, rgba(40,35,30,0.04) 5px 6px)",
        }}
      />
    </AbsoluteFill>
  );
};
