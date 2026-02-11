import React from "react";
import {
  AbsoluteFill,
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneLayout } from "./SceneLayout";

export const OutroScene: React.FC<{
  title: string;
  backgroundColor: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
}> = ({ title, backgroundColor, accentColor, sceneIndex, totalScenes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bounce = spring({
    frame,
    fps,
    config: { damping: 8, stiffness: 80, mass: 1.5 },
  });

  const subProgress = spring({
    frame: frame - 20,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const scale = interpolate(bounce, [0, 1], [0.3, 1]);

  return (
    <SceneLayout
      backgroundColor={backgroundColor}
      accentColor={accentColor}
      sceneId={99}
      sceneIndex={sceneIndex}
      totalScenes={totalScenes}
    >
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            opacity: bounce,
            fontSize: 90,
            fontWeight: 800,
            color: "#ffffff",
            textAlign: "center",
          }}
        >
          {title}
        </div>

        <div
          style={{
            marginTop: 40,
            opacity: subProgress,
            transform: `translateY(${interpolate(subProgress, [0, 1], [20, 0])}px)`,
            fontSize: 28,
            color: "#ffffff88",
            textAlign: "center",
          }}
        >
          구독과 좋아요는 사랑입니다
        </div>
      </AbsoluteFill>
    </SceneLayout>
  );
};
