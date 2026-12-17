import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

type Particles2DProps = {
  frame: number;
  count?: number;
};

/**
 * Golden dust motes drifting in screen space.
 */
export const Particles2D: React.FC<Particles2DProps> = ({
  frame,
  count = 55,
}) => {
  const { width, height, fps } = useVideoConfig();
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const s = i * 7919;
        return {
          x: (s % 1000) / 1000,
          y: ((s * 3) % 1000) / 1000,
          size: 1.5 + ((s * 5) % 35) / 10,
          speed: 0.05 + ((s * 7) % 40) / 250,
          phase: ((s * 11) % 628) / 100,
          opacity: 0.2 + ((s % 45) / 100),
        };
      }),
    [count],
  );

  const t = frame / fps;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {seeds.map((p, i) => {
        const y = ((p.y - t * p.speed * 0.1) % 1.15 + 1.15) % 1.15 - 0.08;
        const x =
          (((p.x + Math.sin(t * 0.6 + p.phase) * 0.03) % 1) + 1) % 1;
        const pulse = 0.5 + 0.5 * Math.sin(t * 2 + p.phase);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x * width,
              top: y * height,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              opacity: p.opacity * pulse,
              background:
                "radial-gradient(circle, rgba(255,225,150,0.95) 0%, rgba(255,180,70,0.3) 60%, transparent 100%)",
              boxShadow: `0 0 ${p.size * 3}px rgba(255,200,100,0.5)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
