"use client";

import {
  VIEW_BOX_SIZE,
  ORIGIN_X,
  ORIGIN_Y,
  LATERAL_BOUNDARY_YARDS,
  yardsToSvg,
  clampToViewBox,
} from "@/lib/chart/coordinates.ts";
import type { Shot } from "@/lib/types";

interface DispersionChartProps {
  shots: Shot[];
  // Wired up in a later step — accepted now so callers can be built
  // against the final prop shape before click handling exists.
  onPlace?: (lateral: number, long: number) => void;
}

export function DispersionChart({ shots }: DispersionChartProps) {
  return (
    <svg
      viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`}
      role="img"
      aria-label="Shot dispersion chart"
      className="w-full h-auto touch-none select-none rounded-lg bg-muted/30 ring-1 ring-border"
    >
      {LATERAL_BOUNDARY_YARDS.map((yd) => {
        const right = yardsToSvg(yd, 0).x;
        const left = yardsToSvg(-yd, 0).x;
        return (
          <g key={yd} className="stroke-muted-foreground/40" strokeDasharray="4 4">
            <line x1={right} y1={0} x2={right} y2={VIEW_BOX_SIZE} strokeWidth={1} />
            <line x1={left} y1={0} x2={left} y2={VIEW_BOX_SIZE} strokeWidth={1} />
          </g>
        );
      })}

      <line
        x1={ORIGIN_X}
        y1={0}
        x2={ORIGIN_X}
        y2={VIEW_BOX_SIZE}
        className="stroke-foreground/70"
        strokeWidth={1.5}
      />
      <line
        x1={0}
        y1={ORIGIN_Y}
        x2={VIEW_BOX_SIZE}
        y2={ORIGIN_Y}
        className="stroke-foreground/70"
        strokeWidth={1.5}
      />

      {shots.map((shot) => {
        const raw = yardsToSvg(shot.lateralOffset, shot.longOffset);
        const { x, y, clamped } = clampToViewBox(raw);
        return (
          <g key={shot.id}>
            <circle
              cx={x}
              cy={y}
              r={7}
              className={clamped ? "fill-transparent stroke-red-600" : "fill-red-600 stroke-white"}
              strokeWidth={clamped ? 2 : 1.5}
            />
            <text
              x={x}
              y={y - 10}
              textAnchor="middle"
              className="fill-foreground text-[10px] font-medium"
            >
              {shot.hole}
              {shot.shotType}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
