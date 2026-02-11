import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  shape: "circle" | "rect";
}

const generateParticles = (count: number, seed: number): Particle[] => {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const s = (seed * 9301 + 49297 + i * 13) % 233280;
    particles.push({
      x: ((s + i * 137) % 1000) / 10,
      y: ((s + i * 251) % 1000) / 10,
      size: 4 + ((s + i * 53) % 20),
      speed: 0.3 + ((s + i * 71) % 10) / 10,
      opacity: 0.05 + ((s + i * 43) % 10) / 100,
      shape: i % 3 === 0 ? "rect" : "circle",
    });
  }
  return particles;
};

export const Background: React.FC<{
  backgroundColor: string;
  accentColor: string;
  sceneId: number;
}> = ({ backgroundColor, accentColor, sceneId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const particles = React.useMemo(
    () => generateParticles(15, sceneId),
    [sceneId]
  );

  const gradientAngle = interpolate(frame, [0, 10 * fps], [135, 165], {
    extrapolateRight: "extend",
  });

  const bgColor2 = accentColor + "33";

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${gradientAngle}deg, ${backgroundColor} 0%, ${bgColor2} 50%, ${backgroundColor} 100%)`,
      }}
    >
      {particles.map((p, i) => {
        const yOffset = interpolate(
          frame,
          [0, 20 * fps],
          [0, -p.speed * 200],
          { extrapolateRight: "extend" }
        );
        const xOffset = Math.sin((frame / fps + i) * 0.5) * 20;
        const y = ((p.y + yOffset / 10) % 110) - 5;
        const x = p.x + xOffset / 10;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: p.size,
              height: p.size,
              borderRadius: p.shape === "circle" ? "50%" : "4px",
              backgroundColor: accentColor,
              opacity: p.opacity,
              transform: `rotate(${frame * p.speed}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
