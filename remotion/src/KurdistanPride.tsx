import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { VideoMorphLayer } from "./kurdistan3d/css/VideoMorphLayer";
import { LightTunnel } from "./kurdistan3d/css/LightTunnel";
import { Particles2D } from "./kurdistan3d/css/Particles2D";
import { interpolate } from "remotion";

/**
 * Overlap frames for light-leak / morph handoffs (not plain cross-fades alone —
 * combined with scale push, whip blur, and volumetric sweeps).
 */
const OVERLAP = 22;

type Scene = {
  from: number;
  duration: number;
  src: string;
  kind: "video" | "image";
  playbackRate?: number;
  scaleFrom: number;
  scaleTo: number;
  panX: number;
  panY: number;
  warmth: number;
  whip?: number;
  fadeIn?: number;
};

/**
 * 25s continuous video morph journey — ZERO on-screen text.
 *
 * Clips (live footage) + still plates for store/map, unified golden grade,
 * speed-ramped emotional pacing, light-leak morphs, unbroken camera push.
 *
 * 0–4s  Store → Slemani
 * 4–8s  Slemani → Hawler
 * 8–11s Hawler → Duhok
 * 11–14s Duhok → Halabja
 * 14–17s Halabja → Kirkuk
 * 17–20s Kirkuk → Map
 * 20–25s Map → Flag climax
 */
const SCENES: Scene[] = [
  {
    from: 0,
    duration: 120 + OVERLAP,
    src: "kurdistan/01-store.jpg",
    kind: "image",
    scaleFrom: 1.02,
    scaleTo: 1.22,
    panX: 18,
    panY: 10,
    warmth: 0.72,
    whip: 0.8,
    fadeIn: 8,
  },
  {
    from: 120,
    duration: 120 + OVERLAP,
    src: "kurdistan/video/02-slemani.mp4",
    kind: "video",
    playbackRate: 0.95,
    scaleFrom: 1.06,
    scaleTo: 1.16,
    panX: -24,
    panY: -16,
    warmth: 0.62,
    whip: 0.9,
  },
  {
    from: 240,
    duration: 90 + OVERLAP,
    src: "kurdistan/video/03-erbil.mp4",
    kind: "video",
    playbackRate: 1.05,
    scaleFrom: 1.05,
    scaleTo: 1.2,
    panX: 30,
    panY: -8,
    warmth: 0.6,
    whip: 1,
  },
  {
    from: 330,
    duration: 90 + OVERLAP,
    src: "kurdistan/video/04-duhok.mp4",
    kind: "video",
    playbackRate: 0.9,
    scaleFrom: 1.04,
    scaleTo: 1.15,
    panX: -20,
    panY: -28,
    warmth: 0.58,
    whip: 0.7,
  },
  {
    from: 420,
    duration: 90 + OVERLAP,
    src: "kurdistan/video/05-halabja.mp4",
    kind: "video",
    playbackRate: 0.72,
    scaleFrom: 1.03,
    scaleTo: 1.12,
    panX: 12,
    panY: -10,
    warmth: 0.75,
    whip: 0.45,
  },
  {
    from: 510,
    duration: 90 + OVERLAP,
    src: "kurdistan/video/06-kirkuk.mp4",
    kind: "video",
    playbackRate: 0.82,
    scaleFrom: 1.05,
    scaleTo: 1.14,
    panX: -18,
    panY: 8,
    warmth: 0.68,
    whip: 0.6,
  },
  {
    from: 600,
    duration: 90 + OVERLAP,
    src: "kurdistan/07-map.webp",
    kind: "image",
    scaleFrom: 1.0,
    scaleTo: 1.28,
    panX: 0,
    panY: -40,
    warmth: 0.55,
    whip: 0.85,
  },
];

export const KurdistanPride: React.FC = () => {
  const frame = useCurrentFrame();

  // Flag takes over 20–25s with soft morph from map
  const flagVisibility = interpolate(frame, [600, 640, 690, 749], [0, 0.15, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mapSuppress = 1 - Math.min(1, flagVisibility * 1.1);

  const tunnelBeats = [120, 240, 330, 420, 510, 600, 660];
  const tunnelIntensity = Math.max(
    0,
    ...tunnelBeats.map((b) => {
      const d = Math.abs(frame - b);
      return Math.max(0, 1 - d / 18) * 0.85;
    }),
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#100a05", overflow: "hidden" }}>
      {/* Sky bed under flag climax */}
      <AbsoluteFill
        style={{
          opacity: flagVisibility,
          background:
            "radial-gradient(ellipse 90% 70% at 50% 35%, #3a6d7a 0%, #1a3340 45%, #0c1418 100%)",
        }}
      />

      <AbsoluteFill style={{ opacity: mapSuppress }}>
        {SCENES.map((scene) => (
          <Sequence
            key={`${scene.src}-${scene.from}`}
            from={scene.from}
            durationInFrames={scene.duration}
            name={scene.src}
          >
            <VideoMorphLayer
              src={scene.src}
              kind={scene.kind}
              durationInFrames={scene.duration}
              fadeInFrames={scene.fadeIn ?? OVERLAP}
              fadeOutFrames={OVERLAP}
              playbackRate={scene.playbackRate ?? 1}
              scaleFrom={scene.scaleFrom}
              scaleTo={scene.scaleTo}
              panX={scene.panX}
              panY={scene.panY}
              warmth={scene.warmth}
              whip={scene.whip ?? 0}
            />
          </Sequence>
        ))}
      </AbsoluteFill>

      <LightTunnel intensity={tunnelIntensity * mapSuppress} frame={frame} />

      {/* Live flag footage climax — slow-mo fabric flow */}
      <Sequence from={620} durationInFrames={130} name="flag-video">
        <VideoMorphLayer
          src="kurdistan/video/08-flag.mp4"
          kind="video"
          durationInFrames={130}
          fadeInFrames={28}
          fadeOutFrames={8}
          playbackRate={0.62}
          scaleFrom={1.1}
          scaleTo={1.16}
          panX={-8}
          panY={10}
          warmth={0.85}
          whip={0}
        />
      </Sequence>

      <Particles2D frame={frame} count={55} />

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `
            radial-gradient(ellipse 80% 65% at 50% 40%, transparent 40%, rgba(12,6,0,0.32) 100%),
            linear-gradient(180deg, rgba(255,210,140,0.06) 0%, transparent 28%, rgba(8,4,0,0.18) 100%)
          `,
          mixBlendMode: "soft-light",
        }}
      />

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.065,
          mixBlendMode: "overlay",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </AbsoluteFill>
  );
};
