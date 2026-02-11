import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const Definition: React.FC<{
  term: string;
  definition: string;
  subtext?: string;
  accentColor: string;
}> = ({ term, definition, subtext, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const termStamp = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 120, mass: 0.8 },
  });

  const underlineProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 20, stiffness: 80 },
  });

  const defProgress = spring({
    frame: frame - 20,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const subProgress = spring({
    frame: frame - 30,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const termScale = interpolate(termStamp, [0, 1], [1.5, 1]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        width: "100%",
        maxWidth: 900,
      }}
    >
      {/* Term */}
      <div
        style={{
          fontSize: 56,
          fontWeight: 800,
          color: accentColor,
          transform: `scale(${termScale})`,
          opacity: termStamp,
          letterSpacing: "-0.01em",
          textAlign: "center",
        }}
      >
        {term}
      </div>

      {/* Underline */}
      <div
        style={{
          width: `${underlineProgress * 200}px`,
          height: 3,
          backgroundColor: accentColor + "88",
          borderRadius: 2,
        }}
      />

      {/* Definition */}
      <div
        style={{
          fontSize: 34,
          color: "#ffffffcc",
          fontWeight: 400,
          lineHeight: 1.6,
          opacity: defProgress,
          transform: `translateY(${interpolate(defProgress, [0, 1], [20, 0])}px)`,
          textAlign: "center",
          marginTop: 10,
        }}
      >
        {definition}
      </div>

      {subtext && (
        <div
          style={{
            fontSize: 26,
            color: accentColor + "cc",
            fontWeight: 500,
            opacity: subProgress,
            transform: `translateY(${interpolate(subProgress, [0, 1], [15, 0])}px)`,
            marginTop: 10,
            textAlign: "center",
          }}
        >
          {subtext}
        </div>
      )}
    </div>
  );
};
