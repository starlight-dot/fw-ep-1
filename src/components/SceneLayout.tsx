import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Background } from "./Background";

export const SceneLayout: React.FC<{
  backgroundColor: string;
  accentColor: string;
  sceneId: number;
  sceneIndex: number;
  totalScenes: number;
  children: React.ReactNode;
}> = ({
  backgroundColor,
  accentColor,
  sceneId,
  sceneIndex,
  totalScenes,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width } = useVideoConfig();

  const progress = (sceneIndex + 1) / totalScenes;
  const barWidth = interpolate(frame, [0, fps * 0.5], [0, progress * width], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <Background
        backgroundColor={backgroundColor}
        accentColor={accentColor}
        sceneId={sceneId}
      />

      <AbsoluteFill>{children}</AbsoluteFill>

      {/* Progress bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: barWidth,
          height: 4,
          backgroundColor: accentColor,
        }}
      />

      {/* Scene number pill */}
      <div
        style={{
          position: "absolute",
          top: 30,
          right: 30,
          backgroundColor: accentColor + "44",
          color: "#ffffff",
          padding: "6px 16px",
          borderRadius: 20,
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: "0.05em",
        }}
      >
        {sceneIndex + 1} / {totalScenes}
      </div>
    </AbsoluteFill>
  );
};
