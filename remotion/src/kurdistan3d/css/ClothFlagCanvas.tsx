import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";

type ClothFlagCanvasProps = {
  src: string;
  frame: number;
  visibility: number;
};

const STRIPS = 28;

/**
 * Fabric-wave flag via vertical strips with sine displacement —
 * reads as cloth physics without WebGL, fast to render.
 */
export const ClothFlagCanvas: React.FC<ClothFlagCanvasProps> = ({
  src,
  frame,
  visibility,
}) => {
  const { width, height } = useVideoConfig();
  if (visibility < 0.02) return null;

  const flagW = width * 0.7;
  const flagH = height * 0.5;
  const left = width * 0.15;
  const top = height * 0.22;
  const stripW = flagW / STRIPS;
  const t = frame * 0.1;

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, visibility * 1.2),
        pointerEvents: "none",
      }}
    >
      {/* Golden backlight bloom */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 48% 42%, rgba(255,215,130,${0.4 * visibility}) 0%, rgba(255,170,70,${0.12 * visibility}) 28%, transparent 55%)`,
          mixBlendMode: "screen",
        }}
      />

      {/* Flagpole */}
      <div
        style={{
          position: "absolute",
          left: left - 14,
          top: top - 50,
          width: 14,
          height: flagH + 180,
          borderRadius: 7,
          background:
            "linear-gradient(90deg, #9aa3ad 0%, #e8eef4 45%, #7d8790 100%)",
          boxShadow: "0 0 24px rgba(255,200,120,0.35)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left,
          top,
          width: flagW,
          height: flagH,
          filter: `drop-shadow(0 12px 40px rgba(0,0,0,0.45)) drop-shadow(0 0 30px rgba(255,190,100,${0.35 * visibility}))`,
        }}
      >
        {Array.from({ length: STRIPS }, (_, i) => {
          const u = i / (STRIPS - 1);
          const wave =
            Math.sin(u * 7.2 - t * 2.1) * 18 * u +
            Math.sin(u * 3.5 + t * 1.3) * 8 * u;
          const skew = Math.sin(u * 5 - t) * 4 * u;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: i * stripW - 1,
                top: wave,
                width: stripW + 3,
                height: flagH,
                overflow: "hidden",
                transform: `skewY(${skew * 0.08}deg)`,
                backfaceVisibility: "hidden",
              }}
            >
              <Img
                src={staticFile(src)}
                style={{
                  position: "absolute",
                  left: -(i * stripW - 1),
                  top: 0,
                  width: flagW,
                  height: flagH,
                  objectFit: "cover",
                  maxWidth: "none",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Moving fabric sheen */}
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          opacity: 0.25 * visibility,
          background: `linear-gradient(105deg, transparent 30%, rgba(255,235,190,0.55) ${45 + Math.sin(t * 0.6) * 15}%, transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};
