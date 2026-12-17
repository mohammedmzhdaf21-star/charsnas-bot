import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

type Particle = {
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  opacity: number;
  phase: number;
};

/**
 * Soft golden dust motes drifting through the frame — pride / warmth atmosphere.
 */
export const GoldenParticles: React.FC<{ count?: number }> = ({ count = 42 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const particles = useMemo<Particle[]>(() => {
    const list: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const seed = i * 9973;
      list.push({
        x: (seed % 1000) / 1000,
        y: ((seed * 7) % 1000) / 1000,
        size: 1.2 + ((seed * 3) % 40) / 10,
        speed: 0.08 + ((seed * 5) % 50) / 200,
        drift: ((seed % 20) - 10) / 500,
        opacity: 0.15 + ((seed % 40) / 100),
        phase: (seed % 628) / 100,
      });
    }
    return list;
  }, [count]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {particles.map((p, i) => {
        const t = frame / fps;
        const y = ((p.y - t * p.speed * 0.08) % 1.2 + 1.2) % 1.2 - 0.1;
        const x =
          p.x +
          Math.sin(t * 0.7 + p.phase) * 0.02 +
          t * p.drift;
        const pulse = 0.55 + 0.45 * Math.sin(t * 2.1 + p.phase);
        const opacity = p.opacity * pulse;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: ((x % 1) + 1) % 1 * width,
              top: y * height,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,220,140,0.95) 0%, rgba(255,180,60,0.35) 55%, transparent 100%)",
              opacity,
              boxShadow: `0 0 ${p.size * 3}px rgba(255,200,100,0.45)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
