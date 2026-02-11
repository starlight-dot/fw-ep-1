import React from "react";
import {
  AbsoluteFill,
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from "remotion";
import { SceneLayout } from "./SceneLayout";

export const IntroScene: React.FC<{
  title: string;
  subtitle: string;
  backgroundColor: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
}> = ({ title, subtitle, backgroundColor, accentColor, sceneIndex, totalScenes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1.2 },
  });

  const subtitleProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const lineWidth = spring({
    frame: frame - 20,
    fps,
    config: { damping: 15, stiffness: 60 },
  });

  const titleY = interpolate(titleScale, [0, 1], [50, 0]);
  const subtitleY = interpolate(subtitleProgress, [0, 1], [30, 0]);

  return (
    <SceneLayout
      backgroundColor={backgroundColor}
      accentColor={accentColor}
      sceneId={1}
      sceneIndex={sceneIndex}
      totalScenes={totalScenes}
    >
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: 100,
        }}
      >
        <div
          style={{
            transform: `scale(${titleScale}) translateY(${titleY}px)`,
            opacity: titleScale,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 80,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            width: `${lineWidth * 300}px`,
            height: 3,
            backgroundColor: accentColor,
            marginTop: 30,
            marginBottom: 30,
            opacity: lineWidth,
          }}
        />

        <div
          style={{
            transform: `translateY(${subtitleY}px)`,
            opacity: subtitleProgress,
            fontSize: 36,
            color: "#ffffffaa",
            fontWeight: 400,
            textAlign: "center",
          }}
        >
          {subtitle}
        </div>
      </AbsoluteFill>
    </SceneLayout>
  );
};
