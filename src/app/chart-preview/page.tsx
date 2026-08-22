// Throwaway scratch route for visually verifying the dispersion chart in
// isolation, before any persistence/entry-flow exists. Deleted in the
// cleanup step once the real round-detail page renders the real chart.
import { DispersionChart } from "@/components/dispersion-chart";
import type { Shot } from "@/lib/types";

const SAMPLE_SHOTS: Shot[] = [
  {
    id: 1,
    roundId: 0,
    hole: 9,
    shotType: "F",
    lateralOffset: 0,
    longOffset: 0,
    club: null,
    notes: null,
  },
  {
    id: 2,
    roundId: 0,
    hole: 4,
    shotType: "R",
    lateralOffset: 15,
    longOffset: -10,
    club: null,
    notes: null,
  },
  {
    id: 3,
    roundId: 0,
    hole: 12,
    shotType: "T",
    lateralOffset: -20,
    longOffset: 25,
    club: null,
    notes: null,
  },
  {
    id: 4,
    roundId: 0,
    hole: 7,
    shotType: "X",
    lateralOffset: 85,
    longOffset: 0,
    club: null,
    notes: null,
  },
];

export default function ChartPreviewPage() {
  return (
    <div className="mx-auto w-full max-w-md p-4 grid gap-4">
      <h1 className="text-xl font-semibold">Chart preview (scratch)</h1>
      <p className="text-sm text-muted-foreground">
        9F at center, 4R right-and-short, 12T left-and-long, 7X clamped at
        the right edge (true lateral offset 85yd, well outside the visible
        range).
      </p>
      <DispersionChart shots={SAMPLE_SHOTS} />
    </div>
  );
}
