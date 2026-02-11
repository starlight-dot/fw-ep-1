import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";

import { IntroScene } from "./components/IntroScene";
import { OutroScene } from "./components/OutroScene";
import { ContentScene, SceneData } from "./components/ContentScene";

const TRANSITION_FRAMES = 24; // 0.8s at 30fps

const getTransition = (type: string) => {
  switch (type) {
    case "slideUp":
      return slide({ direction: "from-bottom" });
    case "slideLeft":
      return slide({ direction: "from-right" });
    case "slideRight":
      return slide({ direction: "from-left" });
    case "scaleIn":
      return fade();
    case "fadeIn":
    default:
      return fade();
  }
};

export interface MainCompositionProps {
  scenes: SceneData[];
}

export const MainComposition: React.FC<MainCompositionProps> = ({ scenes }) => {
  const { fps } = useVideoConfig();

  return (
    <TransitionSeries>
      {scenes.map((scene, i) => {
        const duration = Math.round(
          ((scene.audioDuration || 4) + 1.5) * fps
        );

        const elements: React.ReactNode[] = [];

        elements.push(
          <TransitionSeries.Sequence
            key={`scene-${scene.id}`}
            durationInFrames={duration}
          >
            {scene.type === "intro" ? (
              <IntroScene
                title={scene.title}
                subtitle={scene.subtitle || ""}
                backgroundColor={scene.backgroundColor}
                accentColor={scene.accentColor}
                sceneIndex={i}
                totalScenes={scenes.length}
              />
            ) : scene.type === "outro" ? (
              <OutroScene
                title={scene.title}
                backgroundColor={scene.backgroundColor}
                accentColor={scene.accentColor}
                sceneIndex={i}
                totalScenes={scenes.length}
              />
            ) : (
              <ContentScene
                scene={scene}
                sceneIndex={i}
                totalScenes={scenes.length}
              />
            )}
          </TransitionSeries.Sequence>
        );

        // Add transition between scenes
        if (i < scenes.length - 1) {
          const nextScene = scenes[i + 1];
          elements.push(
            <TransitionSeries.Transition
              key={`trans-${scene.id}`}
              presentation={getTransition(nextScene.transition)}
              timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
            />
          );
        }

        return elements;
      })}
    </TransitionSeries>
  );
};
