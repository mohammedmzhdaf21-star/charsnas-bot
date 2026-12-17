import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { DepthPlate } from "./kurdistan3d/css/DepthPlate";
import { LightTunnel } from "./kurdistan3d/css/LightTunnel";
import { Particles2D } from "./kurdistan3d/css/Particles2D";
import { ClothFlagCanvas } from "./kurdistan3d/css/ClothFlagCanvas";
import {
  morphWeight,
  sampleJourney,
  type Waypoint,
} from "./kurdistan3d/css/journeyMath";

/**
 * Plate Z positions along the continuous journey (px in CSS 3D space).
 * Camera travels through them — morph weights create organic blends.
 */
const PLATES = [
  { src: "kurdistan/01-store.jpg", z: 0, warmth: 0.7 },
  { src: "kurdistan/02-slemani.png", z: -1400, warmth: 0.6 },
  { src: "kurdistan/03-erbil.jpg", z: -2800, warmth: 0.62 },
  { src: "kurdistan/04-duhok.jpg", z: -4000, warmth: 0.58 },
  { src: "kurdistan/05-halabja.webp", z: -5200, warmth: 0.72 },
  { src: "kurdistan/06-kirkuk.jpg", z: -6400, warmth: 0.65 },
  { src: "kurdistan/07-map.webp", z: -7600, warmth: 0.55 },
] as const;

const FLAG_Z = -8800;

/**
 * 25s continuous 3D morph journey — ZERO on-screen text.
 *
 * CSS 3D depth plates + volumetric light tunnels + cloth flag canvas.
 * (Three.js path exists under kurdistan3d/ for local WebGL; this CSS path
 * renders reliably in headless Chromium without WebGL.)
 *
 * Timeline:
 * 0–4s store→Slemani · 4–8s Slemani→Hawler · 8–11s Hawler→Duhok
 * 11–14s Duhok→Halabja · 14–17s Halabja→Kirkuk · 17–20s Kirkuk→Map
 * 20–25s Map→Flag climax
 */
export const KurdistanPride: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const waypoints = useMemo<Waypoint[]>(
    () => [
      { frame: 0, z: 900, x: 0, y: 0, rotY: 0, rotX: 0, scale: 1 },
      // Push through store into Slemani
      { frame: 120, z: -700, x: 40, y: -20, rotY: -2, rotX: 1, scale: 1.02 },
      // Slemani aerial arc → Hawler
      { frame: 240, z: -2100, x: -60, y: -80, rotY: 3, rotX: -2, scale: 1.04 },
      // Hawler → Duhok
      { frame: 330, z: -3400, x: 50, y: -50, rotY: -2.5, rotX: 1.5, scale: 1.03 },
      // Duhok → Halabja
      { frame: 420, z: -4600, x: -30, y: -30, rotY: 1.5, rotX: 0.5, scale: 1.02 },
      // Halabja → Kirkuk
      { frame: 510, z: -5800, x: 45, y: -40, rotY: -1.8, rotX: 1, scale: 1.03 },
      // Kirkuk → Map elevate
      { frame: 600, z: -7000, x: 0, y: -120, rotY: 0, rotX: -4, scale: 1.05 },
      // Map → Flag
      { frame: 680, z: -8200, x: -40, y: -20, rotY: 2, rotX: 0, scale: 1.02 },
      // Flag hold
      { frame: 749, z: -8600, x: -20, y: 10, rotY: -1, rotX: 0.5, scale: 1.0 },
    ],
    [],
  );

  const cam = sampleJourney(frame, waypoints);

  // Tunnel intensity peaks between plates
  const tunnelIntensity = PLATES.reduce((max, plate, i) => {
    if (i === PLATES.length - 1) return max;
    const mid = (plate.z + PLATES[i + 1].z) / 2;
    const w = morphWeight(cam.z, mid, 700);
    return Math.max(max, w);
  }, 0);

  const flagWeight = morphWeight(cam.z, FLAG_Z, 1600);
  // Once the flag climax takes over, suppress earlier plates so map labels vanish.
  const plateFade = 1 - Math.min(1, flagWeight * 1.35);

  return (
    <AbsoluteFill style={{ backgroundColor: "#120c06", overflow: "hidden" }}>
      {/* Flag-era sky bed (reveals under morph) */}
      <AbsoluteFill
        style={{
          opacity: flagWeight,
          background: `
            radial-gradient(ellipse 90% 70% at 50% 35%, #3a6d7a 0%, #1a3340 45%, #0c1418 100%)
          `,
        }}
      />

      {/* 3D world */}
      <AbsoluteFill
        style={{
          perspective: 1400,
          perspectiveOrigin: "50% 45%",
          opacity: plateFade,
        }}
      >
        <AbsoluteFill
          style={{
            transformStyle: "preserve-3d",
            transform: `
              translate3d(${cam.x}px, ${cam.y}px, 0)
              rotateY(${cam.rotY}deg)
              rotateX(${cam.rotX}deg)
              scale(${cam.scale})
            `,
          }}
        >
          {PLATES.map((plate) => (
            <DepthPlate
              key={plate.src}
              src={plate.src}
              worldZ={plate.z}
              cameraZ={cam.z}
              cameraX={cam.x}
              cameraY={cam.y}
              weight={morphWeight(cam.z, plate.z, 1100) * plateFade}
              frame={frame}
              warmth={plate.warmth}
            />
          ))}
        </AbsoluteFill>
      </AbsoluteFill>

      <LightTunnel
        intensity={Math.min(1, tunnelIntensity * 1.2) * plateFade}
        frame={frame}
      />

      <ClothFlagCanvas
        src="kurdistan/08-flag.png"
        frame={frame}
        visibility={flagWeight}
      />

      <Particles2D frame={frame} count={60} />

      {/* Global golden-hour + film grain (no text) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `
            radial-gradient(ellipse 80% 65% at 50% 40%, transparent 40%, rgba(12,6,0,0.35) 100%),
            linear-gradient(180deg, rgba(255,210,140,0.07) 0%, transparent 28%, rgba(8,4,0,0.2) 100%)
          `,
          mixBlendMode: "soft-light",
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.07,
          mixBlendMode: "overlay",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Soft bloom */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.2,
          background: `radial-gradient(circle at ${50 + cam.x * 0.01}% ${40 + cam.y * 0.01}%, rgba(255,215,140,0.55) 0%, transparent 42%)`,
          mixBlendMode: "screen",
        }}
      />

      {/* Keep width/height referenced for layout stability */}
      <AbsoluteFill style={{ width, height, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
