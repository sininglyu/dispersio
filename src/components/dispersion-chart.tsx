"use client";

import { useRef, useState } from "react";
import {
  VIEW_BOX_SIZE,
  ORIGIN_X,
  ORIGIN_Y,
  LATERAL_BOUNDARY_YARDS,
  yardsToSvg,
  svgToYards,
  clampToViewBox,
} from "@/lib/chart/coordinates.ts";
import type { Shot } from "@/lib/types";

interface DispersionChartProps {
  shots: Shot[];
  onPlace?: (lateral: number, long: number) => void;
}

interface HoverInfo {
  x: number;
  y: number;
  lateral: number;
  long: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function DispersionChart({ shots, onPlace }: DispersionChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<HoverInfo | null>(null);

  // Converts a pointer event's screen position to SVG-local coordinates.
  // Required over a bounding-rect percentage calc because the viewBox
  // scales responsively to whatever CSS size the element renders at.
  function toLocalPoint(event: React.PointerEvent<SVGRectElement>) {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;

    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(ctm.inverse());
  }

  function handlePointerDown(event: React.PointerEvent<SVGRectElement>) {
    if (!onPlace) return;
    const local = toLocalPoint(event);
    if (!local) return;

    const { lateral, long } = svgToYards(local.x, local.y);
    onPlace(round1(lateral), round1(long));
  }

  function handlePointerMove(event: React.PointerEvent<SVGRectElement>) {
    const local = toLocalPoint(event);
    if (!local) return;

    const { lateral, long } = svgToYards(local.x, local.y);
    setHover({ x: local.x, y: local.y, lateral: round1(lateral), long: round1(long) });
  }

  return (
    <svg
      ref={svgRef}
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

      {/* Rendered last (on top) so a click near/on an existing dot still
          registers instead of hitting the <circle> underneath. Must be
          fill="transparent" (painted-but-invisible), not fill="none" —
          SVG's default pointer-events: visiblePainted means an unpainted
          fill receives no pointer events at all. */}
      <rect
        x={0}
        y={0}
        width={VIEW_BOX_SIZE}
        height={VIEW_BOX_SIZE}
        fill="transparent"
        className="cursor-crosshair"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHover(null)}
      />

      {/* Live lateral/long readout that follows the cursor while hovering
          (mouse only, in practice -- touch devices don't get a hover
          state), so the user has a rough sense of position before
          committing to a click. Offset up-right of the cursor and
          clamped so the label doesn't run off the chart edge. */}
      {hover && (
        <g
          className="pointer-events-none"
          transform={`translate(${Math.min(hover.x + 10, VIEW_BOX_SIZE - 90)}, ${Math.max(hover.y - 14, 14)})`}
        >
          <rect
            x={0}
            y={-12}
            width={80}
            height={18}
            rx={4}
            className="fill-popover stroke-border"
            strokeWidth={1}
          />
          <text x={40} y={1} textAnchor="middle" className="fill-popover-foreground text-[10px] font-medium tabular-nums">
            {hover.lateral > 0 ? "+" : ""}
            {hover.lateral}, {hover.long > 0 ? "+" : ""}
            {hover.long}
          </text>
        </g>
      )}
    </svg>
  );
}
