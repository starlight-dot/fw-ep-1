import React from "react";
import { Composition } from "remotion";
import { MainComposition, MainCompositionProps } from "./MainComposition";
import { mainSchema } from "./schemas";
import scenesData from "./data/scenes.json";

const FPS = 30;
const TRANSITION_FRAMES = 24;

const calculateTotalFrames = (scenes: any[]): number => {
  let total = 0;
  for (const scene of scenes) {
    const dur = Math.round(((scene.audioDuration || 4) + 1.5) * FPS);
    total += dur;
  }
  // Subtract transition overlaps
  total -= (scenes.length - 1) * TRANSITION_FRAMES;
  return Math.max(total, FPS * 5);
};

export const RemotionRoot: React.FC = () => {
  const totalFrames = calculateTotalFrames(scenesData.scenes);

  return (
    <>
      <Composition
        id="MainComposition"
        component={MainComposition}
        durationInFrames={totalFrames}
        fps={FPS}
        width={1920}
        height={1080}
        schema={mainSchema}
        defaultProps={{
          scenes: scenesData.scenes as MainCompositionProps["scenes"],
        }}
      />
    </>
  );
};
