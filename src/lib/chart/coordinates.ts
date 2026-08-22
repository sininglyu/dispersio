// Pure coordinate math for the dispersion chart — no DOM, no React.
// Kept dependency-free and unit-tested in isolation because the sign
// convention here (see yardsToSvg) is exactly the kind of bug that's easy
// to get backwards and hard to spot visually until several points are on
// the chart.

export const VIEW_BOX_SIZE = 600;
export const ORIGIN_X = VIEW_BOX_SIZE / 2;
export const ORIGIN_Y = VIEW_BOX_SIZE / 2;
export const PX_PER_YARD = 5;

// Dashed vertical "fairway width" boundary hints, yards left/right of the
// target line. Hardcoded — no config UI this milestone.
export const LATERAL_BOUNDARY_YARDS = [15, 30] as const;

// Yards from the origin to the viewBox edge at the current scale.
export const MAX_VISIBLE_YARDS = ORIGIN_X / PX_PER_YARD; // 60

// Inset so a clamped marker's circle isn't cut off by the viewBox edge.
const EDGE_MARGIN = 12;

export interface SvgPoint {
  x: number;
  y: number;
}

export interface YardOffset {
  lateral: number;
  long: number;
}

/**
 * Converts a shot's yardage offset to SVG user-space coordinates.
 *
 * +lateral = right of the target line = larger x.
 * +long = farther/long relative to the reference line = UP on screen =
 * SMALLER svg y. This is the one non-obvious sign flip in this module —
 * SVG y grows downward, yardage "long" grows visually upward.
 *
 * Stays a pure, unclamped inverse of svgToYards — clamping is a
 * render-time concern only, see clampToViewBox.
 */
export function yardsToSvg(lateral: number, long: number): SvgPoint {
  return {
    x: ORIGIN_X + lateral * PX_PER_YARD,
    y: ORIGIN_Y - long * PX_PER_YARD,
  };
}

/** True inverse of yardsToSvg. */
export function svgToYards(x: number, y: number): YardOffset {
  return {
    lateral: (x - ORIGIN_X) / PX_PER_YARD,
    long: (ORIGIN_Y - y) / PX_PER_YARD,
  };
}

/**
 * Render-time only: pins a point that falls outside the visible viewBox
 * (a genuine outlier shot) to the nearest edge, inset by EDGE_MARGIN, so
 * it stays visible instead of being silently clipped by the SVG. Callers
 * should render a clamped point with a distinct (e.g. hollow) marker style
 * to signal "this shot is actually further out than shown".
 */
export function clampToViewBox(p: SvgPoint): SvgPoint & { clamped: boolean } {
  const min = EDGE_MARGIN;
  const max = VIEW_BOX_SIZE - EDGE_MARGIN;
  const x = Math.min(Math.max(p.x, min), max);
  const y = Math.min(Math.max(p.y, min), max);
  return { x, y, clamped: x !== p.x || y !== p.y };
}
