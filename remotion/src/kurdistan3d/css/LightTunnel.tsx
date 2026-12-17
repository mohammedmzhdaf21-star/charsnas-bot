import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

type LightTunnelProps = {
  /** 0–1 strength while camera is inside the morph corridor. */
  intensity: number;
  frame: number;
};

/**
 * Volumetric golden light corridor the camera travels through between worlds.
 */
export const LightTunnel: React.FC<LightTunnelProps> = ({
  intensity,
  frame,
}) => {
  if (intensity < 0.01) return null;

  const spin = frame * 0.8;
  const pulse = 0.7 + 0.3 * Math.sin(frame * 0.07);

  return (
    <AbsoluteFill
      style={{
        opacity: intensity * pulse,
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    >
      {/* God rays */}
      <AbsoluteFill
        style={{
          background: `
            conic-gradient(
              from ${spin}deg at 50% 45%,
              transparent 0deg,
              rgba(255,210,130,0.18) 18deg,
              transparent 36deg,
              rgba(255,190,100,0.14) 55deg,
              transparent 80deg,
              rgba(255,220,150,0.16) 110deg,
              transparent 140deg,
              rgba(255,180,90,0.12) 170deg,
              transparent 200deg,
              rgba(255,210,130,0.15) 240deg,
              transparent 280deg,
              rgba(255,200,120,0.14) 320deg,
              transparent 360deg
            )
          `,
          filter: "blur(2px)",
        }}
      />

      {/* Central sun bloom */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 42%, rgba(255,230,170,${0.55 * intensity}) 0%, rgba(255,180,80,${0.2 * intensity}) 22%, transparent 55%)`,
        }}
      />

      {/* Horizontal mist sheet */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, transparent 30%, rgba(255,200,120,${0.18 * intensity}) 50%, transparent 70%)`,
          transform: `scaleX(${interpolate(intensity, [0, 1], [1.1, 1.4])})`,
        }}
      />
    </AbsoluteFill>
  );
};
