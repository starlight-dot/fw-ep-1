import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface Point {
  x: string;
  y: number;
}

export const ChartLine: React.FC<{
  points: Point[];
  xLabel?: string;
  yLabel?: string;
  targetLine?: number;
  targetLabel?: string;
  accentColor: string;
}> = ({ points, xLabel, yLabel, targetLine, targetLabel, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chartW = 700;
  const chartH = 300;
  const padX = 60;
  const padY = 40;

  const yMin = Math.min(...points.map((p) => p.y)) - 20;
  const yMax = Math.max(...points.map((p) => p.y)) + 20;

  const getX = (i: number) => padX + (i / (points.length - 1)) * (chartW - padX * 2);
  const getY = (v: number) => padY + (1 - (v - yMin) / (yMax - yMin)) * (chartH - padY * 2);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={chartW} height={chartH + 60} viewBox={`0 0 ${chartW} ${chartH + 60}`}>
        {/* Target line */}
        {targetLine !== undefined && (
          <>
            <line
              x1={padX}
              y1={getY(targetLine)}
              x2={chartW - padX}
              y2={getY(targetLine)}
              stroke={accentColor}
              strokeWidth={2}
              strokeDasharray="8 4"
              opacity={0.6}
            />
            {targetLabel && (
              <text
                x={chartW - padX + 8}
                y={getY(targetLine) + 5}
                fill={accentColor}
                fontSize={14}
                fontWeight={600}
              >
                {targetLabel}
              </text>
            )}
          </>
        )}

        {/* Line path */}
        {points.map((p, i) => {
          if (i === 0) return null;

          const lineProgress = spring({
            frame: frame - i * 8,
            fps,
            config: { damping: 20, stiffness: 80 },
          });

          const x1 = getX(i - 1);
          const y1 = getY(points[i - 1].y);
          const x2 = interpolate(lineProgress, [0, 1], [x1, getX(i)]);
          const y2 = interpolate(lineProgress, [0, 1], [y1, getY(p.y)]);

          return (
            <line
              key={`line-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={accentColor}
              strokeWidth={3}
              opacity={lineProgress}
            />
          );
        })}

        {/* Points */}
        {points.map((p, i) => {
          const dotProgress = spring({
            frame: frame - i * 8,
            fps,
            config: { damping: 10, stiffness: 120, mass: 0.6 },
          });

          const r = interpolate(dotProgress, [0, 1], [0, 7]);

          return (
            <React.Fragment key={`dot-${i}`}>
              <circle
                cx={getX(i)}
                cy={getY(p.y)}
                r={r}
                fill={accentColor}
                opacity={dotProgress}
              />
              <circle
                cx={getX(i)}
                cy={getY(p.y)}
                r={r + 4}
                fill="none"
                stroke={accentColor}
                strokeWidth={2}
                opacity={dotProgress * 0.3}
              />
              <text
                x={getX(i)}
                y={getY(p.y) - 16}
                fill="#ffffff"
                fontSize={14}
                fontWeight={600}
                textAnchor="middle"
                opacity={dotProgress}
              >
                {p.y}
              </text>
            </React.Fragment>
          );
        })}

        {/* X-axis labels */}
        {points.map((p, i) => {
          const labelOp = spring({
            frame: frame - i * 8 - 5,
            fps,
            config: { damping: 20, stiffness: 100 },
          });
          return (
            <text
              key={`xlabel-${i}`}
              x={getX(i)}
              y={chartH + 20}
              fill="#ffffff88"
              fontSize={13}
              textAnchor="middle"
              opacity={labelOp}
            >
              {p.x}
            </text>
          );
        })}
      </svg>
    </div>
  );
};
