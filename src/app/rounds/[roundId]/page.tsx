import Link from "next/link";
import { notFound } from "next/navigation";
import { getRound } from "@/lib/actions/rounds";
import { listShotsForRound } from "@/lib/actions/shots";
import { RoundTracker } from "@/components/round-tracker";
import { Button } from "@/components/ui/button";

// See src/app/rounds/page.tsx for why this is needed.
export const dynamic = "force-dynamic";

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">{round.courseName}</h1>
          <p className="text-sm text-muted-foreground">{round.playedOn}</p>
        </div>
        {/* Every shot already persists to the DB the instant it's
            confirmed in the entry panel -- this isn't a draft-commit
            action, just the way back to the rounds list. Round stays
            editable afterward; there's no "finished" state. */}
        <Button nativeButton={false} render={<Link href="/rounds" />}>
          Home
        </Button>
      </div>
      <RoundTracker roundId={round.id} shots={shots} />
    </div>
  );
}
