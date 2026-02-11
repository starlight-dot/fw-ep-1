import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const Checklist: React.FC<{
  items: string[];
  accentColor: string;
}> = ({ items, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        maxWidth: 600,
      }}
    >
      {items.map((item, i) => {
        const slideProgress = spring({
          frame: frame - i * 8,
          fps,
          config: { damping: 15, stiffness: 100 },
        });
        const checkProgress = spring({
          frame: frame - i * 8 - 10,
          fps,
          config: { damping: 10, stiffness: 120, mass: 0.6 },
        });

        const x = interpolate(slideProgress, [0, 1], [-80, 0]);

        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              transform: `translateX(${x}px)`,
              opacity: slideProgress,
            }}
          >
            {/* Check circle */}
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                backgroundColor: checkProgress > 0.5 ? accentColor : "transparent",
                border: `2px solid ${accentColor}`,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                transition: "none",
                flexShrink: 0,
              }}
            >
              <svg
                width={20}
                height={20}
                viewBox="0 0 20 20"
                style={{ opacity: checkProgress }}
              >
                <path
                  d="M4 10 L8 14 L16 6"
                  stroke="#ffffff"
                  strokeWidth={2.5}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={20}
                  strokeDashoffset={interpolate(checkProgress, [0, 1], [20, 0])}
                />
              </svg>
            </div>

            <div
              style={{
                fontSize: 28,
                fontWeight: 500,
                color: "#ffffff",
              }}
            >
              {item}
            </div>
          </div>
        );
      })}
    </div>
  );
};
