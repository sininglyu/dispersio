import { test } from "node:test";
import assert from "node:assert/strict";
import {
  yardsToSvg,
  svgToYards,
  clampToViewBox,
  ORIGIN_X,
  ORIGIN_Y,
  VIEW_BOX_SIZE,
} from "./coordinates.ts";

test("origin (0, 0) maps to (ORIGIN_X, ORIGIN_Y)", () => {
  assert.deepEqual(yardsToSvg(0, 0), { x: ORIGIN_X, y: ORIGIN_Y });
});

test("round-trips yards -> svg -> yards for several points", () => {
  const cases: Array<[number, number]> = [
    [0, 0],
    [10, 10],
    [-25.5, 17.3],
    [-49, -49],
    [0.5, -0.5],
  ];
  for (const [lateral, long] of cases) {
    const svg = yardsToSvg(lateral, long);
    const back = svgToYards(svg.x, svg.y);
    assert.ok(
      Math.abs(back.lateral - lateral) < 1e-9,
      `lateral round-trip failed for ${lateral}`
    );
    assert.ok(
      Math.abs(back.long - long) < 1e-9,
      `long round-trip failed for ${long}`
    );
  }
});

test("+long moves up the screen (smaller y); +lateral moves right (larger x)", () => {
  const center = yardsToSvg(0, 0);
  const longer = yardsToSvg(0, 10);
  const shorter = yardsToSvg(0, -10);
  const right = yardsToSvg(10, 0);
  const left = yardsToSvg(-10, 0);

  assert.ok(longer.y < center.y, "+long should decrease svg y");
  assert.ok(shorter.y > center.y, "-long should increase svg y");
  assert.ok(right.x > center.x, "+lateral should increase svg x");
  assert.ok(left.x < center.x, "-lateral should decrease svg x");
});

test("clampToViewBox leaves in-range points untouched", () => {
  const p = yardsToSvg(5, -5);
  const result = clampToViewBox(p);
  assert.deepEqual(result, { x: p.x, y: p.y, clamped: false });
});

test("clampToViewBox pins out-of-range points to the edge and flags them", () => {
  const farRight = yardsToSvg(85, 0); // well beyond MAX_VISIBLE_YARDS
  const result = clampToViewBox(farRight);
  assert.equal(result.clamped, true);
  assert.ok(result.x < farRight.x, "clamped x should be pulled back inside the viewBox");
  assert.ok(result.x <= VIEW_BOX_SIZE);
  assert.ok(result.x >= 0);
});
