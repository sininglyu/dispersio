import { notFound } from "next/navigation";
import { getRound } from "@/lib/actions/rounds";
import { listShotsForRound } from "@/lib/actions/shots";

// Chart + entry flow land in a later step — for now this just proves the
// route, param validation, and DB reads.
export default async function RoundDetailPage(
  props: PageProps<"/rounds/[roundId]">
) {
  const { roundId } = await props.params;
  const id = Number(roundId);
  if (!Number.isInteger(id)) {
    notFound();
  }

  const round = await getRound(id);
  if (!round) {
    notFound();
  }

  const shots = await listShotsForRound(id);

  return (
    <div className="mx-auto w-full max-w-md p-4 grid gap-4">
      <div>
        <h1 className="text-xl font-semibold">{round.courseName}</h1>
        <p className="text-sm text-muted-foreground">{round.playedOn}</p>
      </div>
      <p className="text-sm text-muted-foreground">
        {shots.length} shot{shots.length === 1 ? "" : "s"} logged.
      </p>
    </div>
  );
}
