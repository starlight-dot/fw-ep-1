import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const Quote: React.FC<{
  quote: string;
  source: string;
  accentColor: string;
}> = ({ quote, source, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const quoteMarkProgress = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.8 },
  });

  // Typewriter
  const charsToShow = Math.min(quote.length, Math.floor((frame - 12) / 1.5));
  const displayText = frame > 12 ? quote.slice(0, Math.max(0, charsToShow)) : "";

  const sourceProgress = spring({
    frame: frame - 12 - Math.ceil(quote.length * 1.5) - 10,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const quoteScale = interpolate(quoteMarkProgress, [0, 1], [0.3, 1]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: 800,
        gap: 30,
      }}
    >
      <div
        style={{
          fontSize: 120,
          fontWeight: 800,
          color: accentColor,
          lineHeight: 0.6,
          transform: `scale(${quoteScale})`,
          opacity: quoteMarkProgress,
        }}
      >
        "
      </div>

      <div
        style={{
          fontSize: 32,
          fontWeight: 600,
          color: "#ffffff",
          lineHeight: 1.7,
          textAlign: "center",
          minHeight: 100,
          fontStyle: "italic",
        }}
      >
        {displayText}
      </div>

      <div
        style={{
          fontSize: 22,
          color: accentColor + "cc",
          fontWeight: 500,
          opacity: sourceProgress,
          transform: `translateY(${interpolate(sourceProgress, [0, 1], [15, 0])}px)`,
        }}
      >
        — {source}
      </div>
    </div>
  );
};
