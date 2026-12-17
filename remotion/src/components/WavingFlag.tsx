import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type WavingFlagProps = {
  src: string;
  durationInFrames: number;
  fadeInFrames?: number;
};

/**
 * Climactic flag hold with gentle wave distortion + warm sun glow.
 * No text / captions.
 */
export const WavingFlag: React.FC<WavingFlagProps> = ({
  src,
  durationInFrames,
  fadeInFrames = 16,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const settle = spring({
    frame,
    fps,
    config: { damping: 28, stiffness: 60, mass: 1.1 },
  });

  const scale = interpolate(settle, [0, 1], [1.08, 1.04]);
  const wave = Math.sin(frame * 0.12) * 1.2;
  const wave2 = Math.sin(frame * 0.08 + 1.2) * 0.8;

  return (
    <AbsoluteFill style={{ opacity: fadeIn, backgroundColor: "#1a2a44" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translate(${wave}px, ${wave2}px) rotate(${wave * 0.15}deg)`,
          transformOrigin: "15% 50%",
          filter: `
            drop-shadow(0 0 40px rgba(255,190,80,0.35))
            contrast(1.05) saturate(1.08) brightness(1.05)
          `,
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

      {/* Soft fabric-wave overlays (horizontal light bands) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `
            linear-gradient(
              90deg,
              transparent 0%,
              rgba(255,220,150,${0.06 + 0.04 * Math.sin(frame * 0.1)}) 35%,
              transparent 55%,
              rgba(255,200,120,${0.05 + 0.03 * Math.sin(frame * 0.14 + 1)}) 75%,
              transparent 100%
            )
          `,
          mixBlendMode: "screen",
        }}
      />

      {/* Golden sun glow */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `
            radial-gradient(circle at 20% 30%, rgba(255,210,120,0.35) 0%, transparent 45%),
            radial-gradient(circle at 70% 70%, rgba(255,160,60,0.15) 0%, transparent 40%),
            linear-gradient(180deg, rgba(255,220,160,0.1) 0%, transparent 40%, rgba(10,15,30,0.25) 100%)
          `,
          mixBlendMode: "soft-light",
        }}
      />

      {/* Lens bloom */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 25% 25%, rgba(255,240,200,0.22) 0%, transparent 28%)",
          mixBlendMode: "screen",
          opacity: 0.7 + 0.3 * Math.sin(frame * 0.07),
        }}
      />

      {/* Grain */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.07,
          mixBlendMode: "overlay",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </AbsoluteFill>
  );
};
