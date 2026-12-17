import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { VideoMorphLayer } from "./kurdistan3d/css/VideoMorphLayer";
import { LightTunnel } from "./kurdistan3d/css/LightTunnel";
import { Particles2D } from "./kurdistan3d/css/Particles2D";

/**
 * Morph overlap — light-leak / whip handoffs (not plain cuts).
 */
const OVERLAP = 20;

type Scene = {
  from: number;
  duration: number;
  src: string;
  playbackRate: number;
  scaleFrom: number;
  scaleTo: number;
  panX: number;
  panY: number;
  whip: number;
  fadeIn?: number;
};

/**
 * 25s journey — ONLY the 7 uploaded videos (no still photos).
 * All sources pre-normalized to 1080×1920 with matched color/brightness.
 *
 * 0–3.5s  Slemani heritage
 * 3.5–7s  Slemani city
 * 7–10.5s Erbil (Hawler)
 * 10.5–14s Duhok / mountains
 * 14–17.5s Halabja
 * 17.5–21s Kirkuk
 * 21–25s  Kurdish flag climax
 */
const SCENES: Scene[] = [
  {
    from: 0,
    duration: 105 + OVERLAP,
    src: "kurdistan/video/01-slemani-heritage.mp4",
    playbackRate: 0.92,
    scaleFrom: 1.04,
    scaleTo: 1.14,
    panX: 14,
    panY: -10,
    whip: 0.7,
    fadeIn: 6,
  },
  {
    from: 105,
    duration: 105 + OVERLAP,
    src: "kurdistan/video/02-slemani.mp4",
    playbackRate: 0.95,
    scaleFrom: 1.05,
    scaleTo: 1.15,
    panX: -20,
    panY: -14,
    whip: 0.85,
  },
  {
    from: 210,
    duration: 105 + OVERLAP,
    src: "kurdistan/video/03-erbil.mp4",
    playbackRate: 1.02,
    scaleFrom: 1.04,
    scaleTo: 1.18,
    panX: 26,
    panY: -8,
    whip: 1,
  },
  {
    from: 315,
    duration: 105 + OVERLAP,
    src: "kurdistan/video/04-duhok.mp4",
    playbackRate: 0.88,
    scaleFrom: 1.03,
    scaleTo: 1.14,
    panX: -16,
    panY: -22,
    whip: 0.65,
  },
  {
    from: 420,
    duration: 105 + OVERLAP,
    src: "kurdistan/video/05-halabja.mp4",
    playbackRate: 0.72,
    scaleFrom: 1.03,
    scaleTo: 1.12,
    panX: 10,
    panY: -8,
    whip: 0.4,
  },
  {
    from: 525,
    duration: 105 + OVERLAP,
    src: "kurdistan/video/06-kirkuk.mp4",
    playbackRate: 0.8,
    scaleFrom: 1.04,
    scaleTo: 1.13,
    panX: -14,
    panY: 6,
    whip: 0.55,
  },
  {
    from: 630,
    duration: 120,
    src: "kurdistan/video/07-flag.mp4",
    playbackRate: 0.62,
    scaleFrom: 1.08,
    scaleTo: 1.14,
    panX: -6,
    panY: 8,
    whip: 0,
  },
];

export const KurdistanPride: React.FC = () => {
  const frame = useCurrentFrame();

  const tunnelBeats = [105, 210, 315, 420, 525, 630];
  const tunnelIntensity = Math.max(
    0,
    ...tunnelBeats.map((b) => Math.max(0, 1 - Math.abs(frame - b) / 16) * 0.8),
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#100a05", overflow: "hidden" }}>
      {SCENES.map((scene) => (
        <Sequence
          key={`${scene.src}-${scene.from}`}
          from={scene.from}
          durationInFrames={scene.duration}
          name={scene.src}
        >
          <VideoMorphLayer
            src={scene.src}
            kind="video"
            durationInFrames={scene.duration}
            fadeInFrames={scene.fadeIn ?? OVERLAP}
            fadeOutFrames={scene.from === 630 ? 6 : OVERLAP}
            playbackRate={scene.playbackRate}
            scaleFrom={scene.scaleFrom}
            scaleTo={scene.scaleTo}
            panX={scene.panX}
            panY={scene.panY}
            /* Sources already color-matched — keep grade light for morph continuity */
            warmth={0.22}
            whip={scene.whip}
          />
        </Sequence>
      ))}

      <LightTunnel intensity={tunnelIntensity} frame={frame} />
      <Particles2D frame={frame} count={40} />

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 80% 65% at 50% 40%, transparent 45%, rgba(12,6,0,0.22) 100%)",
          mixBlendMode: "soft-light",
        }}
      />

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.05,
          mixBlendMode: "overlay",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </AbsoluteFill>
  );
};
