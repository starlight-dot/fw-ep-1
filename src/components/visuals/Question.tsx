import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const Question: React.FC<{
  question: string;
  options: string[];
  accentColor: string;
}> = ({ question, options, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const qMarkBounce = spring({
    frame,
    fps,
    config: { damping: 8, stiffness: 120, mass: 1 },
  });

  const qMarkScale = interpolate(qMarkBounce, [0, 1], [0.2, 1]);

  // Typewriter effect
  const charsToShow = Math.min(
    question.length,
    Math.floor((frame - 15) / 1.2)
  );
  const displayText = frame > 15 ? question.slice(0, Math.max(0, charsToShow)) : "";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 40,
        width: "100%",
      }}
    >
      <div
        style={{
          fontSize: 140,
          fontWeight: 800,
          color: accentColor,
          transform: `scale(${qMarkScale})`,
          opacity: qMarkBounce,
          textShadow: `0 0 40px ${accentColor}66`,
        }}
      >
        ?
      </div>

      <div
        style={{
          fontSize: 36,
          fontWeight: 600,
          color: "#ffffff",
          textAlign: "center",
          maxWidth: 800,
          lineHeight: 1.5,
          minHeight: 60,
        }}
      >
        {displayText}
        {charsToShow < question.length && (
          <span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>|</span>
        )}
      </div>

      <div style={{ display: "flex", gap: 30, marginTop: 20 }}>
        {options.map((opt, i) => {
          const optProgress = spring({
            frame: frame - 40 - i * 10,
            fps,
            config: { damping: 15, stiffness: 100 },
          });

          return (
            <div
              key={i}
              style={{
                padding: "20px 36px",
                borderRadius: 16,
                border: `2px solid ${accentColor}66`,
                backgroundColor: accentColor + "11",
                color: "#ffffffcc",
                fontSize: 24,
                fontWeight: 500,
                opacity: optProgress,
                transform: `translateY(${interpolate(optProgress, [0, 1], [20, 0])}px)`,
                maxWidth: 400,
                textAlign: "center",
              }}
            >
              {opt}
            </div>
          );
        })}
      </div>
    </div>
  );
};
