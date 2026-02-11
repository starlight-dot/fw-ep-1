import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const BeforeAfter: React.FC<{
  before: { label: string; description: string };
  after: { label: string; description: string };
  message?: string;
  accentColor: string;
}> = ({ before, after, message, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftSlide = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });
  const rightSlide = spring({
    frame: frame - 8,
    fps,
    config: { damping: 15, stiffness: 80 },
  });
  const arrowProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 12, stiffness: 100 },
  });
  const msgProgress = spring({
    frame: frame - 25,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const leftX = interpolate(leftSlide, [0, 1], [-200, 0]);
  const rightX = interpolate(rightSlide, [0, 1], [200, 0]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 30,
        width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        {/* Before */}
        <div
          style={{
            width: 340,
            padding: "40px 30px",
            borderRadius: 20,
            backgroundColor: "#ef444422",
            border: "2px solid #ef444466",
            textAlign: "center",
            transform: `translateX(${leftX}px)`,
            opacity: leftSlide,
          }}
        >
          <div style={{ fontSize: 20, color: "#ef4444", fontWeight: 600, marginBottom: 12 }}>
            {before.label}
          </div>
          <div style={{ fontSize: 28, color: "#ffffff", fontWeight: 600 }}>
            {before.description}
          </div>
        </div>

        {/* Arrow */}
        <div
          style={{
            fontSize: 48,
            color: accentColor,
            opacity: arrowProgress,
            transform: `scale(${interpolate(arrowProgress, [0, 1], [0.3, 1])})`,
          }}
        >
          →
        </div>

        {/* After */}
        <div
          style={{
            width: 340,
            padding: "40px 30px",
            borderRadius: 20,
            backgroundColor: "#22c55e22",
            border: "2px solid #22c55e66",
            textAlign: "center",
            transform: `translateX(${rightX}px)`,
            opacity: rightSlide,
          }}
        >
          <div style={{ fontSize: 20, color: "#22c55e", fontWeight: 600, marginBottom: 12 }}>
            {after.label}
          </div>
          <div style={{ fontSize: 28, color: "#ffffff", fontWeight: 600 }}>
            {after.description}
          </div>
        </div>
      </div>

      {message && (
        <div
          style={{
            fontSize: 36,
            fontWeight: 700,
            color: accentColor,
            opacity: msgProgress,
            transform: `translateY(${interpolate(msgProgress, [0, 1], [20, 0])}px)`,
            marginTop: 20,
            textAlign: "center",
          }}
        >
          {message}
        </div>
      )}
    </div>
  );
};
