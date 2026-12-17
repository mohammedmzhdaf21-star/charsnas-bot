import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";

type DepthPlateProps = {
  src: string;
  /** Position along the Z journey axis (px). */
  worldZ: number;
  cameraZ: number;
  cameraX: number;
  cameraY: number;
  weight: number;
  frame: number;
  warmth?: number;
};

/**
 * Multi-layer CSS 3D depth plate — foreground / mid / background parallax
 * with dome-scale and warm atmospheric grade. No text.
 */
export const DepthPlate: React.FC<DepthPlateProps> = ({
  src,
  worldZ,
  cameraZ,
  cameraX,
  cameraY,
  weight,
  frame,
  warmth = 0.6,
}) => {
  if (weight < 0.02) return null;

  const relZ = worldZ - cameraZ;
  // Parallax offsets amplify as we approach
  const parallax = interpolate(weight, [0, 1], [0.35, 1]);
  const breath = 1 + Math.sin(frame * 0.04) * 0.006;

  const layers = [
    { z: -180, scale: 1.18, blur: 6, opacity: 0.45, shift: 0.35 },
    { z: -60, scale: 1.08, blur: 1.5, opacity: 0.7, shift: 0.65 },
    { z: 0, scale: 1.0, blur: 0, opacity: 1, shift: 1 },
  ];

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, weight * 1.25),
        transform: `translate3d(${-cameraX * 0.15}px, ${-cameraY * 0.15}px, ${relZ}px)`,
        transformStyle: "preserve-3d",
        pointerEvents: "none",
      }}
    >
      {layers.map((layer, i) => (
        <AbsoluteFill
          key={i}
          style={{
            transform: `
              translate3d(
                ${-cameraX * layer.shift * parallax * 0.4}px,
                ${-cameraY * layer.shift * parallax * 0.35}px,
                ${layer.z}px
              )
              scale(${layer.scale * breath * (0.92 + weight * 0.12)})
            `,
            filter: layer.blur ? `blur(${layer.blur}px)` : undefined,
            opacity: layer.opacity,
            transformStyle: "preserve-3d",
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
      ))}

      {/* Warm PBR-ish grade / reflections */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(ellipse 70% 55% at 28% 22%, rgba(255,200,110,${0.32 * warmth * weight}) 0%, transparent 55%),
            radial-gradient(ellipse 60% 45% at 78% 75%, rgba(255,140,60,${0.2 * warmth * weight}) 0%, transparent 50%),
            linear-gradient(115deg, rgba(255,190,90,${0.14 * warmth * weight}) 0%, transparent 42%, rgba(255,160,70,${0.1 * warmth * weight}) 100%)
          `,
          mixBlendMode: "soft-light",
        }}
      />

      {/* Depth vignette for plate edges */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 35%, rgba(15,8,0,0.45) 100%)",
          opacity: weight,
        }}
      />
    </AbsoluteFill>
  );
};
