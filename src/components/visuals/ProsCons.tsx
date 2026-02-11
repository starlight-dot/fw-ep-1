import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface Item {
  text: string;
}

export const ProsCons: React.FC<{
  pros: Item[];
  cons: Item[];
  accentColor: string;
}> = ({ pros, cons, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const maxItems = Math.max(pros.length, cons.length);

  return (
    <div style={{ display: "flex", gap: 40, width: "100%", maxWidth: 900 }}>
      {/* Pros */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: "#22c55e",
            marginBottom: 24,
            textAlign: "center",
          }}
        >
          Strengths
        </div>
        {pros.map((item, i) => {
          const progress = spring({
            frame: frame - i * 12,
            fps,
            config: { damping: 15, stiffness: 100 },
          });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 20px",
                marginBottom: 10,
                borderRadius: 12,
                backgroundColor: "#22c55e15",
                border: "1px solid #22c55e33",
                opacity: progress,
                transform: `translateX(${interpolate(progress, [0, 1], [-40, 0])}px)`,
              }}
            >
              <span style={{ color: "#22c55e", fontSize: 22 }}>+</span>
              <span style={{ color: "#ffffff", fontSize: 22 }}>{item.text}</span>
            </div>
          );
        })}
      </div>

      {/* Divider */}
      <div
        style={{
          width: 2,
          backgroundColor: accentColor + "33",
          alignSelf: "stretch",
        }}
      />

      {/* Cons */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: "#ef4444",
            marginBottom: 24,
            textAlign: "center",
          }}
        >
          Limitations
        </div>
        {cons.map((item, i) => {
          const progress = spring({
            frame: frame - i * 12 - 6,
            fps,
            config: { damping: 15, stiffness: 100 },
          });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 20px",
                marginBottom: 10,
                borderRadius: 12,
                backgroundColor: "#ef444415",
                border: "1px solid #ef444433",
                opacity: progress,
                transform: `translateX(${interpolate(progress, [0, 1], [40, 0])}px)`,
              }}
            >
              <span style={{ color: "#ef4444", fontSize: 22 }}>-</span>
              <span style={{ color: "#ffffff", fontSize: 22 }}>{item.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
