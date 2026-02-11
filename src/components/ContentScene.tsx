import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneLayout } from "./SceneLayout";
import { StaggeredTitle, FadeUpText, KeywordBadge } from "./AnimatedText";

// Visual components
import { ProfileCards } from "./visuals/ProfileCards";
import { Question } from "./visuals/Question";
import { Highlight } from "./visuals/Highlight";
import { BeforeAfter } from "./visuals/BeforeAfter";
import { Definition } from "./visuals/Definition";
import { ChartLine } from "./visuals/ChartLine";
import { IconGrid } from "./visuals/IconGrid";
import { FeatureCards } from "./visuals/FeatureCards";
import { Checklist } from "./visuals/Checklist";
import { Quote } from "./visuals/Quote";
import { ProsCons } from "./visuals/ProsCons";
import { Timeline } from "./visuals/Timeline";
import { Ranking } from "./visuals/Ranking";

export interface SceneData {
  id: number;
  type: string;
  title: string;
  subtitle?: string;
  narration: string;
  keywords: string[];
  visual: string;
  visualData?: any;
  transition: string;
  backgroundColor: string;
  accentColor: string;
  audioDuration?: number;
}

const VisualRenderer: React.FC<{
  visual: string;
  visualData: any;
  accentColor: string;
}> = ({ visual, visualData, accentColor }) => {
  if (!visualData) return null;

  switch (visual) {
    case "profile-cards":
      return (
        <ProfileCards
          profiles={visualData.profiles || []}
          accentColor={accentColor}
        />
      );
    case "question":
      return (
        <Question
          question={visualData.question || ""}
          options={visualData.options || []}
          accentColor={accentColor}
        />
      );
    case "highlight":
      return (
        <Highlight
          text={visualData.text || ""}
          subtext={visualData.subtext || ""}
          accentColor={accentColor}
        />
      );
    case "before-after":
      return (
        <BeforeAfter
          before={visualData.before || { label: "", description: "" }}
          after={visualData.after || { label: "", description: "" }}
          message={visualData.message}
          accentColor={accentColor}
        />
      );
    case "definition":
      return (
        <Definition
          term={visualData.term || ""}
          definition={visualData.definition || ""}
          subtext={visualData.subtext}
          accentColor={accentColor}
        />
      );
    case "chart-line":
      return (
        <ChartLine
          points={visualData.points || []}
          xLabel={visualData.xLabel}
          yLabel={visualData.yLabel}
          targetLine={visualData.targetLine}
          targetLabel={visualData.targetLabel}
          accentColor={accentColor}
        />
      );
    case "icon-grid":
      return (
        <IconGrid
          items={visualData.items || []}
          accentColor={accentColor}
        />
      );
    case "feature-cards":
      return (
        <FeatureCards
          features={visualData.features || []}
          accentColor={accentColor}
        />
      );
    case "checklist":
      return (
        <Checklist
          items={visualData.items || []}
          accentColor={accentColor}
        />
      );
    case "quote":
      return (
        <Quote
          quote={visualData.quote || ""}
          source={visualData.source || ""}
          accentColor={accentColor}
        />
      );
    case "pros-cons":
      return (
        <ProsCons
          pros={visualData.pros || []}
          cons={visualData.cons || []}
          accentColor={accentColor}
        />
      );
    case "timeline":
      return (
        <Timeline
          events={visualData.events || []}
          accentColor={accentColor}
        />
      );
    case "ranking":
      return (
        <Ranking
          items={visualData.items || []}
          accentColor={accentColor}
        />
      );
    case "text-focus":
    default:
      return null;
  }
};

export const ContentScene: React.FC<{
  scene: SceneData;
  sceneIndex: number;
  totalScenes: number;
}> = ({ scene, sceneIndex, totalScenes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hasVisual = scene.visual && scene.visual !== "none" && scene.visual !== "text-focus";

  // Layout A (visual-heavy): left 40% title, right 60% visual
  // Layout B (text-heavy): top title bar, center visual, bottom keywords
  const useLayoutA = hasVisual && [
    "profile-cards", "chart-line", "icon-grid", "feature-cards",
    "checklist", "pros-cons", "timeline", "ranking"
  ].includes(scene.visual);

  return (
    <SceneLayout
      backgroundColor={scene.backgroundColor}
      accentColor={scene.accentColor}
      sceneId={scene.id}
      sceneIndex={sceneIndex}
      totalScenes={totalScenes}
    >
      {/* Audio - only render if audioDuration exists (file generated) */}
      {scene.audioDuration && scene.audioDuration > 0 && (
        <Sequence from={0} premountFor={fps}>
          <Audio
            src={staticFile(`audio/scene_${scene.id}.wav`)}
            volume={1}
          />
        </Sequence>
      )}

      {useLayoutA ? (
        /* Layout A: Side by side */
        <AbsoluteFill
          style={{
            flexDirection: "row",
            padding: "80px 60px 60px",
          }}
        >
          {/* Left: Title */}
          <div
            style={{
              width: "35%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              paddingRight: 40,
            }}
          >
            <StaggeredTitle
              text={scene.title}
              fontSize={48}
              accentColor={scene.accentColor}
            />
            {scene.keywords.length > 0 && (
              <div style={{ marginTop: 30, display: "flex", flexWrap: "wrap" }}>
                {scene.keywords.map((kw, i) => (
                  <KeywordBadge
                    key={i}
                    text={kw}
                    accentColor={scene.accentColor}
                    delay={20 + i * 5}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right: Visual */}
          <div
            style={{
              width: "65%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <VisualRenderer
              visual={scene.visual}
              visualData={scene.visualData}
              accentColor={scene.accentColor}
            />
          </div>
        </AbsoluteFill>
      ) : (
        /* Layout B: Stacked */
        <AbsoluteFill
          style={{
            flexDirection: "column",
            padding: "80px 80px 60px",
          }}
        >
          {/* Top: Title bar */}
          <div style={{ marginBottom: 40 }}>
            <StaggeredTitle
              text={scene.title}
              fontSize={52}
              accentColor={scene.accentColor}
            />
          </div>

          {/* Center: Visual */}
          <div
            style={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {hasVisual ? (
              <VisualRenderer
                visual={scene.visual}
                visualData={scene.visualData}
                accentColor={scene.accentColor}
              />
            ) : (
              <FadeUpText
                text={scene.narration.slice(0, 120) + (scene.narration.length > 120 ? "..." : "")}
                fontSize={36}
                delay={10}
              />
            )}
          </div>

          {/* Bottom: Keywords */}
          {scene.keywords.length > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                marginTop: 20,
              }}
            >
              {scene.keywords.map((kw, i) => (
                <KeywordBadge
                  key={i}
                  text={kw}
                  accentColor={scene.accentColor}
                  delay={30 + i * 5}
                />
              ))}
            </div>
          )}
        </AbsoluteFill>
      )}
    </SceneLayout>
  );
};
