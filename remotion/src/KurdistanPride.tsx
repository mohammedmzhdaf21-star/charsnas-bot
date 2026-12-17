import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { CinematicStill, type CameraMotion } from "./components/CinematicStill";
import { WavingFlag } from "./components/WavingFlag";
import { GoldenParticles } from "./components/GoldenParticles";

/**
 * 25s heartwarming nationalist sequence — ZERO on-screen text.
 *
 * Timeline (30fps):
 * 0–4s   store (120f)
 * 4–8s   Slemani (120f)
 * 8–11s  Erbil (90f)
 * 11–14s Duhok (90f)
 * 14–17s Halabja (90f)
 * 17–20s Kirkuk (90f)
 * 20–23s Map (90f)
 * 23–25s Flag (60f)
 *
 * Scenes overlap by ~18f for warm cross-dissolves.
 */
const OVERLAP = 18;

type Scene = {
  from: number;
  duration: number;
  src: string;
  motion: CameraMotion;
  kind?: "still" | "flag";
  warmth?: number;
};

const SCENES: Scene[] = [
  {
    from: 0,
    duration: 120 + OVERLAP,
    src: "kurdistan/01-store.jpg",
    motion: "push-in",
    warmth: 0.65,
  },
  {
    from: 120,
    duration: 120 + OVERLAP,
    src: "kurdistan/02-slemani.png",
    motion: "pan-right",
    warmth: 0.6,
  },
  {
    from: 240,
    duration: 90 + OVERLAP,
    src: "kurdistan/03-erbil.jpg",
    motion: "drift-up",
    warmth: 0.62,
  },
  {
    from: 330,
    duration: 90 + OVERLAP,
    src: "kurdistan/04-duhok.jpg",
    motion: "sweep",
    warmth: 0.58,
  },
  {
    from: 420,
    duration: 90 + OVERLAP,
    src: "kurdistan/05-halabja.webp",
    motion: "glide",
    warmth: 0.7,
  },
  {
    from: 510,
    duration: 90 + OVERLAP,
    src: "kurdistan/06-kirkuk.jpg",
    motion: "proud-pan",
    warmth: 0.64,
  },
  {
    from: 600,
    duration: 90 + OVERLAP,
    src: "kurdistan/07-map.webp",
    motion: "elevate-zoom",
    warmth: 0.55,
  },
  {
    from: 690,
    duration: 60,
    src: "kurdistan/08-flag.png",
    motion: "flag-hold",
    kind: "flag",
    warmth: 0.75,
  },
];

const LightPulse: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [at - 6, at + 4, at + 18],
    [0, 0.28, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <AbsoluteFill
      style={{
        opacity,
        background:
          "linear-gradient(100deg, transparent 10%, rgba(255,210,130,0.55) 48%, transparent 85%)",
        mixBlendMode: "screen",
      }}
    />
  );
};

/** Soft full-frame light pulses near each scene handoff. */
const WarmLightSweeps: React.FC = () => {
  const beats = [120, 240, 330, 420, 510, 600, 690];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {beats.map((beat) => (
        <LightPulse key={beat} at={beat} />
      ))}
    </AbsoluteFill>
  );
};

export const KurdistanPride: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1208" }}>
      {SCENES.map((scene) => (
        <Sequence
          key={scene.src}
          from={scene.from}
          durationInFrames={scene.duration}
          name={scene.src}
        >
          {scene.kind === "flag" ? (
            <WavingFlag
              src={scene.src}
              durationInFrames={scene.duration}
              fadeInFrames={OVERLAP}
            />
          ) : (
            <CinematicStill
              src={scene.src}
              durationInFrames={scene.duration}
              motion={scene.motion}
              fadeInFrames={scene.from === 0 ? 8 : OVERLAP}
              fadeOutFrames={OVERLAP}
              warmth={scene.warmth}
            />
          )}
        </Sequence>
      ))}

      <GoldenParticles count={48} />
      <WarmLightSweeps />
    </AbsoluteFill>
  );
};
