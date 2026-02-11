import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const Highlight: React.FC<{
  text: string;
  subtext: string;
  accentColor: string;
}> = ({ text, subtext, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textProgress = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1.2 },
  });

  const underlineProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 15, stiffness: 60 },
  });

  const subtextProgress = spring({
    frame: frame - 25,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const textScale = interpolate(textProgress, [0, 1], [0.8, 1]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        width: "100%",
      }}
    >
      <div
        style={{
          position: "relative",
          display: "inline-block",
        }}
      >
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: "#ffffff",
            transform: `scale(${textScale})`,
            opacity: textProgress,
            letterSpacing: "-0.02em",
            textAlign: "center",
          }}
        >
          {text}
        </div>
        {/* Highlight underline */}
        <div
          style={{
            position: "absolute",
            bottom: -4,
            left: 0,
            width: `${underlineProgress * 100}%`,
            height: 8,
            backgroundColor: accentColor,
            borderRadius: 4,
            opacity: 0.8,
          }}
        />
      </div>

      <div
        style={{
          fontSize: 32,
          color: accentColor,
          fontWeight: 500,
          opacity: subtextProgress,
          transform: `translateY(${interpolate(subtextProgress, [0, 1], [20, 0])}px)`,
          textAlign: "center",
          marginTop: 20,
        }}
      >
        {subtext}
      </div>
    </div>
  );
};
