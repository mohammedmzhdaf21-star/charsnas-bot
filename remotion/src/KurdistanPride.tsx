import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { World } from "./kurdistan3d/World";

/**
 * 25s ultra-realistic 3D morph journey — ZERO on-screen text.
 *
 * Continuous camera travel through depth-projected environments:
 * Store → Slemani → Hawler → Duhok → Halabja → Kirkuk → Map → Flag
 *
 * No slideshow cuts / plain cross-fades: scenes morph via 3D proximity,
 * volumetric light tunnels, fog, and unbroken camera momentum.
 */
export const KurdistanPride: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#140e08" }}>
      <ThreeCanvas
        width={width}
        height={height}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        camera={{ fov: 48, position: [0, 0.2, 14], near: 0.1, far: 400 }}
        style={{ width, height }}
      >
        <World />
      </ThreeCanvas>

      {/* Subtle cinematic grade overlay (no text) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `
            radial-gradient(ellipse 80% 70% at 50% 40%, transparent 45%, rgba(20,10,0,0.28) 100%),
            linear-gradient(180deg, rgba(255,200,120,0.06) 0%, transparent 30%, rgba(10,5,0,0.18) 100%)
          `,
          mixBlendMode: "soft-light",
        }}
      />

      {/* Soft bloom approx */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.18,
          background:
            "radial-gradient(circle at 35% 25%, rgba(255,210,140,0.5) 0%, transparent 40%)",
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
};
