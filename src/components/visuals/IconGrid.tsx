import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface GridItem {
  icon: string;
  label: string;
}

export const IconGrid: React.FC<{
  items: GridItem[];
  accentColor: string;
}> = ({ items, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cols = items.length <= 3 ? items.length : 2;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 30,
        justifyContent: "center",
        maxWidth: 800,
      }}
    >
      {items.map((item, i) => {
        const progress = spring({
          frame: frame - i * 6,
          fps,
          config: { damping: 10, stiffness: 120, mass: 0.8 },
        });
        const scale = interpolate(progress, [0, 1], [0.3, 1]);

        return (
          <div
            key={i}
            style={{
              width: cols <= 2 ? 320 : 200,
              padding: "30px 20px",
              borderRadius: 20,
              backgroundColor: accentColor + "11",
              border: `1px solid ${accentColor}33`,
              textAlign: "center",
              transform: `scale(${scale})`,
              opacity: progress,
            }}
          >
            <div style={{ fontSize: 56, marginBottom: 12 }}>{item.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: "#ffffff" }}>
              {item.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
