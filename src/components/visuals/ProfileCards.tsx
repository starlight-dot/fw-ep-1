import React from "react";
import { Img, spring, interpolate, useCurrentFrame, useVideoConfig, staticFile } from "remotion";

interface Profile {
  name: string;
  role: string;
  color: string;
  image?: string;
}

export const ProfileCards: React.FC<{
  profiles: Profile[];
  accentColor: string;
}> = ({ profiles, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        gap: 40,
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
      }}
    >
      {profiles.map((p, i) => {
        const scaleProgress = spring({
          frame: frame - i * 8,
          fps,
          config: { damping: 10, stiffness: 100, mass: 0.8 },
        });
        const nameProgress = spring({
          frame: frame - i * 8 - 10,
          fps,
          config: { damping: 20, stiffness: 100 },
        });
        const scale = interpolate(scaleProgress, [0, 1], [0.3, 1]);

        return (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `scale(${scale})`,
              opacity: scaleProgress,
            }}
          >
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: "50%",
                backgroundColor: p.color || accentColor,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: 48,
                color: "#ffffff",
                fontWeight: 700,
                border: `3px solid ${(p.color || accentColor) + "88"}`,
                boxShadow: `0 0 30px ${(p.color || accentColor) + "44"}`,
                overflow: "hidden",
              }}
            >
              {p.image ? (
                <Img
                  src={staticFile(p.image)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                p.name.charAt(0)
              )}
            </div>
            <div
              style={{
                marginTop: 16,
                fontSize: 28,
                fontWeight: 700,
                color: "#ffffff",
                opacity: nameProgress,
                transform: `translateY(${interpolate(nameProgress, [0, 1], [15, 0])}px)`,
              }}
            >
              {p.name}
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 18,
                color: p.color || accentColor,
                opacity: nameProgress,
                fontWeight: 500,
              }}
            >
              {p.role}
            </div>
          </div>
        );
      })}
    </div>
  );
};
