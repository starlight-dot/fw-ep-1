import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface RankItem {
  rank: number;
  label: string;
  year: string;
  color?: string;
}

export const Ranking: React.FC<{
  items: RankItem[];
  accentColor: string;
}> = ({ items, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Show in rank order (1st first)
  const sorted = [...items].sort((a, b) => a.rank - b.rank);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 24,
        width: "100%",
        maxWidth: 750,
      }}
    >
      {sorted.map((item, i) => {
        const bounceProgress = spring({
          frame: frame - i * 12,
          fps,
          config: { damping: 8, stiffness: 100, mass: 0.8 },
        });

        const barWidth = interpolate(
          bounceProgress,
          [0, 1],
          [0, 100 - (item.rank - 1) * 15]
        );

        const scale = interpolate(bounceProgress, [0, 1], [0.8, 1]);
        const medalColors = ["#fbbf24", "#94a3b8", "#cd7f32"];
        const medalColor = item.color || medalColors[i] || accentColor;

        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              opacity: bounceProgress,
              transform: `scale(${scale})`,
            }}
          >
            {/* Rank badge */}
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: "50%",
                backgroundColor: medalColor,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: 24,
                fontWeight: 800,
                color: "#000000",
                flexShrink: 0,
                boxShadow: `0 0 20px ${medalColor}66`,
              }}
            >
              {item.rank}
            </div>

            {/* Content */}
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#ffffff" }}>
                  {item.label}
                </div>
                <div
                  style={{
                    fontSize: 16,
                    color: medalColor,
                    fontWeight: 600,
                    backgroundColor: medalColor + "22",
                    padding: "3px 12px",
                    borderRadius: 8,
                  }}
                >
                  {item.year}
                </div>
              </div>
              {/* Bar */}
              <div
                style={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: accentColor + "22",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${barWidth}%`,
                    height: "100%",
                    backgroundColor: medalColor,
                    borderRadius: 4,
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
