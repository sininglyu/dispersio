import type { Shot } from "@/lib/types";

function formatOffset(n: number): string {
  return `${n > 0 ? "+" : ""}${n.toFixed(1)}`;
}

interface ShotListProps {
  shots: Shot[];
  onSelectShot?: (shot: Shot) => void;
}

// Plain presentational table (no "use client", no hooks -- bundled into
// the client graph transitively via its parent). Rows already arrive
// sorted (hole, id) from selectShotsForRound, so no client-side sort is
// needed here. Tapping a row opens the same edit panel as tapping the
// shot's dot on the chart.
export function ShotList({ shots, onSelectShot }: ShotListProps) {
  if (shots.length === 0) {
    return <p className="text-sm text-muted-foreground">No shots logged yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg ring-1 ring-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Hole</th>
            <th className="px-3 py-2 font-medium">Type</th>
            <th className="px-3 py-2 font-medium text-right">Lateral</th>
            <th className="px-3 py-2 font-medium text-right">Long</th>
          </tr>
        </thead>
        <tbody>
          {shots.map((shot) => (
            <tr
              key={shot.id}
              className="border-t border-border cursor-pointer hover:bg-muted/50"
              onClick={() => onSelectShot?.(shot)}
            >
              <td className="px-3 py-2">{shot.hole}</td>
              <td className="px-3 py-2">{shot.shotType}</td>
              <td className="px-3 py-2 text-right tabular-nums">
                {formatOffset(shot.lateralOffset)}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">
                {formatOffset(shot.longOffset)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
