import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface TimelineEvent {
  label: string;
  description: string;
}

export const Timeline: React.FC<{
  events: TimelineEvent[];
  accentColor: string;
}> = ({ events, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalWidth = 800;
  const segmentWidth = totalWidth / (events.length - 1 || 1);

  return (
    <div style={{ position: "relative", width: totalWidth, height: 280 }}>
      {/* Horizontal line */}
      {events.length > 1 && (
        <div
          style={{
            position: "absolute",
            top: 100,
            left: 0,
            height: 3,
            backgroundColor: accentColor + "44",
            width: `${spring({ frame, fps, config: { damping: 20, stiffness: 60 } }) * 100}%`,
            borderRadius: 2,
          }}
        />
      )}

      {events.map((event, i) => {
        const dotProgress = spring({
          frame: frame - i * 12,
          fps,
          config: { damping: 10, stiffness: 120, mass: 0.6 },
        });
        const textProgress = spring({
          frame: frame - i * 12 - 6,
          fps,
          config: { damping: 20, stiffness: 100 },
        });

        const x = events.length === 1 ? totalWidth / 2 : i * segmentWidth;
        const dotScale = interpolate(dotProgress, [0, 1], [0, 1]);

        return (
          <React.Fragment key={i}>
            {/* Dot */}
            <div
              style={{
                position: "absolute",
                left: x - 10,
                top: 90,
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: accentColor,
                transform: `scale(${dotScale})`,
                boxShadow: `0 0 20px ${accentColor}66`,
              }}
            />

            {/* Label (above) */}
            <div
              style={{
                position: "absolute",
                left: x,
                top: 30,
                transform: `translateX(-50%) translateY(${interpolate(textProgress, [0, 1], [-15, 0])}px)`,
                opacity: textProgress,
                textAlign: "center",
                width: 180,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700, color: "#ffffff" }}>
                {event.label}
              </div>
            </div>

            {/* Description (below) */}
            <div
              style={{
                position: "absolute",
                left: x,
                top: 130,
                transform: `translateX(-50%) translateY(${interpolate(textProgress, [0, 1], [15, 0])}px)`,
                opacity: textProgress,
                textAlign: "center",
                width: 160,
              }}
            >
              <div style={{ fontSize: 17, color: accentColor + "cc", fontWeight: 500 }}>
                {event.description}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
