import React from "react";
import { spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const StaggeredTitle: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  accentColor?: string;
  delay?: number;
}> = ({
  text,
  fontSize = 72,
  color = "#ffffff",
  accentColor,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "flex-start",
        gap: 0,
      }}
    >
      {text.split("").map((char, i) => {
        const progress = spring({
          frame: frame - delay - i * 1,
          fps,
          config: { damping: 12, stiffness: 100, mass: 0.8 },
        });
        const y = interpolate(progress, [0, 1], [30, 0]);
        const opacity = interpolate(progress, [0, 1], [0, 1]);

        return (
          <span
            key={i}
            style={{
              fontSize,
              fontWeight: 800,
              color: color,
              letterSpacing: "-0.02em",
              transform: `translateY(${y}px)`,
              opacity,
              display: "inline-block",
              whiteSpace: char === " " ? "pre" : "normal",
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
};

export const FadeUpText: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  delay?: number;
  fontWeight?: number;
}> = ({ text, fontSize = 40, color = "#ffffffcc", delay = 0, fontWeight = 400 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 20, stiffness: 80 },
  });

  const y = interpolate(progress, [0, 1], [40, 0]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  return (
    <div
      style={{
        fontSize,
        fontWeight,
        color,
        lineHeight: 1.6,
        transform: `translateY(${y}px)`,
        opacity,
      }}
    >
      {text}
    </div>
  );
};

export const KeywordBadge: React.FC<{
  text: string;
  accentColor: string;
  delay?: number;
}> = ({ text, accentColor, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 10, stiffness: 120, mass: 0.8 },
  });

  const scale = interpolate(progress, [0, 1], [0.5, 1]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  return (
    <span
      style={{
        display: "inline-block",
        backgroundColor: accentColor + "33",
        color: accentColor,
        padding: "6px 18px",
        borderRadius: 8,
        fontSize: 20,
        fontWeight: 600,
        transform: `scale(${scale})`,
        opacity,
        margin: "4px 6px",
        border: `1px solid ${accentColor}44`,
      }}
    >
      {text}
    </span>
  );
};
