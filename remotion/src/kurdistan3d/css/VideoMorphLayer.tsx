import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";

export type VideoMorphLayerProps = {
  src: string;
  kind: "video" | "image";
  durationInFrames: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  playbackRate?: number;
  scaleFrom?: number;
  scaleTo?: number;
  panX?: number;
  panY?: number;
  warmth?: number;
  whip?: number;
};

/**
 * Live footage / still plate with cinematic push, warm grade, light-leak exit.
 * No text.
 */
export const VideoMorphLayer: React.FC<VideoMorphLayerProps> = ({
  src,
  kind,
  durationInFrames,
  fadeInFrames = 20,
  fadeOutFrames = 22,
  playbackRate = 1,
  scaleFrom = 1.05,
  scaleTo = 1.18,
  panX = 0,
  panY = 0,
  warmth = 0.6,
  whip = 0,
}) => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - fadeOutFrames, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const opacity = Math.min(fadeIn, fadeOut);

  const progress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: (t) => t * t * (3 - 2 * t),
    },
  );

  const scale = interpolate(progress, [0, 1], [scaleFrom, scaleTo]);
  const x = interpolate(progress, [0, 1], [0, panX]);
  const y = interpolate(progress, [0, 1], [0, panY]);

  const whipBlur = whip * interpolate(progress, [0.65, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const mediaStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill
        style={{
          transform: `translate(${x * 0.55}px, ${y * 0.55}px) scale(${scale * 1.05})`,
          filter: `blur(${5 + whipBlur * 5}px)`,
          opacity: 0.32,
          mixBlendMode: "soft-light",
        }}
      >
        {kind === "video" ? (
          <OffthreadVideo
            src={staticFile(src)}
            muted
            playbackRate={playbackRate}
            style={mediaStyle}
          />
        ) : (
          <Img src={staticFile(src)} style={mediaStyle} />
        )}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
          filter: whipBlur > 0.01 ? `blur(${whipBlur * 2.2}px)` : undefined,
        }}
      >
        {kind === "video" ? (
          <OffthreadVideo
            src={staticFile(src)}
            muted
            playbackRate={playbackRate}
            style={mediaStyle}
          />
        ) : (
          <Img src={staticFile(src)} style={mediaStyle} />
        )}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `
            radial-gradient(ellipse 75% 55% at 30% 20%, rgba(255,200,110,${0.3 * warmth}) 0%, transparent 55%),
            radial-gradient(ellipse 60% 45% at 75% 80%, rgba(255,140,60,${0.18 * warmth}) 0%, transparent 50%),
            linear-gradient(180deg, rgba(255,220,160,${0.08 * warmth}) 0%, transparent 35%, rgba(20,8,0,0.28) 100%),
            linear-gradient(115deg, rgba(255,190,90,${0.1 * warmth}) 0%, transparent 45%)
          `,
          mixBlendMode: "soft-light",
        }}
      />

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: interpolate(
            frame,
            [
              durationInFrames - fadeOutFrames,
              durationInFrames - fadeOutFrames * 0.45,
              durationInFrames,
            ],
            [0, 0.6, 0.12],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          ),
          background:
            "linear-gradient(100deg, transparent 12%, rgba(255,215,140,0.75) 48%, transparent 85%)",
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
};
