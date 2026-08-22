import type { Shot } from "@/lib/types";

function formatOffset(n: number): string {
  return `${n > 0 ? "+" : ""}${n.toFixed(1)}`;
}

// Plain presentational table — verification aid now, future edit surface
// later. Rows already arrive sorted (hole, id) from selectShotsForRound,
// so no client-side sort is needed here.
export function ShotList({ shots }: { shots: Shot[] }) {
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
            <tr key={shot.id} className="border-t border-border">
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
