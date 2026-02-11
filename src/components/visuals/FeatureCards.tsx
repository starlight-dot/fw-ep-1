import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface Feature {
  title: string;
  description: string;
}

export const FeatureCards: React.FC<{
  features: Feature[];
  accentColor: string;
}> = ({ features, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        gap: 30,
        justifyContent: "center",
        width: "100%",
      }}
    >
      {features.map((f, i) => {
        const flipProgress = spring({
          frame: frame - i * 10,
          fps,
          config: { damping: 12, stiffness: 80, mass: 1 },
        });

        const rotateY = interpolate(flipProgress, [0, 1], [90, 0]);

        return (
          <div
            key={i}
            style={{
              width: 260,
              padding: "36px 24px",
              borderRadius: 20,
              backgroundColor: accentColor + "15",
              border: `1px solid ${accentColor}44`,
              textAlign: "center",
              transform: `perspective(800px) rotateY(${rotateY}deg)`,
              opacity: flipProgress,
              boxShadow: `0 8px 32px ${accentColor}22`,
            }}
          >
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 12,
                backgroundColor: accentColor + "33",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                margin: "0 auto 16px",
                fontSize: 24,
                fontWeight: 800,
                color: accentColor,
              }}
            >
              {i + 1}
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: "#ffffff",
                marginBottom: 12,
              }}
            >
              {f.title}
            </div>
            <div
              style={{
                fontSize: 18,
                color: "#ffffffaa",
                lineHeight: 1.5,
              }}
            >
              {f.description}
            </div>
          </div>
        );
      })}
    </div>
  );
};
